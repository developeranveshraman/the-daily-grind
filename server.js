const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const MENU_PATH = path.join(ROOT_DIR, 'menu', 'menu.json');
const IMAGE_DIR = path.join(ROOT_DIR, 'assets', 'image');

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.avif',
  '.svg',
]);

const PUBLIC_ROOT_FILES = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/styles.css', 'styles.css'],
  ['/app.js', 'app.js'],
  ['/cart.js', 'cart.js'],
  ['/checkout.html', 'checkout.html'],
  ['/checkout.js', 'checkout.js'],
  ['/menu/menu.json', 'menu/menu.json'],
]);

// Disable Express fingerprinting header
app.disable('x-powered-by');

// Lightweight security headers middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Block non-image files under /assets/image before hitting static middleware
app.use('/assets/image', (req, res, next) => {
  const ext = path.extname(req.path).toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    return res.status(404).type('text/plain').send('404 Not Found');
  }
  return next();
});

// Serve static images strictly from /assets/image with no dotfiles, no directory index, and short cache
app.use(
  '/assets/image',
  express.static(IMAGE_DIR, {
    dotfiles: 'deny',
    index: false,
    maxAge: '15m',
  })
);

// Prevent browser console 404 noise for missing favicon
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// Allowlist root frontend files and forward sendFile errors to global error handler
for (const [route, filename] of PUBLIC_ROOT_FILES) {
  app.get(route, (req, res, next) => {
    res.sendFile(filename, { root: ROOT_DIR, dotfiles: 'deny' }, (err) => {
      if (err) {
        next(err);
      }
    });
  });
}

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'the-daily-grind',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Read menu/menu.json on demand and enforce a JSON array contract
app.get('/api/menu', async (req, res, next) => {
  try {
    const raw = await fs.readFile(MENU_PATH, 'utf8');
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return res.status(500).json({
        error: 'Invalid menu format: expected a JSON array.',
      });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    if (err.code === 'ENOENT') {
      return res.status(404).json({ error: 'Menu data not found.' });
    }
    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: 'Menu data is malformed.' });
    }
    return next(err);
  }
});

// 404 handlers
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use((req, res) => {
  res.status(404).type('text/plain').send('404 Not Found');
});

// Global error handler: log internally, return clean 500 without stack traces or local paths
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);

  if (res.headersSent) {
    return next(err);
  }

  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'Internal server error.' });
  }

  return res.status(500).type('text/plain').send('500 Internal Server Error');
});

app.listen(PORT, () => {
  console.log(`The Daily Grind server listening on http://localhost:${PORT}`);
});
