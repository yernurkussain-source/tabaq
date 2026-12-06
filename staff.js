/* Tabaq staff dashboard (US-5).
   Canteen staff see paid orders grouped by pickup slot and move each order
   paid → cooking → ready → handed over. "Mark ready" writes to localStorage;
   the student app (open in another tab) receives a "storage" event and shows
   the "Order ready" notification. The Menu & stock tab marks dishes as sold out. */

(function () {
  const { DISHES, SLOTS } = TABAQ_DATA;
  const { t, pick } = I18N;
  const { price, esc, icon } = UI;

  const prefs = Object.assign({ lang: "kz", theme: "light" }, Store.getPrefs() || {});
  const state = { authed: sessionStorage.getItem("tabaq.staff") === "1", tab: "queue", pinError: false };

  const root = document.getElementById("staff-root");
  const dishName = id => { const d = DISHES.find(x => x.id === id); return d ? pick(d) : id; };

  const NEXT = {
    paid: { status: "cooking", label: "startCooking", cls: "btn-secondary" },
    cooking: { status: "ready", label: "markReady", cls: "btn-primary" },
    ready: { status: "done", label: "handOver", cls: "btn-success" }
  };
  const statusLabel = s => t({ paid: "newOrders", cooking: "stCooking", ready: "stReady", done: "stDone" }[s]);

  function render() {
    I18N.setLang(prefs.lang);
    document.documentElement.setAttribute("data-theme", prefs.theme);
    root.innerHTML = state.authed ? dashboard() : pinScreen();
  }

  function pinScreen() {
    return '<main class="pin-wrap"><form class="pin-card" data-form="pin" novalidate>' +
      '<p class="brand-name">Tabaq</p><h1 class="h2">' + t("staffPin") + "</h1>" +
      '<div class="field' + (state.pinError ? " has-error" : "") + '">' +
      '<label for="pin" class="sr-only">' + t("staffPin") + "</label>" +
      '<input id="pin" class="input input-code pin-input" type="password" inputmode="numeric" maxlength="4" autocomplete="off" aria-describedby="pin-hint"' + (state.pinError ? ' aria-invalid="true"' : "") + ">" +
      '<p id="pin-hint" class="hint">' + (state.pinError ? icon("alert", 16) + t("staffPinErr") : t("staffPinHint")) + "</p></div>" +
      '<button class="btn btn-primary btn-block" type="submit">' + t("signIn") + "</button>" +
      langSwitch() + "</form></main>";
  }

  function langSwitch() {
    return '<div class="segmented staff-lang" role="radiogroup" aria-label="' + t("language") + '">' + I18N.LANGS.map(l =>
      '<label><input type="radio" name="slang" value="' + l.id + '" data-action="lang"' + (prefs.lang === l.id ? " checked" : "") + "><span>" + l.short + "</span></label>"
    ).join("") + "</div>";
  }

  function dashboard() {
    const orders = Store.getOrders().filter(o => o.status !== "done");
    const count = s => orders.filter(o => o.status === s).length;
    return '<header class="staff-head">' +
      '<div class="staff-brand"><span class="brand-name">Tabaq</span><span class="staff-role">' + t("staffTitle").split("·")[1] + "</span></div>" +
      '<nav class="staff-tabs" aria-label="Staff">' +
      ["queue", "stock"].map(id => '<button class="staff-tab' + (state.tab === id ? " is-active" : "") + '" data-action="tab" data-id="' + id + '" aria-pressed="' + (state.tab === id) + '">' + t(id) + "</button>").join("") +
      "</nav>" +
      '<div class="staff-tools">' + langSwitch() +
      '<button class="btn btn-ghost btn-sm" data-action="logout">' + icon("logout", 18) + t("logout") + "</button></div></header>" +
      '<main class="staff-main">' +
      (state.tab === "queue"
        ? '<div class="counters">' +
          counter("paid", count("paid")) + counter("cooking", count("cooking")) + counter("ready", count("ready")) +
          "</div>" + queue(orders)
        : stockTable()) +
      "</main>";
  }

  function counter(status, n) {
    return '<div class="counter counter-' + status + '"><span class="counter-n">' + n + '</span><span class="counter-l">' + statusLabel(status) + "</span></div>";
  }

  function queue(orders) {
    if (!orders.length) {
      return '<div class="empty"><span class="empty-icon">' + icon("orders", 32) + '</span><p class="h3">' + t("queueEmpty") + '</p><p class="hint">' + t("queueEmptySub") + "</p>" +
        '<a class="btn btn-primary" href="index.html" target="_blank" rel="noopener">Tabaq app</a></div>';
    }
    const slots = SLOTS.map(s => s.id).filter(id => orders.some(o => o.slot === id));
    return '<div class="slot-columns">' + slots.map(slot =>
      '<section class="slot-col" aria-labelledby="slot-' + slot.replace(":", "") + '">' +
      '<h2 id="slot-' + slot.replace(":", "") + '" class="slot-col-title">' + icon("clock", 20) + t("slotLabel", { slot }) +
      '<span class="slot-col-n">' + orders.filter(o => o.slot === slot).length + "</span></h2>" +
      orders.filter(o => o.slot === slot).sort((a, b) => a.createdAt - b.createdAt).map(orderCard).join("") +
      "</section>"
    ).join("") + "</div>";
  }

  function orderCard(o) {
    const next = NEXT[o.status];
    return '<article class="order-ticket status-border-' + o.status + '">' +
      '<div class="order-ticket-head"><span class="order-ticket-code">' + esc(o.code) + "</span>" +
      '<span class="status-chip status-' + o.status + '">' + statusLabel(o.status) + "</span></div>" +
      '<ul class="order-ticket-items">' + o.items.map(i => "<li><strong>" + i.qty + "×</strong> " + esc(dishName(i.id)) + "</li>").join("") + "</ul>" +
      (next ? '<button class="btn ' + next.cls + ' btn-block" data-action="advance" data-id="' + o.id + '">' + (o.status === "cooking" ? icon("check", 20) : "") + t(next.label) + "</button>" : "") +
      "</article>";
  }

  function stockTable() {
    const stock = Store.getStock();
    return '<p class="notice notice-info">' + icon("bell", 18) + "<span>" + t("liveNote") + "</span></p>" +
      '<div class="table-wrap"><table class="stock-table"><thead><tr><th scope="col">' + t("dish") + '</th><th scope="col">' + t("price") + '</th><th scope="col">' + t("portionsLeft") + '</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
      DISHES.map(d => {
        const n = stock[d.id] || 0;
        return "<tr" + (n <= 0 ? ' class="is-sold-out"' : "") + '><th scope="row">' + esc(pick(d)) + "</th><td>" + price(d.price) + "</td>" +
          '<td><div class="stepper" role="group" aria-label="' + esc(t("portionsLeft") + ": " + pick(d)) + '">' +
          '<button class="icon-btn" data-action="stock" data-id="' + d.id + '" data-d="-1" aria-label="' + t("decrease") + '"' + (n <= 0 ? " disabled" : "") + ">" + icon("minus", 18) + "</button>" +
          "<output>" + n + "</output>" +
          '<button class="icon-btn" data-action="stock" data-id="' + d.id + '" data-d="1" aria-label="' + t("increase") + '">' + icon("plus", 18) + "</button></div>" +
          (n <= 0 ? ' <span class="badge badge-error">' + t("soldOut") + "</span>" : "") + "</td>" +
          '<td class="stock-actions">' + (n > 0
            ? '<button class="btn btn-secondary btn-sm btn-danger" data-action="soldout" data-id="' + d.id + '">' + t("markSoldOut") + "</button>"
            : '<button class="btn btn-secondary btn-sm" data-action="restock" data-id="' + d.id + '">' + t("restock") + "</button>") +
          "</td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  function toast(msg) {
    const region = document.getElementById("toasts");
    const el = document.createElement("div");
    el.className = "toast toast-success";
    el.innerHTML = icon("check", 20) + "<span>" + esc(msg) + "</span>";
    region.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  document.addEventListener("click", e => {
    const el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    const id = el.dataset.id;
    switch (el.dataset.action) {
      case "tab": state.tab = id; render(); break;
      case "logout": sessionStorage.removeItem("tabaq.staff"); state.authed = false; render(); break;
      case "advance": {
        const order = Store.getOrders().find(o => o.id === id);
        if (!order || !NEXT[order.status]) break;
        const next = NEXT[order.status].status;
        Store.updateOrder(id, { status: next });
        if (next === "ready") toast(order.code + " · " + t("stReady"));
        render();
        break;
      }
      case "stock": case "soldout": case "restock": {
        const stock = Store.getStock();
        if (el.dataset.action === "stock") stock[id] = Math.max(0, (stock[id] || 0) + Number(el.dataset.d));
        if (el.dataset.action === "soldout") stock[id] = 0;
        if (el.dataset.action === "restock") stock[id] = (stock[id] || 0) + 10;
        Store.saveStock(stock);
        render();
        root.querySelector('[data-id="' + id + '"][data-action="' + el.dataset.action + '"]' + (el.dataset.d ? '[data-d="' + el.dataset.d + '"]' : ""))?.focus();
        break;
      }
    }
  });

  document.addEventListener("change", e => {
    if (e.target.dataset.action === "lang") {
      prefs.lang = e.target.value;
      const all = Object.assign({}, Store.getPrefs() || {}, { lang: prefs.lang });
      Store.savePrefs(all);
      render();
    }
  });

  document.addEventListener("submit", e => {
    e.preventDefault();
    const pin = document.getElementById("pin").value;
    if (pin === "1234") { state.authed = true; state.pinError = false; sessionStorage.setItem("tabaq.staff", "1"); }
    else state.pinError = true;
    render();
    if (!state.authed) document.getElementById("pin").focus();
  });

  // New orders from the student app appear without reloading
  window.addEventListener("storage", e => {
    if (e.key === Store.KEYS.prefs) {
      const p = Store.getPrefs() || {};
      if (p.lang) prefs.lang = p.lang;
      if (p.theme) prefs.theme = p.theme;
    }
    if (state.authed || e.key === Store.KEYS.prefs) render();
  });

  render();
})();
