"use strict";
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("checkout-form");
  const lines = document.getElementById("co-lines");
  const total = document.getElementById("co-total");
  const gst = document.getElementById("co-gst");
  const layout = document.getElementById("checkout-layout");
  const done = document.getElementById("order-done");
  const tableField = document.getElementById("table-field");
  const err = document.getElementById("form-error");

  const refresh = () => {
    renderCartLines(lines, total);
    const t = DG.total();
    gst.textContent = DG.money(t - t / 1.05); // prices already include 5% GST
    form.querySelector("button[type=submit]").disabled = DG.count() === 0;
  };
  document.addEventListener("cart:change", refresh);
  form.addEventListener("change", () => {
    tableField.hidden = form.elements.order_type.value !== "Dine-in";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    err.textContent = "";
    const f = form.elements;
    const phone = f.phone.value.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
    if (!f.name.value.trim()) { err.textContent = "Please enter your name."; return; }
    if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = "Please enter a valid 10-digit mobile number."; return; }
    if (f.order_type.value === "Dine-in" && !f.table.value.trim()) { err.textContent = "Please enter your table number."; return; }
    if (DG.count() === 0) { err.textContent = "Your cart is empty."; return; }

    const order = {
      id: "DG" + Date.now().toString(36).toUpperCase().slice(-6),
      placedAt: new Date().toISOString(),
      customer: { name: f.name.value.trim(), phone, email: f.email.value.trim() },
      type: f.order_type.value,
      table: f.table.value.trim(),
      payment: f.payment.value,
      notes: f.notes.value.trim(),
      items: DG.items(),
      total: DG.total(),
    };
    // TODO: send `order` to a backend / WhatsApp / email service here. Until then it is only saved in this browser.
    try { localStorage.setItem("dg_last_order", JSON.stringify(order)); } catch {}
    DG.clear();
    layout.hidden = true;
    done.hidden = false;
    document.getElementById("done-id").textContent = order.id;
    document.getElementById("done-msg").textContent =
      `Thanks, ${order.customer.name}! Your ${order.type.toLowerCase()} order of ${DG.money(order.total)} (${order.payment}) is confirmed.`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  refresh();
});
