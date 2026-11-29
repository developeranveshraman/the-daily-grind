"use strict";
/* Shared cart: stored in localStorage, used by index.html and checkout.html */
const DG = (() => {
  const KEY = "dg_cart";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = (c) => {
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
    document.dispatchEvent(new CustomEvent("cart:change"));
  };
  const items = () => Object.values(read());
  return {
    items,
    count: () => items().reduce((n, i) => n + i.qty, 0),
    total: () => items().reduce((n, i) => n + i.qty * i.price, 0),
    add(p) { const c = read(); c[p.id] = c[p.id] ? { ...c[p.id], qty: c[p.id].qty + 1 } : { ...p, qty: 1 }; write(c); },
    setQty(id, q) { const c = read(); if (!c[id]) return; if (q <= 0) delete c[id]; else c[id].qty = Math.min(q, 20); write(c); },
    clear() { write({}); },
    money: (n) => "₹" + Math.round(n),
  };
})();

/* Renders the cart lines into a container (used by the drawer and the checkout page) */
function renderCartLines(box, totalEl) {
  box.replaceChildren();
  const list = DG.items();
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "cart-empty";
    p.textContent = "Your cart is empty.";
    box.appendChild(p);
  }
  list.forEach((i) => {
    const row = document.createElement("div");
    row.className = "cart-line";
    const img = document.createElement("img");
    img.src = i.image || ""; img.alt = ""; img.loading = "lazy";
    const info = document.createElement("div");
    const nm = document.createElement("strong"); nm.textContent = i.name;
    const pr = document.createElement("small"); pr.textContent = DG.money(i.price) + " each";
    info.append(nm, pr);
    const qty = document.createElement("div");
    qty.className = "cart-qty";
    const mk = (label, aria, fn) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label; b.setAttribute("aria-label", aria + " " + i.name);
      b.addEventListener("click", fn); return b;
    };
    const n = document.createElement("span"); n.textContent = i.qty;
    qty.append(mk("−", "Decrease", () => DG.setQty(i.id, i.qty - 1)), n, mk("+", "Increase", () => DG.setQty(i.id, i.qty + 1)));
    const sum = document.createElement("span");
    sum.className = "cart-line__sum"; sum.textContent = DG.money(i.qty * i.price);
    row.append(img, info, qty, sum);
    box.appendChild(row);
  });
  if (totalEl) totalEl.textContent = DG.money(DG.total());
}

/* Cart drawer on the menu page */
document.addEventListener("DOMContentLoaded", () => {
  const drawer = document.getElementById("cart-drawer");
  if (!drawer) return;
  const lines = drawer.querySelector("#cart-lines");
  const total = drawer.querySelector("#cart-total");
  const badge = document.getElementById("cart-count");
  const toggle = document.getElementById("cart-toggle");
  const checkout = document.getElementById("cart-checkout");
  const open = (o) => {
    drawer.classList.toggle("open", o);
    drawer.setAttribute("aria-hidden", String(!o));
    toggle.setAttribute("aria-expanded", String(o));
  };
  const refresh = () => {
    renderCartLines(lines, total);
    badge.textContent = DG.count();
    checkout.classList.toggle("is-disabled", DG.count() === 0);
    checkout.setAttribute("aria-disabled", String(DG.count() === 0));
  };
  toggle.addEventListener("click", () => open(!drawer.classList.contains("open")));
  document.querySelectorAll("[data-close-cart]").forEach((b) => b.addEventListener("click", () => open(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") open(false); });
  checkout.addEventListener("click", (e) => { if (DG.count() === 0) e.preventDefault(); });
  document.addEventListener("cart:change", refresh);
  document.addEventListener("cart:add", () => open(true));
  refresh();
});
