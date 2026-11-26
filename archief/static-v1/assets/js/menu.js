/* BATATA — menupagina: categorieën, zoeken, product-modal, winkelmand */
(function () {
  const D = window.BATATA;
  const { money, esc, unitPrice, optionLabel } = window.Cart;
  const Cart = window.Cart;
  const $ = (s, el = document) => el.querySelector(s);

  const list = $("#menu-list");
  const catNav = $("#cat-nav");

  // ---------- Render menu ----------
  function itemHtml(p) {
    const na = p.price == null;
    const tags = (p.tags || []).map((t) => `<span class="tag ${t === "veggie" ? "veggie" : ""}">${esc(t)}</span>`).join("");
    return `
      <article class="item ${p.img ? "" : "no-img"} ${na ? "na" : ""}" id="item-${esc(p.id)}" data-id="${esc(p.id)}"
        data-search="${esc((p.name + " " + p.desc).toLowerCase())}" ${na ? "" : `role="button" tabindex="0" aria-label="${esc(p.name)}, ${money(p.price)} — bekijk en voeg toe"`}>
        <div>
          ${tags ? `<div>${tags}</div>` : ""}
          <h3>${esc(p.name)}</h3>
          ${p.desc ? `<p>${esc(p.desc)}</p>` : `<p></p>`}
          <span class="price">${na ? "Prijs volgt" : money(p.price)}</span>
        </div>
        ${p.img ? `<div class="item-img"><img src="${esc(p.img)}" alt="" loading="lazy"></div>` : ""}
        ${na ? "" : `<span class="add-btn" aria-hidden="true">+</span>`}
        <span class="in-cart" hidden></span>
      </article>`;
  }

  list.innerHTML = D.categories.map((c) => {
    return `
      <section class="menu-cat" id="cat-${esc(c.id)}" data-cat="${esc(c.id)}">
        <h2 class="d">${esc(c.name)}</h2>
        ${c.intro ? `<p class="cat-intro">${esc(c.intro)}</p>` : ""}
        <div class="items">${c.items.map(itemHtml).join("")}</div>
      </section>`;
  }).join("");
  if (D.categories.some((c) => c.items.some((p) => p.price == null))) {
    list.insertAdjacentHTML("afterbegin", `<div class="notice">Ons online menu wordt nog aangevuld: producten met “Prijs volgt” kan je voorlopig bestellen via <a href="${esc(D.restaurant.takeaway)}" target="_blank" rel="noopener">Takeaway</a> of in de zaak.</div>`);
  }

  catNav.innerHTML = D.categories.map((c, i) => `<a href="#cat-${esc(c.id)}" class="${i === 0 ? "on" : ""}" data-cat="${esc(c.id)}">${esc(c.name)}</a>`).join("");

  // ---------- Restaurant-meta ----------
  function renderMeta() {
    const o = D.ordering;
    const del = Cart.state.mode === "delivery";
    $("#meta-time").textContent = "🕒 " + (del ? `± ${o.deliveryMinutes} min levertijd` : `± ${o.prepMinutes} min bereidingstijd`);
    $("#meta-fee").textContent = del
      ? "🛵 Bezorging " + (o.deliveryFee == null ? "kosten volgen" : o.deliveryFee === 0 ? "gratis" : money(o.deliveryFee)) +
        (o.minOrderDelivery != null ? ` · min. ${money(o.minOrderDelivery)}` : "")
      : "🛍️ Afhalen in de zaak";
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === Cart.state.mode)));
  }
  document.querySelectorAll("[data-mode]").forEach((b) => {
    if (!D.ordering[b.dataset.mode]) b.hidden = true;
    b.addEventListener("click", () => Cart.setMode(b.dataset.mode));
  });

  // ---------- Scrollspy categorieën ----------
  const sections = [...document.querySelectorAll(".menu-cat")];
  let clickLock = false;
  function setActive(id) {
    catNav.querySelectorAll("a").forEach((a) => {
      const on = a.dataset.cat === id;
      a.classList.toggle("on", on);
      if (on) catNav.scrollTo({ left: a.offsetLeft - 20, behavior: "smooth" });
    });
  }
  const io = new IntersectionObserver((entries) => {
    if (clickLock) return;
    const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (vis[0]) setActive(vis[0].target.dataset.cat);
  }, { rootMargin: "-160px 0px -60% 0px" });
  sections.forEach((s) => io.observe(s));
  catNav.addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a) return;
    setActive(a.dataset.cat);
    clickLock = true; setTimeout(() => (clickLock = false), 800);
  });

  // ---------- Zoeken ----------
  $("#search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    let any = false;
    sections.forEach((sec) => {
      let n = 0;
      sec.querySelectorAll(".item").forEach((it) => {
        const show = !q || it.dataset.search.includes(q);
        it.hidden = !show; if (show) n++;
      });
      sec.hidden = n === 0; if (n) any = true;
    });
    const nr = $("#no-results"); nr.hidden = any; $("span", nr).textContent = e.target.value;
  });

  // ---------- Product-modal ----------
  const modal = $("#item-modal");
  const form = $("#item-form");
  let cur = null, qty = 1, lastFocus = null;

  function openItem(id) {
    const p = Cart.products[id];
    if (!p || p.price == null) return;
    cur = p; qty = 1; lastFocus = document.activeElement;
    $("#m-img").innerHTML = p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}">` : `<div class="ph-img"><img src="assets/img/logo-transparant.png" alt=""></div>`;
    $("#m-img").hidden = false;
    $("#m-title").textContent = p.name;
    $("#m-desc").textContent = p.desc || "";
    $("#m-price").textContent = money(p.price);
    $("#m-note").value = "";
    $("#m-options").innerHTML = (p.options || []).map((g) => {
      const multi = g.type === "multi";
      const hint = g.required ? `<small class="req">Verplicht</small>` : multi && g.max ? `<small>Max. ${g.max}</small>` : `<small>Optioneel</small>`;
      return `<fieldset class="opt-group" data-group="${esc(g.id)}" style="border:0;padding:0;margin:22px 0 0">
        <legend class="sr-only">${esc(g.name)}</legend>
        <div class="opt-head"><strong>${esc(g.name)}</strong>${hint}</div>
        ${g.choices.map((c, i) => `
          <label class="opt">
            <input type="${multi ? "checkbox" : "radio"}" name="opt-${esc(g.id)}" value="${esc(c.id)}" ${!multi && g.required && i === 0 ? "checked" : ""}>
            <span>${esc(c.name)}</span>
            <span class="opt-price">${c.price ? "+ " + money(c.price) : ""}</span>
          </label>`).join("")}
      </fieldset>`;
    }).join("");
    updateModal();
    modal.classList.add("show"); modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    setTimeout(() => $("#m-add").focus(), 50);
  }

  function readOptions() {
    const out = {};
    (cur.options || []).forEach((g) => {
      const checked = [...form.querySelectorAll(`[name="opt-${CSS.escape(g.id)}"]:checked`)].map((i) => i.value);
      if (g.type === "multi") { if (checked.length) out[g.id] = checked; }
      else if (checked[0]) out[g.id] = checked[0];
    });
    return out;
  }

  function updateModal() {
    // Max-aantal bij multi-keuzes afdwingen
    (cur.options || []).forEach((g) => {
      if (g.type !== "multi" || !g.max) return;
      const boxes = [...form.querySelectorAll(`[name="opt-${CSS.escape(g.id)}"]`)];
      const n = boxes.filter((b) => b.checked).length;
      boxes.forEach((b) => (b.disabled = !b.checked && n >= g.max));
    });
    const price = unitPrice({ id: cur.id, options: readOptions() });
    $("#m-qty").textContent = qty;
    $("#m-total").textContent = money(price * qty);
    $("#m-minus").disabled = qty <= 1;
  }

  function closeModal() {
    modal.classList.remove("show"); modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocus) lastFocus.focus();
  }

  form.addEventListener("change", updateModal);
  $("#m-minus").addEventListener("click", () => { qty = Math.max(1, qty - 1); updateModal(); });
  $("#m-plus").addEventListener("click", () => { qty = Math.min(99, qty + 1); updateModal(); });
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal.classList.contains("show")) closeModal();
    else closeDrawer();
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const missing = (cur.options || []).find((g) => g.required && !readOptions()[g.id]);
    if (missing) { toast(`Kies eerst: ${missing.name}`); return; }
    Cart.add(cur.id, qty, readOptions(), $("#m-note").value);
    toast(`${qty}× ${cur.name} toegevoegd`);
    closeModal();
  });

  list.addEventListener("click", (e) => {
    const it = e.target.closest(".item");
    if (it && !it.classList.contains("na")) openItem(it.dataset.id);
  });
  list.addEventListener("keydown", (e) => {
    const it = e.target.closest(".item[role=button]");
    if (it && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openItem(it.dataset.id); }
  });

  // ---------- Winkelmand ----------
  const linesEl = $("#basket-lines");
  const footEl = $("#basket-foot");

  function renderBasket() {
    const s = Cart.state;
    $("#clear-cart").hidden = s.lines.length === 0;
    if (!s.lines.length) {
      linesEl.innerHTML = `<div class="basket-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
        <p style="margin:0 0 4px;color:var(--text);font-weight:600">Je winkelmand is leeg</p>
        <p style="margin:0;font-size:14px">Voeg gerechten toe om je bestelling te starten.</p></div>`;
      footEl.innerHTML = "";
      footEl.hidden = true;
    } else {
      footEl.hidden = false;
      linesEl.innerHTML = s.lines.map((l) => {
        const p = Cart.products[l.id];
        const opts = optionLabel(l);
        return `<div class="line">
          <div class="line-name">${esc(p.name)}</div>
          <div class="price">${money(unitPrice(l) * l.qty)}</div>
          ${opts ? `<div class="line-opts">${esc(opts)}</div>` : ""}
          <div class="qty" style="grid-column:1/-1;justify-self:start">
            <button type="button" data-k="${esc(l.key)}" data-d="-1" aria-label="Eén ${esc(p.name)} minder">${l.qty === 1 ? "🗑" : "−"}</button>
            <span>${l.qty}</span>
            <button type="button" data-k="${esc(l.key)}" data-d="1" aria-label="Eén ${esc(p.name)} meer">+</button>
          </div>
        </div>`;
      }).join("");

      const fee = Cart.deliveryFee();
      const short = Cart.shortOfMinimum();
      const del = s.mode === "delivery";
      footEl.innerHTML = `
        <div class="sum-row"><span>Subtotaal</span><span>${money(Cart.subtotal())}</span></div>
        ${del ? `<div class="sum-row"><span>Bezorgkosten</span><span>${fee == null ? "n.t.b." : fee === 0 ? "Gratis" : money(fee)}</span></div>` : ""}
        <div class="sum-row total"><span>Totaal</span><span>${money(Cart.total())}</span></div>
        ${short > 0 ? `<p class="min-note">Nog ${money(short)} tot het minimum bestelbedrag voor levering.</p>` : ""}
        <a class="btn btn-gold btn-block" href="checkout.html" ${short > 0 ? 'aria-disabled="true"' : ""}>Afrekenen (${money(Cart.total())})</a>`;
    }

    // Aantal-badges op productkaarten
    const counts = {};
    s.lines.forEach((l) => (counts[l.id] = (counts[l.id] || 0) + l.qty));
    document.querySelectorAll(".item").forEach((it) => {
      const b = $(".in-cart", it); const n = counts[it.dataset.id] || 0;
      b.hidden = !n; b.textContent = n;
    });

    // Mobiele balk
    const n = Cart.count();
    $("#cart-bar").hidden = n === 0;
    $("#cart-bar-count").textContent = n;
    $("#cart-bar-total").textContent = money(Cart.total());
    if (n === 0) closeDrawer();
  }

  linesEl.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]"); if (!b) return;
    const l = Cart.state.lines.find((x) => x.key === b.dataset.k);
    if (l) Cart.setQty(l.key, l.qty + Number(b.dataset.d));
  });
  $("#clear-cart").addEventListener("click", () => { if (confirm("Winkelmand leegmaken?")) Cart.clear(); });

  // Mobiele lade
  const aside = $("#mand");
  const isMobile = () => window.matchMedia("(max-width: 1100px)").matches;
  function openDrawer() { if (!isMobile()) return; aside.classList.add("drawer"); document.body.classList.add("no-scroll"); }
  function closeDrawer() { if (!aside.classList.contains("drawer")) return; aside.classList.remove("drawer"); document.body.classList.remove("no-scroll"); }
  $("#cart-bar").addEventListener("click", openDrawer);
  $("#basket-close").addEventListener("click", closeDrawer);
  aside.addEventListener("click", (e) => { if (e.target === aside) closeDrawer(); });
  document.querySelectorAll("[data-open-basket]").forEach((a) => a.addEventListener("click", (e) => {
    if (isMobile()) { e.preventDefault(); if (Cart.count()) openDrawer(); else toast("Je winkelmand is nog leeg"); }
  }));

  // ---------- Toast ----------
  let tt;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200);
  }

  Cart.subscribe(() => { renderMeta(); renderBasket(); });

  // Deeplink naar product (#item-xxx) of mandje (#mand)
  window.addEventListener("load", () => {
    const h = location.hash;
    if (h.startsWith("#item-")) {
      const el = document.getElementById(h.slice(1));
      if (el) { el.scrollIntoView({ block: "center" }); openItem(el.dataset.id); }
    } else if (h === "#mand" && Cart.count()) openDrawer();
  });
})();
