/* BATATA — gedeelde logica: winkelmandje (localStorage), formattering, navigatie */
(function () {
  const KEY = "batata_cart_v1";
  const D = window.BATATA;

  const money = (n) =>
    n == null ? "–" : "€ " + n.toFixed(2).replace(".", ",");

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Product opzoeken over alle categorieën
  const products = {};
  D.categories.forEach((c) => c.items.forEach((p) => (products[p.id] = { ...p, category: c.id })));

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && Array.isArray(s.lines)) {
        // Verwijder producten die niet (meer) bestaan of geen prijs hebben
        s.lines = s.lines.filter((l) => products[l.id] && products[l.id].price != null);
        return s;
      }
    } catch (e) {}
    return { mode: "pickup", lines: [] };
  }

  let state = load();
  const listeners = new Set();

  function save() {
    localStorage.setItem(KEY, JSON.stringify(state));
    listeners.forEach((fn) => fn(state));
  }

  // Prijs van één regel (product + gekozen opties) per stuk
  function unitPrice(line) {
    const p = products[line.id];
    let total = p.price;
    (p.options || []).forEach((g) => {
      const sel = line.options?.[g.id];
      const ids = Array.isArray(sel) ? sel : sel ? [sel] : [];
      ids.forEach((cid) => {
        const ch = g.choices.find((c) => c.id === cid);
        if (ch) total += ch.price || 0;
      });
    });
    return total;
  }

  function optionLabel(line) {
    const p = products[line.id];
    const parts = [];
    (p.options || []).forEach((g) => {
      const sel = line.options?.[g.id];
      const ids = Array.isArray(sel) ? sel : sel ? [sel] : [];
      ids.forEach((cid) => {
        const ch = g.choices.find((c) => c.id === cid);
        if (ch) parts.push(ch.name);
      });
    });
    if (line.note) parts.push("“" + line.note + "”");
    return parts.join(" · ");
  }

  // Zelfde product + zelfde opties + zelfde opmerking => samenvoegen
  const sig = (l) => l.id + "|" + JSON.stringify(l.options || {}) + "|" + (l.note || "");

  const Cart = {
    get state() { return state; },
    products,
    money,
    esc,
    unitPrice,
    optionLabel,
    add(id, qty = 1, options = {}, note = "") {
      const p = products[id];
      if (!p || p.price == null) return;
      const line = { key: "", id, qty, options, note: note.trim() };
      line.key = sig(line);
      const ex = state.lines.find((l) => l.key === line.key);
      if (ex) ex.qty += qty;
      else state.lines.push(line);
      save();
    },
    setQty(key, qty) {
      const l = state.lines.find((x) => x.key === key);
      if (!l) return;
      l.qty = Math.max(0, Math.min(99, qty));
      if (l.qty === 0) state.lines = state.lines.filter((x) => x !== l);
      save();
    },
    clear() { state.lines = []; save(); },
    setMode(m) { state.mode = m; save(); },
    count() { return state.lines.reduce((a, l) => a + l.qty, 0); },
    subtotal() { return state.lines.reduce((a, l) => a + unitPrice(l) * l.qty, 0); },
    deliveryFee() {
      return state.mode === "delivery" ? D.ordering.deliveryFee : 0;
    },
    total() {
      const fee = Cart.deliveryFee();
      return Cart.subtotal() + (fee || 0);
    },
    // Resterend bedrag tot minimum (alleen levering); 0 als OK of onbekend
    shortOfMinimum() {
      const min = D.ordering.minOrderDelivery;
      if (state.mode !== "delivery" || min == null) return 0;
      return Math.max(0, min - Cart.subtotal());
    },
    subscribe(fn) { listeners.add(fn); fn(state); return () => listeners.delete(fn); },
  };

  // Synchroniseren tussen tabbladen
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) { state = load(); listeners.forEach((fn) => fn(state)); }
  });

  window.Cart = Cart;

  // ---- Gedeelde UI: badge in header, mobiel menu, jaartal, restaurantinfo ----
  document.addEventListener("DOMContentLoaded", () => {
    Cart.subscribe(() => {
      const n = Cart.count();
      document.querySelectorAll("[data-cart-count]").forEach((el) => {
        el.textContent = n;
        el.hidden = n === 0;
      });
    });

    const toggle = document.querySelector(".nav-toggle");
    const header = document.querySelector(".site-header");
    if (toggle && header) {
      toggle.addEventListener("click", () => {
        const open = header.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open);
        document.body.classList.toggle("no-scroll", open);
      });
      header.querySelectorAll(".mobile-nav a").forEach((a) =>
        a.addEventListener("click", () => {
          header.classList.remove("open");
          document.body.classList.remove("no-scroll");
          toggle.setAttribute("aria-expanded", "false");
        })
      );
    }

    // Header krijgt achtergrond na scrollen
    if (header && header.classList.contains("overlay")) {
      const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

    // Contactinfo invullen (telefoon/uren alleen tonen indien bekend)
    const R = D.restaurant;
    document.querySelectorAll("[data-hours]").forEach((el) => (el.innerHTML = hoursHtml(R.hours)));
    document.querySelectorAll("[data-phone]").forEach((el) => {
      if (R.phone) el.innerHTML = `<a href="tel:${esc(R.phone.replace(/\s/g, ""))}">${esc(R.phone)}</a>`;
      else el.textContent = "Volgt binnenkort";
    });
  });

  const DAYS = ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"];
  function hoursHtml(h) {
    if (!h) return '<span class="muted">Openingsuren volgen binnenkort</span>';
    return [1, 2, 3, 4, 5, 6, 0]
      .map((d) => `<div class="hours-row"><span>${DAYS[d]}</span><span>${h[d] ? h[d].join(" – ") : "Gesloten"}</span></div>`)
      .join("");
  }
})();
