/* Shared storage and helpers for the student app and the staff dashboard.
   Both pages read and write localStorage. When one browser tab changes it,
   the other tab gets a "storage" event, which is how the staff "Mark ready"
   button updates the student's order status live (no server needed for the demo). */

window.Store = (function () {
  const KEYS = {
    orders: "tabaq.orders",
    stock: "tabaq.stock",
    prefs: "tabaq.prefs",
    cart: "tabaq.cart"
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: keep in memory only */ }
  }

  function defaultStock() {
    const s = {};
    TABAQ_DATA.DISHES.forEach(d => { s[d.id] = d.stock; });
    return s;
  }

  return {
    KEYS,
    getOrders: () => read(KEYS.orders, []),
    saveOrders: orders => write(KEYS.orders, orders),
    getStock: () => Object.assign(defaultStock(), read(KEYS.stock, {})),
    saveStock: stock => write(KEYS.stock, stock),
    getPrefs: () => read(KEYS.prefs, null),
    savePrefs: prefs => write(KEYS.prefs, prefs),
    getCart: () => read(KEYS.cart, {}),
    saveCart: cart => write(KEYS.cart, cart),

    updateOrder(id, patch) {
      const orders = this.getOrders();
      const order = orders.find(o => o.id === id);
      if (order) { Object.assign(order, patch); this.saveOrders(orders); }
      return order;
    },

    // Booked places in a slot = other students (demo number) + our own orders
    slotTaken(slot) {
      return slot.taken + this.getOrders().filter(o => o.slot === slot.id).length;
    },

    reset() {
      Object.values(KEYS).forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
    }
  };
})();

window.UI = (function () {
  // "1 200 ₸" with non-breaking spaces so the price never wraps
  function price(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₸";
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Rounded line icons, 24×24, 2px stroke (same style as the Figma icon set)
  const P = {
    menu: '<path d="M4 3v7a3 3 0 0 0 3 3v8M7 3v6M10 3v7a3 3 0 0 1-3 3"/><path d="M17 21V3c-2 0-4 2.5-4 7h4"/>',
    orders: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',
    wallet: '<path d="M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1z"/><path d="M4 7V6a2 2 0 0 1 2-2h11v3"/><circle cx="16" cy="13" r="1"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    shield: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/>',
    repeat: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
    store: '<path d="M4 10v10h16V10M3 10l2-6h14l2 6z"/><path d="M10 20v-5h4v5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };

  function icon(name, size) {
    const s = size || 24;
    return '<svg class="icon" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[name] || "") + "</svg>";
  }

  // Placeholder "top-down plate" illustration, coloured by category.
  // Replace with real photos of canteen dishes (see README).
  function plate(dish, size) {
    const cat = TABAQ_DATA.CATEGORIES.find(c => c.id === dish.cat);
    const hue = cat ? cat.hue : "#C9763E";
    const s = size || 72;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 72 72" aria-hidden="true" focusable="false">' +
      '<circle cx="36" cy="36" r="33" fill="#FFFFFF" stroke="#E3D8C6" stroke-width="2"/>' +
      '<circle cx="36" cy="36" r="25" fill="#F7EFE3"/>' +
      '<circle cx="36" cy="36" r="17" fill="' + hue + '" opacity=".9"/>' +
      '<circle cx="30" cy="31" r="4" fill="#FFFFFF" opacity=".35"/>' +
      '<circle cx="42" cy="40" r="3" fill="#1C1B1F" opacity=".12"/>' +
      "</svg>";
  }

  return { price, esc, icon, plate };
})();
