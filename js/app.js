/* Tabaq student app.
   Main scenario (US-1): Menu → Dish detail → Cart → Pickup slot → Payment → Code + QR → Status "Ready".

   How it works:
   - `state` holds everything that can change on screen. The same values exist as
     Figma Variables in the prototype (cartCount, selectedSlot, language, orderStatus, ...).
   - The URL hash is the current page (#/menu, #/cart, ...). render() draws the page for it.
   - Clicks are handled in one place (onClick) using data-action attributes. */

(function () {
  const { DISHES, CATEGORIES, ALLERGENS, SLOTS } = TABAQ_DATA;
  const { t, pick } = I18N;
  const { price, esc, icon, plate } = UI;

  // ---------- State ----------
  const defaults = {
    lang: "kz", theme: "light", signedIn: false, onboarded: false,
    uniId: "", allergens: [], favourites: [], notify: true
  };
  const prefs = Object.assign({}, defaults, Store.getPrefs() || {});

  const state = {
    prefs,
    cart: Store.getCart(),        // { dishId: quantity }
    stock: Store.getStock(),      // { dishId: portions left }
    category: "all",
    query: "",
    dishOpen: null,               // id of dish in the detail sheet (Figma: showDishModal)
    sheetQty: 1,
    selectedSlot: null,           // Figma: selectedSlot
    payMethod: "kaspi",
    paying: false,
    signin: { step: "id", id: "", code: "", error: "" },
    lastStatuses: statusMap(Store.getOrders())
  };

  function savePrefs() { Store.savePrefs(state.prefs); }
  function saveCart() { Store.saveCart(state.cart); }

  function statusMap(orders) {
    const m = {};
    orders.forEach(o => { m[o.id] = o.status; });
    return m;
  }

  // ---------- Derived values ----------
  const dishById = id => DISHES.find(d => d.id === id);
  const dishName = d => pick(d);
  const isSoldOut = d => (state.stock[d.id] || 0) <= 0;
  const hasBlockedAllergen = d => d.allergens.some(a => state.prefs.allergens.includes(a));

  function cartLines() {
    return Object.keys(state.cart)
      .filter(id => state.cart[id] > 0 && dishById(id))
      .map(id => ({ dish: dishById(id), qty: state.cart[id] }));
  }
  const cartCount = () => cartLines().reduce((s, l) => s + l.qty, 0);
  const cartTotal = () => cartLines().reduce((s, l) => s + l.qty * l.dish.price, 0);
  const cartHasSoldOut = () => cartLines().some(l => isSoldOut(l.dish) || l.qty > state.stock[l.dish.id]);

  function allergenNames(ids) {
    return ids.map(id => pick(ALLERGENS.find(a => a.id === id))).join(", ");
  }

  // ---------- Routing ----------
  function route() {
    const hash = location.hash.replace(/^#\/?/, "") || "";
    const [page, param] = hash.split("/");
    return { page: page || "", param };
  }

  function go(path) {
    if (location.hash === "#/" + path) render();
    else location.hash = "#/" + path;
  }

  // ---------- Rendering ----------
  const view = document.getElementById("view");
  const tabbar = document.getElementById("tabbar");
  const sheetRoot = document.getElementById("sheet-root");

  const TAB_PAGES = ["menu", "orders", "favourites", "profile", "ticket"];

  function render() {
    I18N.setLang(state.prefs.lang);
    document.documentElement.setAttribute("data-theme", state.prefs.theme);

    let { page, param } = route();

    // Guards: not signed in → onboarding
    if (!state.prefs.signedIn && !["welcome", "signin"].includes(page)) { go("welcome"); return; }
    if (state.prefs.signedIn && !state.prefs.onboarded && page !== "allergens") { go("allergens"); return; }
    if (state.prefs.signedIn && (page === "" || page === "welcome" || page === "signin")) { go("menu"); return; }

    const pages = {
      welcome: renderWelcome, signin: renderSignin, allergens: renderAllergens,
      menu: renderMenu, cart: renderCart, slot: renderSlot, pay: renderPay,
      ticket: () => renderTicket(param), orders: renderOrders,
      favourites: renderFavourites, profile: renderProfile
    };
    const fn = pages[page] || renderMenu;
    view.innerHTML = fn();
    view.dataset.page = page;

    // Tab bar only on main pages
    const showTabs = TAB_PAGES.includes(page);
    tabbar.hidden = !showTabs;
    document.body.classList.toggle("has-tabbar", showTabs);
    if (showTabs) tabbar.innerHTML = renderTabbar(page === "ticket" ? "orders" : page);

    renderSheet();
    afterRender(page);
  }

  function afterRender(page) {
    if (page === "ticket") drawQr();
    const q = document.getElementById("q");
    if (q) q.addEventListener("input", e => { state.query = e.target.value; renderDishList(); });
  }

  function header(title, backTo) {
    return '<header class="bar">' +
      (backTo ? '<button class="icon-btn" data-action="nav" data-to="' + backTo + '" aria-label="' + t("back") + '">' + icon("back") + "</button>" : '<span class="bar-spacer"></span>') +
      '<h1 class="bar-title">' + esc(title) + "</h1>" +
      '<span class="bar-spacer"></span></header>';
  }

  function renderTabbar(active) {
    const tabs = [
      ["menu", "menu", t("tabMenu")],
      ["orders", "orders", t("tabOrders")],
      ["favourites", "heart", t("tabFav")],
      ["profile", "user", t("tabProfile")]
    ];
    return tabs.map(([id, ic, label]) => {
      const activeOrders = id === "orders" ? Store.getOrders().filter(o => o.status !== "done").length : 0;
      return '<a class="tab' + (active === id ? " is-active" : "") + '" href="#/' + id + '"' + (active === id ? ' aria-current="page"' : "") + ">" +
        '<span class="tab-icon">' + icon(ic) + (activeOrders ? '<span class="dot" aria-hidden="true">' + activeOrders + "</span>" : "") + "</span>" +
        '<span class="tab-label">' + label + (activeOrders ? '<span class="sr-only"> (' + activeOrders + ")</span>" : "") + "</span></a>";
    }).join("");
  }

  // ---- Onboarding ----
  function renderWelcome() {
    return '<section class="page onboarding">' +
      '<div class="brand"><div class="logo" aria-hidden="true">' + plate({ cat: "hot" }, 64) + "</div>" +
      '<p class="brand-name">Tabaq</p><p class="brand-tag">' + t("tagline") + "</p></div>" +
      '<fieldset class="lang-list"><legend class="h2">' + t("chooseLang") + "</legend>" +
      I18N.LANGS.map(l =>
        '<label class="option-card"><input type="radio" name="lang" value="' + l.id + '" data-action="set-lang"' + (state.prefs.lang === l.id ? " checked" : "") + ">" +
        '<span class="option-text">' + l.label + '</span><span class="radio-mark" aria-hidden="true"></span></label>'
      ).join("") +
      "</fieldset>" +
      '<div class="page-actions"><button class="btn btn-primary btn-block" data-action="nav" data-to="signin">' + t("continue") + "</button></div>" +
      "</section>";
  }

  function renderSignin() {
    const s = state.signin;
    const idErr = s.error === "id", codeErr = s.error === "code";
    let body =
      '<div class="field' + (idErr ? " has-error" : "") + '">' +
      '<label for="uid">' + t("uniId") + "</label>" +
      '<input id="uid" class="input" inputmode="numeric" autocomplete="username" maxlength="6" value="' + esc(s.id) + '" aria-describedby="uid-hint"' + (idErr ? ' aria-invalid="true"' : "") + (s.step === "code" ? " readonly" : "") + ">" +
      '<p id="uid-hint" class="hint">' + (idErr ? icon("alert", 16) + t("errId") : t("uniIdHint")) + "</p></div>";

    if (s.step === "code") {
      body +=
        '<div class="field' + (codeErr ? " has-error" : "") + '">' +
        '<label for="sms">' + t("smsCode") + "</label>" +
        '<input id="sms" class="input input-code" inputmode="numeric" autocomplete="one-time-code" maxlength="4" value="' + esc(s.code) + '" aria-describedby="sms-hint"' + (codeErr ? ' aria-invalid="true"' : "") + ">" +
        '<p id="sms-hint" class="hint">' + (codeErr ? icon("alert", 16) + t("errCode") : t("smsHint")) + "</p></div>";
    }

    return '<section class="page">' + header(t("signIn"), "welcome") +
      '<form class="form" data-form="signin" novalidate>' +
      '<p class="lead">' + t("signInSub") + "</p>" + body +
      '<div class="page-actions"><button type="submit" class="btn btn-primary btn-block">' + (s.step === "id" ? t("sendCode") : t("signIn")) + "</button></div>" +
      "</form></section>";
  }

  function renderAllergens() {
    const onboarding = !state.prefs.onboarded;
    return '<section class="page">' + header(t("dietTitle"), onboarding ? null : "profile") +
      '<form class="form" data-form="allergens">' +
      '<p class="lead">' + t("dietSub") + "</p>" +
      '<fieldset class="check-grid"><legend class="sr-only">' + t("dietTitle") + "</legend>" +
      ALLERGENS.map(a =>
        '<label class="check"><input type="checkbox" name="allergen" value="' + a.id + '"' + (state.prefs.allergens.includes(a.id) ? " checked" : "") + ">" +
        '<span class="check-box" aria-hidden="true">' + icon("check", 16) + "</span><span>" + pick(a) + "</span></label>"
      ).join("") +
      "</fieldset>" +
      '<div class="page-actions sticky-actions">' +
      (onboarding ? '<button type="button" class="btn btn-ghost" data-action="skip-allergens">' + t("skip") + "</button>" : "") +
      '<button type="submit" class="btn btn-primary btn-grow">' + t("save") + "</button></div>" +
      "</form></section>";
  }

  // ---- Menu ----
  function renderMenu() {
    const today = formatToday();
    const curLang = I18N.LANGS.find(l => l.id === state.prefs.lang);
    return '<section class="page page-menu">' +
      '<header class="menu-head"><div><p class="eyebrow">' + t("todayMenu") + " · " + esc(today) + "</p>" +
      '<h1 class="h1">' + t("hello") + "</h1></div>" +
      '<button class="chip-btn" data-action="cycle-lang" aria-label="' + t("language") + ": " + curLang.label + '">' + icon("globe", 18) + curLang.short + "</button></header>" +
      '<div class="search">' + icon("search", 20) +
      '<label for="q" class="sr-only">' + t("search") + "</label>" +
      '<input id="q" type="search" class="input" placeholder="' + t("search") + '" value="' + esc(state.query) + '" autocomplete="off"></div>' +
      '<nav class="chips" aria-label="' + t("todayMenu") + '">' +
      [{ id: "all" }].concat(CATEGORIES).map(c =>
        '<button class="chip' + (state.category === c.id ? " is-active" : "") + '" data-action="category" data-id="' + c.id + '" aria-pressed="' + (state.category === c.id) + '">' +
        (c.id === "all" ? t("all") : pick(c)) + "</button>"
      ).join("") + "</nav>" +
      '<div id="dish-list">' + dishListHtml() + "</div>" +
      cartBar() +
      "</section>";
  }

  // Own month names: not every browser has Kazakh date formats built in
  const MONTHS = {
    kz: ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"],
    ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
  };
  function formatToday() {
    const d = new Date();
    const m = MONTHS[state.prefs.lang][d.getMonth()];
    return d.getDate() + " " + m;
  }

  function visibleDishes() {
    const q = state.query.trim().toLowerCase();
    return DISHES.filter(d =>
      (state.category === "all" || d.cat === state.category) &&
      (!q || [d.kz, d.ru, d.en].some(n => n.toLowerCase().includes(q)))
    );
  }

  function dishListHtml() {
    const list = visibleDishes();
    const shown = list.filter(d => !hasBlockedAllergen(d));
    const hiddenCount = list.length - shown.length;
    let html = "";
    if (hiddenCount > 0) {
      html += '<p class="notice notice-info">' + icon("shield", 18) + "<span>" + t("hidden", { n: hiddenCount }) +
        ' <a href="#/allergens">' + t("edit") + "</a></span></p>";
    }
    if (!shown.length) return html + '<p class="empty-inline">' + t("nothingFound") + "</p>";
    // Sold-out dishes go to the end of the list
    shown.sort((a, b) => isSoldOut(a) - isSoldOut(b));
    return html + '<ul class="dish-list">' + shown.map(dishCard).join("") + "</ul>";
  }

  function renderDishList() {
    const el = document.getElementById("dish-list");
    if (el) el.innerHTML = dishListHtml();
  }

  function dishCard(d) {
    const sold = isSoldOut(d);
    const left = state.stock[d.id];
    const inCart = state.cart[d.id] || 0;
    const tags = [d.portion, t("halal")].concat(d.veg ? [t("veg")] : []).join(" · ");
    const stockLabel = sold
      ? '<span class="badge badge-error">' + t("soldOut") + "</span>"
      : left <= 5 ? '<span class="badge badge-warning">' + t("left", { n: left }) + "</span>" : "";
    return '<li class="dish-card' + (sold ? " is-sold-out" : "") + '">' +
      '<button class="dish-main" data-action="open-dish" data-id="' + d.id + '">' +
      '<span class="dish-photo">' + plate(d) + "</span>" +
      '<span class="dish-info"><span class="dish-name">' + esc(dishName(d)) + "</span>" +
      '<span class="dish-meta">' + esc(tags) + "</span>" +
      '<span class="dish-row"><span class="dish-price">' + price(d.price) + "</span>" + stockLabel + "</span></span></button>" +
      '<button class="add-btn" data-action="add" data-id="' + d.id + '" aria-label="' + esc(t("addNamed", { name: dishName(d) })) + '"' + (sold ? " disabled" : "") + ">" +
      icon("plus", 20) + (inCart ? '<span class="qty-badge" aria-hidden="true">' + inCart + "</span>" : "") + "</button></li>";
  }

  function cartBar() {
    const n = cartCount();
    if (!n) return "";
    return '<div class="cart-bar"><a class="btn btn-primary btn-block cart-bar-btn" href="#/cart">' +
      '<span class="cart-bar-count">' + n + "</span><span>" + t("cart") + "</span>" +
      '<span class="cart-bar-sum">' + price(cartTotal()) + "</span></a></div>";
  }

  // ---- Dish detail sheet (modal) ----
  function renderSheet() {
    if (!state.dishOpen) { sheetRoot.innerHTML = ""; document.body.classList.remove("no-scroll"); return; }
    // Re-drawing an open sheet (e.g. quantity change) must not replay the slide-up animation
    const anim = sheetRoot.querySelector(".sheet") ? " no-anim" : "";
    const d = dishById(state.dishOpen);
    const sold = isSoldOut(d);
    const fav = state.prefs.favourites.includes(d.id);
    const max = Math.max(1, state.stock[d.id] || 1);
    sheetRoot.innerHTML =
      '<div class="scrim' + anim + '" data-action="close-sheet"></div>' +
      '<div class="sheet' + anim + '" role="dialog" aria-modal="true" aria-labelledby="sheet-title">' +
      '<div class="sheet-photo">' + plate(d, 168) +
      '<button class="icon-btn sheet-close" data-action="close-sheet" aria-label="' + t("close") + '">' + icon("x") + "</button>" +
      '<button class="icon-btn sheet-fav' + (fav ? " is-on" : "") + '" data-action="toggle-fav" data-id="' + d.id + '" aria-pressed="' + fav + '" aria-label="' + (fav ? t("removeFav") : t("addFav")) + '">' + icon("heart") + "</button></div>" +
      '<div class="sheet-body">' +
      '<h2 id="sheet-title" class="h2">' + esc(dishName(d)) + "</h2>" +
      '<p class="dish-meta">' + esc([d.portion, t("halal")].concat(d.veg ? [t("veg")] : []).join(" · ")) + "</p>" +
      '<p class="sheet-price">' + price(d.price) + "</p>" +
      '<dl class="nutrition"><div><dt>' + t("kcal") + "</dt><dd>" + d.kcal + "</dd></div><div><dt>" + t("protein") + "</dt><dd>" + d.protein + " g</dd></div></dl>" +
      '<p class="allergen-line">' + icon("shield", 18) + "<span><strong>" + t("contains") + ":</strong> " +
      (d.allergens.length ? esc(allergenNames(d.allergens)) : t("noAllergens")) + "</span></p>" +
      (sold
        ? '<p class="notice notice-error">' + icon("alert", 18) + "<span>" + t("soldOut") + "</span></p>"
        : '<div class="sheet-actions">' +
          '<div class="stepper" role="group" aria-label="' + t("quantity") + '">' +
          '<button class="icon-btn" data-action="sheet-qty" data-d="-1" aria-label="' + t("decrease") + '"' + (state.sheetQty <= 1 ? " disabled" : "") + ">" + icon("minus", 20) + "</button>" +
          '<output aria-live="polite">' + state.sheetQty + "</output>" +
          '<button class="icon-btn" data-action="sheet-qty" data-d="1" aria-label="' + t("increase") + '"' + (state.sheetQty >= max ? " disabled" : "") + ">" + icon("plus", 20) + "</button></div>" +
          '<button class="btn btn-primary btn-grow" data-action="sheet-add" data-id="' + d.id + '">' + t("addToCart", { sum: price(d.price * state.sheetQty) }) + "</button></div>") +
      "</div></div>";
    document.body.classList.add("no-scroll");
  }

  function openSheet(id) {
    state.lastFocus = document.activeElement;
    state.dishOpen = id;
    state.sheetQty = 1;
    renderSheet();
    const btn = sheetRoot.querySelector(".sheet-close");
    if (btn) btn.focus();
  }

  function closeSheet() {
    state.dishOpen = null;
    renderSheet();
    renderDishList();
    if (view.dataset.page === "menu" || view.dataset.page === "favourites") refreshCartBar();
    if (state.lastFocus && document.contains(state.lastFocus)) state.lastFocus.focus();
  }

  function refreshCartBar() {
    const old = view.querySelector(".cart-bar");
    const html = cartBar();
    if (old) old.outerHTML = html || "";
    else if (html) view.querySelector(".page").insertAdjacentHTML("beforeend", html);
  }

  // ---- Cart ----
  function renderCart() {
    const lines = cartLines();
    if (!lines.length) {
      return '<section class="page">' + header(t("cart"), "menu") +
        emptyState("bag", t("cartEmpty"), t("cartEmptySub"), '<a class="btn btn-primary" href="#/menu">' + t("toMenu") + "</a>") + "</section>";
    }
    const blocked = cartHasSoldOut();
    return '<section class="page">' + header(t("cart"), "menu") +
      '<ul class="cart-list">' + lines.map(l => {
        const sold = isSoldOut(l.dish);
        const max = state.stock[l.dish.id] || 0;
        return '<li class="cart-line' + (sold ? " is-sold-out" : "") + '">' +
          '<span class="cart-photo">' + plate(l.dish, 48) + "</span>" +
          '<div class="cart-info"><p class="dish-name">' + esc(dishName(l.dish)) + "</p>" +
          '<p class="dish-price">' + price(l.dish.price * l.qty) + "</p>" +
          (sold ? '<p class="badge badge-error">' + t("soldOut") + "</p>" : "") + "</div>" +
          (sold
            ? '<button class="btn btn-ghost btn-sm" data-action="cart-remove" data-id="' + l.dish.id + '">' + icon("trash", 18) + t("remove") + "</button>"
            : '<div class="stepper stepper-sm" role="group" aria-label="' + esc(t("quantity") + ": " + dishName(l.dish)) + '">' +
              '<button class="icon-btn" data-action="cart-qty" data-id="' + l.dish.id + '" data-d="-1" aria-label="' + t("decrease") + '">' + icon(l.qty === 1 ? "trash" : "minus", 18) + "</button>" +
              "<output>" + l.qty + "</output>" +
              '<button class="icon-btn" data-action="cart-qty" data-id="' + l.dish.id + '" data-d="1" aria-label="' + t("increase") + '"' + (l.qty >= max ? " disabled" : "") + ">" + icon("plus", 18) + "</button></div>") +
          "</li>";
      }).join("") + "</ul>" +
      '<div class="summary"><span>' + t("total") + " · " + t("items", { n: cartCount() }) + "</span><strong>" + price(cartTotal()) + "</strong></div>" +
      (blocked ? '<p class="notice notice-error">' + icon("alert", 18) + "<span>" + t("removeSoldOut") + "</span></p>" : "") +
      '<div class="page-actions sticky-actions"><button class="btn btn-primary btn-block" data-action="nav" data-to="slot"' + (blocked ? " disabled" : "") + ">" + icon("clock", 20) + t("chooseSlot") + "</button></div>" +
      "</section>";
  }

  // ---- Pickup slot ----
  function renderSlot() {
    if (!cartCount()) { setTimeout(() => go("cart")); return ""; }
    return '<section class="page">' + header(t("slotTitle"), "cart") +
      '<p class="lead">' + t("slotSub") + "</p>" +
      '<div class="slot-grid" role="radiogroup" aria-label="' + t("pickupAt") + '">' +
      SLOTS.map(s => {
        const free = s.capacity - Store.slotTaken(s);
        const full = free <= 0;
        const sel = state.selectedSlot === s.id;
        return '<button class="slot' + (sel ? " is-selected" : "") + (full ? " is-full" : "") + '" role="radio" aria-checked="' + sel + '" data-action="slot" data-id="' + s.id + '"' + (full ? ' disabled aria-disabled="true"' : "") + ">" +
          '<span class="slot-time">' + s.id + "</span>" +
          '<span class="slot-cap">' + (full ? t("slotFull") : t("slotLeft", { n: free })) + "</span></button>";
      }).join("") + "</div>" +
      '<div class="page-actions sticky-actions"><button class="btn btn-primary btn-block" data-action="nav" data-to="pay"' + (state.selectedSlot ? "" : " disabled") + ">" +
      (state.selectedSlot ? t("toPayment") : t("pickSlotFirst")) + "</button></div></section>";
  }

  // ---- Payment ----
  function renderPay() {
    if (!cartCount() || !state.selectedSlot) { setTimeout(() => go(cartCount() ? "slot" : "cart")); return ""; }
    const methods = [["kaspi", "wallet", t("kaspi")], ["card", "card", t("card")]];
    return '<section class="page">' + header(t("payTitle"), "slot") +
      '<div class="card summary-card"><h2 class="h3">' + t("yourOrder") + "</h2>" +
      '<ul class="summary-lines">' + cartLines().map(l => "<li><span>" + l.qty + " × " + esc(dishName(l.dish)) + "</span><span>" + price(l.qty * l.dish.price) + "</span></li>").join("") + "</ul>" +
      '<p class="summary-row">' + icon("clock", 18) + "<span>" + t("pickupAt") + "</span><strong>" + state.selectedSlot + "</strong></p>" +
      '<p class="summary-row total-row"><span>' + t("total") + "</span><strong>" + price(cartTotal()) + "</strong></p></div>" +
      '<fieldset class="pay-methods"><legend class="h3">' + t("payMethod") + "</legend>" +
      methods.map(([id, ic, label]) =>
        '<label class="option-card"><input type="radio" name="pay" value="' + id + '" data-action="pay-method"' + (state.payMethod === id ? " checked" : "") + ">" +
        '<span class="option-icon">' + icon(ic) + '</span><span class="option-text">' + label + '</span><span class="radio-mark" aria-hidden="true"></span></label>'
      ).join("") + "</fieldset>" +
      '<p class="hint demo-note">' + t("demoPay") + "</p>" +
      '<div class="page-actions sticky-actions"><button class="btn btn-primary btn-block" data-action="pay"' + (state.paying ? ' disabled aria-busy="true"' : "") + ">" +
      (state.paying ? '<span class="spinner" aria-hidden="true"></span>' + t("paying") : t("pay", { sum: price(cartTotal()) })) + "</button></div></section>";
  }

  function makeCode() {
    const letters = "ABCDEFGHKMNPRSTX";
    return letters[Math.floor(Math.random() * letters.length)] + "-" + String(Math.floor(Math.random() * 90) + 10);
  }

  function pay() {
    if (state.paying) return;
    state.paying = true;
    render();
    setTimeout(() => {
      const lines = cartLines();
      const order = {
        id: "o" + Date.now(),
        code: makeCode(),
        slot: state.selectedSlot,
        items: lines.map(l => ({ id: l.dish.id, qty: l.qty })),
        total: cartTotal(),
        method: state.payMethod,
        status: "paid",            // paid → cooking → ready → done (Figma: orderStatus)
        createdAt: Date.now()
      };
      // Take portions from stock
      const stock = Store.getStock();
      lines.forEach(l => { stock[l.dish.id] = Math.max(0, (stock[l.dish.id] || 0) - l.qty); });
      Store.saveStock(stock);
      state.stock = stock;

      const orders = Store.getOrders();
      orders.unshift(order);
      Store.saveOrders(orders);
      state.lastStatuses[order.id] = "paid";

      state.cart = {};
      saveCart();
      state.selectedSlot = null;
      state.paying = false;
      go("ticket/" + order.id);
    }, 1200);
  }

  // ---- Ticket: pickup code, QR and status ----
  const STEPS = ["paid", "cooking", "ready"];
  const statusLabel = s => t({ paid: "stPaid", cooking: "stCooking", ready: "stReady", done: "stDone" }[s]);

  function tracker(status) {
    const idx = status === "done" ? 3 : STEPS.indexOf(status);
    return '<ol class="tracker" aria-label="' + esc(t("statusNow", { s: statusLabel(status) })) + '">' +
      STEPS.map((s, i) =>
        '<li class="step' + (i < idx ? " is-done" : "") + (i === idx ? " is-current" : "") + '"' + (i === idx ? ' aria-current="step"' : "") + ">" +
        '<span class="step-dot">' + (i <= idx ? icon("check", 14) : "") + "</span><span class=\"step-label\">" + statusLabel(s) + "</span></li>"
      ).join("") + "</ol>";
  }

  function renderTicket(id) {
    const order = Store.getOrders().find(o => o.id === id);
    if (!order) { setTimeout(() => go("orders")); return ""; }
    const ready = order.status === "ready";
    return '<section class="page page-ticket">' + header(ready ? t("stReady") : t("ticketTitle"), "orders") +
      '<div class="ticket' + (ready ? " is-ready" : "") + '">' +
      '<p class="eyebrow">' + t("pickupCode") + "</p>" +
      '<p class="pickup-code">' + esc(order.code) + "</p>" +
      '<div id="qr" class="qr" data-value="TABAQ:' + esc(order.id) + ":" + esc(order.code) + '" role="img" aria-label="QR ' + esc(order.code) + '"></div>' +
      '<p class="ticket-slot">' + icon("clock", 18) + t("orderAt", { slot: order.slot }) + "</p>" +
      '<p class="hint">' + t("showCode") + "</p></div>" +
      '<div class="card" aria-live="polite">' + tracker(order.status) + "</div>" +
      '<div class="card"><ul class="summary-lines">' + order.items.map(i => {
        const d = dishById(i.id);
        return "<li><span>" + i.qty + " × " + esc(dishName(d)) + "</span><span>" + price(i.qty * d.price) + "</span></li>";
      }).join("") + '</ul><p class="summary-row total-row"><span>' + t("total") + "</span><strong>" + price(order.total) + "</strong></p></div>" +
      '<div class="page-actions"><a class="btn btn-secondary btn-block" href="staff.html" target="_blank" rel="noopener">' + icon("store", 20) + t("openStaff") + "</a></div>" +
      "</section>";
  }

  function drawQr() {
    const el = document.getElementById("qr");
    if (!el) return;
    if (typeof qrcode !== "function") { el.textContent = ""; el.classList.add("qr-missing"); return; }
    const qr = qrcode(0, "M");
    qr.addData(el.dataset.value);
    qr.make();
    el.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  }

  // ---- Orders ----
  function renderOrders() {
    const orders = Store.getOrders();
    if (!orders.length) {
      return '<section class="page">' + header(t("tabOrders")) +
        emptyState("orders", t("noOrders"), t("noOrdersSub"), '<a class="btn btn-primary" href="#/menu">' + t("toMenu") + "</a>") + "</section>";
    }
    const active = orders.filter(o => o.status !== "done");
    const done = orders.filter(o => o.status === "done");
    const card = o =>
      '<li class="order-card">' +
      '<a class="order-main" href="#/ticket/' + o.id + '">' +
      '<span class="order-code">' + esc(o.code) + "</span>" +
      '<span class="order-info"><span class="dish-name">' + esc(o.items.map(i => i.qty + "× " + dishName(dishById(i.id))).join(", ")) + "</span>" +
      '<span class="dish-meta">' + t("orderAt", { slot: o.slot }) + " · " + price(o.total) + "</span></span>" +
      '<span class="status-chip status-' + o.status + '">' + statusLabel(o.status) + "</span></a>" +
      '<button class="btn btn-ghost btn-sm" data-action="repeat" data-id="' + o.id + '">' + icon("repeat", 18) + t("repeat") + "</button></li>";
    return '<section class="page">' + header(t("tabOrders")) +
      (active.length ? '<h2 class="section-title">' + t("activeOrders") + '</h2><ul class="order-list">' + active.map(card).join("") + "</ul>" : "") +
      (done.length ? '<h2 class="section-title">' + t("history") + '</h2><ul class="order-list">' + done.map(card).join("") + "</ul>" : "") +
      "</section>";
  }

  function repeatOrder(id) {
    const order = Store.getOrders().find(o => o.id === id);
    if (!order) return;
    let skipped = 0;
    order.items.forEach(i => {
      const d = dishById(i.id);
      const room = (state.stock[i.id] || 0) - (state.cart[i.id] || 0);
      const qty = Math.min(i.qty, Math.max(0, room));
      if (qty < i.qty) skipped += i.qty - qty;
      if (qty > 0 && d) state.cart[i.id] = (state.cart[i.id] || 0) + qty;
    });
    saveCart();
    if (skipped) toast(t("repeatSkipped", { n: skipped }), "warning");
    else toast(t("added"), "success");
    go("cart");
  }

  // ---- Favourites ----
  function renderFavourites() {
    const favs = state.prefs.favourites.map(dishById).filter(Boolean);
    return '<section class="page page-menu">' + header(t("tabFav")) +
      (favs.length
        ? '<ul class="dish-list">' + favs.map(dishCard).join("") + "</ul>" + cartBar()
        : emptyState("heart", t("favEmpty"), t("favEmptySub"), '<a class="btn btn-primary" href="#/menu">' + t("toMenu") + "</a>")) +
      "</section>";
  }

  // ---- Profile ----
  function renderProfile() {
    const p = state.prefs;
    return '<section class="page">' + header(t("tabProfile")) +
      '<div class="profile-head"><span class="avatar" aria-hidden="true">' + icon("user", 28) + "</span>" +
      '<div><p class="h3">' + t("student") + "</p><p class=\"dish-meta\">ID " + esc(p.uniId || "—") + "</p></div></div>" +
      '<div class="settings">' +
      '<fieldset class="setting"><legend class="setting-label">' + icon("globe", 20) + t("language") + "</legend>" +
      '<div class="segmented">' + I18N.LANGS.map(l =>
        '<label><input type="radio" name="plang" value="' + l.id + '" data-action="set-lang"' + (p.lang === l.id ? " checked" : "") + "><span>" + l.short + "</span></label>"
      ).join("") + "</div></fieldset>" +
      '<a class="setting setting-link" href="#/allergens"><span class="setting-label">' + icon("shield", 20) + t("dietTitle") + "</span>" +
      '<span class="setting-value">' + esc(p.allergens.length ? allergenNames(p.allergens) : t("allergensNone")) + icon("chevron", 20) + "</span></a>" +
      switchRow("theme", "moon", t("darkTheme"), p.theme === "dark") +
      switchRow("notify", "bell", t("notifReady"), p.notify) +
      '<details class="setting setting-help"><summary class="setting-label">' + icon("help", 20) + t("help") + "</summary><p class=\"hint\">" + t("helpText") + "</p></details>" +
      '<a class="setting setting-link" href="staff.html" target="_blank" rel="noopener"><span class="setting-label">' + icon("store", 20) + t("staffPanel") + "</span>" + icon("chevron", 20) + "</a>" +
      "</div>" +
      '<div class="page-actions stack"><button class="btn btn-secondary btn-block" data-action="sign-out">' + icon("logout", 20) + t("signOut") + "</button>" +
      '<button class="btn btn-ghost btn-block" data-action="reset">' + t("resetDemo") + "</button></div></section>";
  }

  function switchRow(name, ic, label, on) {
    return '<label class="setting"><span class="setting-label">' + icon(ic, 20) + label + "</span>" +
      '<input type="checkbox" class="switch" role="switch" data-action="toggle-' + name + '"' + (on ? " checked" : "") + "></label>";
  }

  function emptyState(ic, title, sub, action) {
    return '<div class="empty"><span class="empty-icon">' + icon(ic, 32) + "</span>" +
      '<p class="h3">' + title + '</p><p class="hint">' + sub + "</p>" + (action || "") + "</div>";
  }

  // ---------- Toasts ("push notifications" inside the demo) ----------
  function toast(msg, type) {
    const region = document.getElementById("toasts");
    region.innerHTML = "";   // one message at a time
    const el = document.createElement("div");
    el.className = "toast toast-" + (type || "info");
    el.innerHTML = icon(type === "success" ? "check" : type === "warning" ? "alert" : "bell", 20) + "<span>" + esc(msg) + "</span>";
    region.appendChild(el);
    setTimeout(() => el.classList.add("is-leaving"), 3600);
    setTimeout(() => el.remove(), 4000);
  }

  // ---------- Events ----------
  function addToCart(id, qty) {
    const d = dishById(id);
    if (!d || isSoldOut(d)) return;
    const next = Math.min((state.cart[id] || 0) + qty, state.stock[id]);
    state.cart[id] = next;
    saveCart();
  }

  document.addEventListener("click", e => {
    const el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    const a = el.dataset.action;
    const id = el.dataset.id;

    switch (a) {
      case "nav": go(el.dataset.to); break;
      case "category": state.category = id; render(); break;
      case "cycle-lang": {
        const ids = I18N.LANGS.map(l => l.id);
        state.prefs.lang = ids[(ids.indexOf(state.prefs.lang) + 1) % ids.length];
        savePrefs(); render(); break;
      }
      case "open-dish": openSheet(id); break;
      case "close-sheet": closeSheet(); break;
      case "add":
        addToCart(id, 1);
        toast(t("added"), "success");
        renderDishList(); refreshCartBar();
        if (view.dataset.page === "favourites") render();
        break;
      case "sheet-qty":
        state.sheetQty = Math.max(1, state.sheetQty + Number(el.dataset.d));
        renderSheet();
        sheetRoot.querySelector('[data-action="sheet-qty"][data-d="' + el.dataset.d + '"]')?.focus();
        break;
      case "sheet-add":
        addToCart(id, state.sheetQty);
        toast(t("added"), "success");
        closeSheet();
        break;
      case "toggle-fav": {
        const f = state.prefs.favourites;
        const i = f.indexOf(id);
        if (i > -1) f.splice(i, 1); else f.push(id);
        savePrefs(); renderSheet();
        sheetRoot.querySelector(".sheet-fav")?.focus();
        if (view.dataset.page === "favourites") view.innerHTML = renderFavourites();
        break;
      }
      case "cart-qty": {
        const next = (state.cart[id] || 0) + Number(el.dataset.d);
        if (next <= 0) delete state.cart[id]; else state.cart[id] = Math.min(next, state.stock[id]);
        saveCart(); render(); break;
      }
      case "cart-remove": delete state.cart[id]; saveCart(); render(); break;
      case "slot": state.selectedSlot = id; render(); view.querySelector('[data-id="' + id + '"]')?.focus(); break;
      case "pay": pay(); break;
      case "repeat": repeatOrder(id); break;
      case "skip-allergens": state.prefs.onboarded = true; savePrefs(); go("menu"); break;
      case "sign-out":
        state.prefs.signedIn = false; state.prefs.onboarded = false;
        state.signin = { step: "id", id: "", code: "", error: "" };
        savePrefs(); go("welcome"); break;
      case "reset":
        Store.reset(); location.hash = ""; location.reload(); break;
    }
  });

  document.addEventListener("change", e => {
    const el = e.target;
    const a = el.dataset.action;
    if (a === "set-lang") { state.prefs.lang = el.value; savePrefs(); render(); document.querySelector('[data-action="set-lang"]:checked')?.focus(); }
    if (a === "pay-method") { state.payMethod = el.value; }
    if (a === "toggle-theme") { state.prefs.theme = el.checked ? "dark" : "light"; savePrefs(); document.documentElement.setAttribute("data-theme", state.prefs.theme); }
    if (a === "toggle-notify") { state.prefs.notify = el.checked; savePrefs(); }
  });

  document.addEventListener("submit", e => {
    const form = e.target;
    e.preventDefault();
    if (form.dataset.form === "signin") {
      const s = state.signin;
      if (s.step === "id") {
        s.id = form.querySelector("#uid").value.trim();
        if (!/^\d{6}$/.test(s.id)) { s.error = "id"; render(); document.getElementById("uid").focus(); return; }
        s.error = ""; s.step = "code"; render(); document.getElementById("sms").focus();
      } else {
        s.code = form.querySelector("#sms").value.trim();
        if (!/^\d{4}$/.test(s.code)) { s.error = "code"; render(); document.getElementById("sms").focus(); return; }
        state.prefs.signedIn = true; state.prefs.uniId = s.id;
        savePrefs(); go("allergens");
      }
    }
    if (form.dataset.form === "allergens") {
      state.prefs.allergens = Array.from(form.querySelectorAll('input[name="allergen"]:checked')).map(i => i.value);
      const first = !state.prefs.onboarded;
      state.prefs.onboarded = true;
      savePrefs();
      toast(t("saved"), "success");
      go(first ? "menu" : "profile");
    }
  });

  // Esc closes the dish sheet; Tab stays inside it while it is open
  document.addEventListener("keydown", e => {
    if (!state.dishOpen) return;
    if (e.key === "Escape") { closeSheet(); return; }
    if (e.key === "Tab") {
      const f = sheetRoot.querySelectorAll("button:not([disabled])");
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Live updates from the staff dashboard (another tab)
  window.addEventListener("storage", e => {
    if (e.key === Store.KEYS.stock) state.stock = Store.getStock();
    if (e.key === Store.KEYS.orders) {
      const orders = Store.getOrders();
      orders.forEach(o => {
        if (o.status === "ready" && state.lastStatuses[o.id] !== "ready" && state.prefs.notify) {
          toast(t("readyToast", { code: o.code }), "success");
          if (navigator.vibrate) navigator.vibrate(200);
        }
      });
      state.lastStatuses = statusMap(orders);
    }
    if (e.key === Store.KEYS.orders || e.key === Store.KEYS.stock) {
      if (state.dishOpen) renderSheet();
      const page = route().page;
      if (page === "menu") { renderDishList(); refreshCartBar(); }
      else if (page !== "pay" && page !== "signin") render();
    }
  });

  window.addEventListener("hashchange", () => {
    state.dishOpen = null;
    render();
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });
  });

  render();
})();
