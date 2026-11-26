/* BATATA — checkout: formulier, validatie, overzicht, (demo) bestelling plaatsen */
(function () {
  const D = window.BATATA;
  const Cart = window.Cart;
  const { money, esc, unitPrice, optionLabel } = Cart;
  const $ = (s, el = document) => el.querySelector(s);
  const form = $("#checkout-form");

  // Lege mand -> terug naar menu
  if (!Cart.state.lines.length) {
    $("#checkout-view").innerHTML = `<div class="confirm">
      <h1 class="d h2">Je winkelmand is leeg</h1>
      <p class="muted" style="margin:18px 0 32px">Kies eerst een paar lekkere gerechten.</p>
      <a class="btn btn-gold" href="menu.html">Naar het menu</a></div>`;
    return;
  }

  $("#demo-banner").hidden = D.ordering.enabled;
  if (!D.ordering.pickup) $("#c-pickup").hidden = true;
  if (!D.ordering.delivery) $("#c-delivery").hidden = true;

  // Klantgegevens van een vorige bestelling onthouden (alleen lokaal)
  const PREF = "batata_customer_v1";
  try {
    const c = JSON.parse(localStorage.getItem(PREF)) || {};
    ["name", "phone", "email", "street", "nr", "postcode", "city"].forEach((k) => { if (c[k]) form.elements[k].value = c[k]; });
  } catch (e) {}

  form.elements.mode.value = Cart.state.mode;
  form.addEventListener("change", (e) => {
    if (e.target.name === "mode") Cart.setMode(e.target.value);
  });

  // ---------- Tijdsloten ----------
  function slots() {
    const del = Cart.state.mode === "delivery";
    const lead = del ? D.ordering.deliveryMinutes : D.ordering.prepMinutes;
    const now = new Date();
    const start = new Date(now.getTime() + lead * 60000);
    start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);
    const hours = D.restaurant.hours;
    let close = null;
    if (hours) {
      const today = hours[now.getDay()];
      if (!today) return [];
      const [ch, cm] = today[1].split(":").map(Number);
      close = new Date(now); close.setHours(ch, cm, 0, 0);
      const [oh, om] = today[0].split(":").map(Number);
      const open = new Date(now); open.setHours(oh, om, 0, 0);
      if (start < open) start.setTime(open.getTime() + lead * 60000);
    }
    const out = [];
    for (let t = new Date(start), i = 0; i < 16; i++, t = new Date(t.getTime() + 15 * 60000)) {
      if (close && t > close) break;
      out.push(t);
    }
    return out;
  }
  const hhmm = (d) => d.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

  function renderTimes() {
    const del = Cart.state.mode === "delivery";
    $("#time-label").textContent = del ? "Levertijd" : "Afhaaltijd";
    const s = slots();
    const prev = form.elements.time.value;
    form.elements.time.innerHTML = s.length
      ? `<option value="asap">Zo snel mogelijk (± ${del ? D.ordering.deliveryMinutes : D.ordering.prepMinutes} min)</option>` +
        s.map((t) => `<option value="${t.toISOString()}">${hhmm(t)}</option>`).join("")
      : `<option value="">Vandaag gesloten</option>`;
    if ([...form.elements.time.options].some((o) => o.value === prev)) form.elements.time.value = prev;
  }

  // ---------- Overzicht ----------
  function renderSummary() {
    const s = Cart.state;
    const del = s.mode === "delivery";
    $("#address-panel").hidden = !del;
    // stapnummers herschikken als adresblok verborgen is
    document.querySelectorAll("[data-step]").forEach((el, i) => (el.textContent = i + (del ? 3 : 2)));
    $("#pay-cash-sub").textContent = del ? "Bij levering" : "Bij afhalen";
    $("#pay-card-sub").textContent = del ? "Kaartlezer bij levering" : "Kaart bij afhalen";
    const fee = D.ordering.deliveryFee;
    $("#delivery-sub").textContent = fee == null ? "Aan huis geleverd" : fee === 0 ? "Gratis levering" : `Bezorgkosten ${money(fee)}`;

    $("#sum-lines").innerHTML = s.lines.map((l) => {
      const p = Cart.products[l.id]; const o = optionLabel(l);
      return `<div class="line"><span class="q">${l.qty}×</span><span class="line-name">${esc(p.name)}</span><span class="price">${money(unitPrice(l) * l.qty)}</span>${o ? `<div class="line-opts">${esc(o)}</div>` : ""}</div>`;
    }).join("");

    const short = Cart.shortOfMinimum();
    const closed = !slots().length;
    $("#sum-foot").innerHTML = `
      <div class="sum-row"><span>Subtotaal</span><span>${money(Cart.subtotal())}</span></div>
      ${del ? `<div class="sum-row"><span>Bezorgkosten</span><span>${Cart.deliveryFee() == null ? "n.t.b." : Cart.deliveryFee() === 0 ? "Gratis" : money(Cart.deliveryFee())}</span></div>` : ""}
      <div class="sum-row total"><span>Totaal</span><span>${money(Cart.total())}</span></div>
      ${short > 0 ? `<p class="min-note">Nog ${money(short)} tot het minimum voor levering. <a href="menu.html" style="text-decoration:underline">Voeg iets toe</a></p>` : ""}
      ${closed ? `<p class="min-note">We zijn vandaag gesloten.</p>` : ""}
      <button type="submit" form="checkout-form" class="btn btn-gold btn-block" id="place" ${short > 0 || closed ? "disabled" : ""}>Bestelling plaatsen</button>
      <p class="muted" style="font-size:12px;margin:12px 0 0;text-align:center">Door te bestellen ga je akkoord met de verwerking van je gegevens voor deze bestelling.</p>`;
  }

  let placed = false;
  Cart.subscribe(() => {
    if (placed) return;
    if (!Cart.state.lines.length) { location.href = "menu.html"; return; }
    form.elements.mode.value = Cart.state.mode;
    renderTimes(); renderSummary();
  });

  // ---------- Validatie ----------
  const rules = {
    name: (v) => v.trim().length >= 2,
    phone: (v) => v.replace(/[^\d+]/g, "").replace(/^\+32/, "0").length >= 9,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    street: (v) => v.trim().length >= 2,
    nr: (v) => v.trim().length >= 1,
    postcode: (v) => /^[1-9]\d{3}$/.test(v.trim()),
    city: (v) => v.trim().length >= 2,
  };
  const addressFields = ["street", "nr", "postcode", "city"];

  function validate() {
    const del = Cart.state.mode === "delivery";
    let first = null;
    Object.entries(rules).forEach(([k, fn]) => {
      const el = form.elements[k];
      const skip = !del && addressFields.includes(k);
      const ok = skip || fn(el.value);
      el.closest(".f").classList.toggle("invalid", !ok);
      el.setAttribute("aria-invalid", String(!ok));
      if (!ok && !first) first = el;
    });
    if (first) first.focus();
    return !first;
  }
  form.addEventListener("input", (e) => {
    const f = e.target.closest(".f.invalid");
    if (f && rules[e.target.name] && rules[e.target.name](e.target.value)) f.classList.remove("invalid");
  });

  // ---------- Bestelling plaatsen ----------
  // Koppelpunt voor de toekomstige backend (bv. POST /api/orders).
  async function submitOrder(order) {
    if (D.ordering.enabled && D.ordering.endpoint) {
      const r = await fetch(D.ordering.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
      if (!r.ok) throw new Error("Bestelling kon niet verzonden worden");
      return r.json();
    }
    // Demo: lokaal bewaren
    const all = JSON.parse(localStorage.getItem("batata_orders_demo") || "[]");
    all.push(order); localStorage.setItem("batata_orders_demo", JSON.stringify(all.slice(-20)));
    return { id: order.id };
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const btn = $("#place"); btn.disabled = true; btn.textContent = "Bezig…";
    const v = (k) => form.elements[k].value.trim();
    const del = Cart.state.mode === "delivery";
    const order = {
      id: "BT-" + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: new Date().toISOString(),
      mode: Cart.state.mode,
      time: v("time"),
      customer: { name: v("name"), phone: v("phone"), email: v("email") },
      address: del ? { street: v("street"), nr: v("nr"), postcode: v("postcode"), city: v("city") } : null,
      payment: form.elements.pay.value,
      remark: v("remark"),
      lines: Cart.state.lines.map((l) => ({ id: l.id, name: Cart.products[l.id].name, qty: l.qty, options: l.options, note: l.note, unitPrice: unitPrice(l) })),
      subtotal: Cart.subtotal(),
      deliveryFee: del ? Cart.deliveryFee() : 0,
      total: Cart.total(),
    };
    try {
      const res = await submitOrder(order);
      localStorage.setItem(PREF, JSON.stringify({ ...order.customer, ...(order.address || {}) }));
      placed = true;
      showConfirm(order, res);
      Cart.clear();
    } catch (err) {
      alert(err.message || "Er ging iets mis. Probeer opnieuw.");
      btn.disabled = false; btn.textContent = "Bestelling plaatsen";
    }
  });

  function showConfirm(order) {
    const del = order.mode === "delivery";
    const when = order.time === "asap" ? "zo snel mogelijk" : "om " + hhmm(new Date(order.time));
    $("#checkout-view").hidden = true;
    const c = $("#confirm-view"); c.hidden = false;
    c.innerHTML = `
      <div class="check">✓</div>
      <h1 class="d h2">Bedankt, ${esc(order.customer.name.split(" ")[0])}!</h1>
      <p class="lead" style="margin:18px auto 0;color:var(--cream-2)">Je bestelling wordt ${del ? "geleverd" : "klaargemaakt om af te halen"} ${when}.</p>
      <div class="order-no">${esc(order.id)}</div>
      ${D.ordering.enabled ? "" : `<div class="demo-banner" style="text-align:left">Dit was een <strong>demo-bestelling</strong>. Er is niets doorgestuurd naar BATATA. Wil je nu echt bestellen? Gebruik <a href="${esc(D.restaurant.takeaway)}" style="color:var(--gold-2);text-decoration:underline">Takeaway</a> of <a href="${esc(D.restaurant.ubereats)}" style="color:var(--gold-2);text-decoration:underline">Uber Eats</a>.</div>`}
      <p class="muted">Totaal: <strong style="color:var(--text)">${money(order.total)}</strong> · ${order.payment === "cash" ? "Cash" : "Bancontact"} ${del ? "bij levering" : "bij afhalen"}</p>
      <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:28px">
        <a class="btn btn-gold" href="index.html">Naar home</a>
        <a class="btn btn-ghost" href="menu.html">Nieuwe bestelling</a>
      </div>`;
    window.scrollTo(0, 0);
  }
})();
