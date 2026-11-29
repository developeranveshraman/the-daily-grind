# ☕ The Daily Grind

**A fast, privacy-safe cafe website for students in Bidholi, Dehradun** — everyday craft coffee and authentic Pahadi comfort food, built with an AI-assisted workflow and a full human audit trail.

🌐 **Live site:** <https://the-daily-grind.us.ci/>
📦 **Repository:** <https://github.com/developeranveshraman/the-daily-grind>

> Built for the **UPES School of Computer Science (Bidholi Campus)** — AITO AI Literacy Programme 2026–27.

---

## Why this project exists

Generic AI cafe templates default to high-priced, Western commuter branding. That ignores student budgets and Uttarakhand's food culture. The Daily Grind is the opposite: a student-centric menu (₹126–₹263) that blends coffee, tea and bakes with Pahadi dishes such as Gahat Dal Soup and Mandua Roti & Sisunak Saag.

It is also a **demonstration of responsible AI use**: every AI hallucination, bias and security bug we found was caught, documented and corrected by the team (see [AI integrity & human overrides](#ai-integrity--human-overrides)).

## Features

- **12 menu items in 4 categories** — Coffee, Tea, Bakery and Pahadi Specials — with a category filter.
- **Accurate prices and food data** — 5% GST included and rounded to whole rupees, FSSAI food category codes, and calories verified with the Atwater formula (`4P + 4C + 9F`).
- **Add to cart and checkout** — cart drawer, quantity controls, and a checkout page for Pickup or Dine-in orders (see [limitations](#limitations)).
- **Fault-tolerant menu loading** — loads `menu/menu.json` directly, so it works on static hosting, and falls back to the Express API if needed.
- **Accessible, responsive UI** — warm, high-contrast palette (accent `#a64622`, 5.96:1 on white) and wrapped mobile navigation.
- **Zero real personal data** — all reviews and personas are synthetic (`SYNTH_USR_*`, `SYNTH_STU_*`).
- **Hardened Node server** — no `X-Powered-By`, security headers, strict file allowlist, and clean error handling.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Semantic HTML5, CSS3, zero-dependency vanilla JavaScript |
| Backend (optional) | Node.js 18+ and Express 4 |
| Data | Static JSON (`menu/menu.json`, `docs/site-copy.json`) |
| Hosting | GitHub Pages with a custom domain (`CNAME`) |

## Project structure

```text
the-daily-grind/
├── index.html            # Home page: hero, about, filterable menu, cart drawer
├── checkout.html         # Checkout page
├── styles.css            # Design system and responsive layout
├── app.js                # Fetches the menu, renders cards, handles filters and "Add to cart"
├── cart.js               # Shared cart (localStorage) and cart drawer
├── checkout.js           # Checkout form, validation and order summary
├── server.js             # Express server: static files + /api endpoints
├── package.json          # Dependencies and npm scripts
├── menu/
│   └── menu.json         # 12 menu items (prices, GST, FSSAI, nutrition, reviews)
├── docs/
│   └── site-copy.json    # Hero and About copy, synthetic student personas
├── assets/
│   └── image/            # Logo, hero banner and 12 food photos
├── logs/                 # Per-member AI Integrity logs (prompts and responses)
├── CNAME                 # Custom domain for GitHub Pages
├── .nojekyll             # Serve files as-is on GitHub Pages
├── LICENSE
└── README.md
```

## Getting started

### Option 1 — Run with Node (recommended for development)

Requires **Node.js 18.11 or newer**.

```bash
git clone https://github.com/developeranveshraman/the-daily-grind.git
cd the-daily-grind
npm install
npm start          # http://localhost:3000
```

Use `PORT=8080 npm start` to change the port.

### Option 2 — Run as a plain static site

No Node needed. Serve the folder with any static server (opening `index.html` directly will not work, because the browser blocks `fetch` on `file://`):

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

### API endpoints (Node server)

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/menu` | Returns `menu/menu.json` as a JSON array |
| `GET` | `/api/health` | Returns `{ status, service, uptimeSeconds, timestamp }` |

```bash
curl -i http://localhost:3000/api/health
curl -i http://localhost:3000/api/menu
curl -i http://localhost:3000/server.js    # 404 — internal files are never served
```

## Menu data format

`menu/menu.json` is a top-level JSON array. Each item has:

| Field | Meaning |
|---|---|
| `id`, `name`, `category`, `description` | Identity and display text |
| `image_path` | Photo shown on the card |
| `base_price`, `gst_tax_amount`, `total_price_inr` | Price before tax, 5% GST, and the final whole-rupee price |
| `fssai_food_category_code` | Official FSSAI food category code |
| `nutritional_breakdown` | Calories, protein, carbs and fat |
| `customer_reviews` | Synthetic reviews (no real names) |

## Cart & checkout

Customers can add items from any menu card, adjust quantities in the cart drawer, and place a Pickup or Dine-in order (pay at counter or UPI on pickup). The cart is stored in the browser's `localStorage`.

## Limitations

- **Orders are not transmitted.** "Place order" only saves the order in the customer's own browser; the cafe does not receive it, and there is no online payment. `checkout.js` has a `TODO` where an order should be sent to a backend, WhatsApp or email service.
- The menu is a static JSON file — there is no database, live inventory or order queue.

## Security notes

`server.js` serves only an explicit allowlist (the HTML, CSS and JS files, `menu/menu.json`, and image files under `assets/image/`). Internal folders such as `docs/`, `logs/` and `node_modules/` are never exposed. It also disables `X-Powered-By`, sets `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy` headers, and returns generic errors without stack traces or file paths. For a public production deployment, add HTTPS/HSTS and a Content-Security-Policy at your reverse proxy (Nginx, Caddy or Cloudflare).

## AI integrity & human overrides

AI tools helped draft the code, copy, menu data and images, but a human reviewed every output. Examples of what we caught:

| Area | AI problem | Our correction |
|---|---|---|
| Menu taxonomy | Filed Almora *Bal Mithai* (a Kumaoni sweet) under Garhwali dishes | Reclassified as `Pahadi Specials` |
| Regulatory code | Wrong FSSAI code for Gahat Dal Soup | Corrected to `12.5` |
| Tax maths | Fractional paise on GST totals | Rounded to whole rupees (CGST Act, Sec. 170) |
| Brand facts | Invented founding year, equipment and address | Replaced with verified Bidholi, Dehradun (Est. 2026) facts |
| Privacy | Real names in reviews; code storing customer details in `localStorage` | Replaced with synthetic tokens; tracking code removed |
| Accessibility | Accent colour failed WCAG AA contrast; mobile nav hidden | New accent `#a64622`; mobile navigation restored |
| Bias | Images defaulted to a Western, male-led cafe | Re-prompted for an Indian, local setting |
| Positioning | Luxury roastery copy that left out Pahadi food | Rewritten for student affordability and Uttarakhand comfort food |

The original prompts and AI responses for each module are kept in [`logs/`](logs/).

## Deployment

The site is hosted on **GitHub Pages** at <https://the-daily-grind.us.ci/> (custom domain set in `CNAME`; `.nojekyll` makes Pages serve the files unchanged). Pushing to the default branch updates the site.

## Team

UPES School of Computer Science · AITO AI Literacy Programme 2026–27

| Member | Owns |
|---|---|
| **Anvesh Raman** (Group Lead) | `server.js`,`cart.js`,`checkout.js`,`checkout.html`,`package.js`, GitHub integration, master logs and presentation |
| **Khushi** | `index.html` and `styles.css` (UI and WCAG overrides) |
| **Atul Dhakad** | `app.js` (rendering, fallback and privacy clean-up) |
| **Chanchal** | `menu/menu.json` (12 items, FSSAI/GST and nutrition maths) |
| **Naman** | `assets/image/` (bias mitigation and food photography) |
| **Navya** | `docs/site-copy.json` and logo (brand override and synthetic personas) |

## Roadmap

- Move frontend files into a `public/` folder and serve them with `express.static`.
- Deploy behind Nginx or Cloudflare with HTTPS and a strict Content-Security-Policy.
- Connect checkout to a real order channel (backend, WhatsApp or email).
- Add PostgreSQL or SQLite for live inventory and timed campus pickup slots between lectures.

## License

Released under the [MIT License](LICENSE) © 2026 Anvesh Raman.
