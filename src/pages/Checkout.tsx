import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { optionSummary, unitPrice, useCart, type Mode } from "../cart/CartContext";
import { productById } from "../data/menu";
import { ordering, restaurant } from "../data/restaurant";
import { money, time } from "../lib/format";
import { motion } from "motion/react";
import { ease } from "../lib/motion";

type Fields = { name: string; phone: string; email: string; street: string; nr: string; postcode: string; city: string; time: string; remark: string; pay: "cash" | "bancontact" };
type FieldKey = keyof Omit<Fields, "time" | "remark" | "pay">;

const CUSTOMER_KEY = "batata_customer_v1";
const ADDRESS: FieldKey[] = ["street", "nr", "postcode", "city"];

const rules: Record<FieldKey, (v: string) => boolean> = {
  name: (v) => v.trim().length >= 2,
  phone: (v) => v.replace(/[^\d+]/g, "").replace(/^\+32/, "0").length >= 9,
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  street: (v) => v.trim().length >= 2,
  nr: (v) => v.trim().length >= 1,
  postcode: (v) => /^[1-9]\d{3}$/.test(v.trim()),
  city: (v) => v.trim().length >= 2,
};
const messages: Record<FieldKey, string> = {
  name: "Vul je naam in.", phone: "Vul een geldig telefoonnummer in.", email: "Vul een geldig e-mailadres in.",
  street: "Vul je straat in.", nr: "Vul je huisnummer in.", postcode: "Geldige Belgische postcode (4 cijfers).", city: "Vul je gemeente in.",
};

/** Tijdsloten per 15 min, vanaf nu + bereidingstijd (max. 4 uur vooruit). */
function slots(mode: Mode) {
  const lead = mode === "delivery" ? ordering.deliveryMinutes : ordering.prepMinutes;
  const now = new Date();
  const start = new Date(now.getTime() + lead * 60000);
  start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15, 0, 0);
  // Niet vóór openingstijd
  const [oh, om] = restaurant.opensAt.split(":").map(Number);
  const open = new Date(now); open.setHours(oh, om, 0, 0);
  if (start < open) start.setTime(open.getTime() + lead * 60000);
  return Array.from({ length: 16 }, (_, i) => new Date(start.getTime() + i * 15 * 60000)).filter((d) => d.getDate() === now.getDate());
}

type Order = { id: string; createdAt: string; mode: Mode; time: string; total: number; payment: string; customer: { name: string } };

async function submitOrder(order: Order & Record<string, unknown>) {
  if (ordering.enabled && ordering.endpoint) {
    const r = await fetch(ordering.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(order) });
    if (!r.ok) throw new Error("Je bestelling kon niet verzonden worden. Probeer opnieuw of bel ons.");
    return;
  }
  // Demo-modus: lokaal bewaren
  const all = JSON.parse(localStorage.getItem("batata_orders_demo") ?? "[]");
  localStorage.setItem("batata_orders_demo", JSON.stringify([...all, order].slice(-20)));
}

export default function Checkout() {
  const cart = useCart();
  const [placed, setPlaced] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [invalid, setInvalid] = useState<Set<FieldKey>>(new Set());
  const [f, setF] = useState<Fields>(() => {
    let saved: Partial<Fields> = {};
    try { saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY) ?? "{}"); } catch { /* leeg */ }
    return { name: "", phone: "", email: "", street: "", nr: "", postcode: "", city: "", ...saved, time: "asap", remark: "", pay: "cash" };
  });

  const del = cart.mode === "delivery";
  const timeOptions = useMemo(() => slots(cart.mode), [cart.mode]);
  const lead = del ? ordering.deliveryMinutes : ordering.prepMinutes;

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    setF((s) => ({ ...s, [k]: v }));
    if (invalid.has(k as FieldKey) && rules[k as FieldKey]?.(v)) setInvalid((s) => { const n = new Set(s); n.delete(k as FieldKey); return n; });
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const bad = (Object.keys(rules) as FieldKey[]).filter((k) => !(ADDRESS.includes(k) && !del) && !rules[k](f[k]));
    setInvalid(new Set(bad));
    if (bad.length) { document.getElementById(`f-${bad[0]}`)?.focus(); return; }

    setBusy(true);
    const order = {
      id: "BT-" + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: new Date().toISOString(),
      mode: cart.mode,
      time: f.time,
      customer: { name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() },
      address: del ? { street: f.street.trim(), nr: f.nr.trim(), postcode: f.postcode.trim(), city: f.city.trim() } : null,
      payment: f.pay,
      remark: f.remark.trim(),
      lines: cart.lines.map((l) => ({ productId: l.productId, name: productById[l.productId].name, qty: l.qty, options: l.options, note: l.note, unitPrice: unitPrice(l.productId, l.options) })),
      subtotal: cart.subtotal,
      deliveryFee: cart.deliveryFee,
      total: cart.total,
    };
    try {
      await submitOrder(order);
      const { name, phone, email, street, nr, postcode, city } = f;
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify({ name, phone, email, street, nr, postcode, city }));
      setPlaced(order);
      cart.clear();
      window.scrollTo(0, 0);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (placed) {
    const when = placed.time === "asap" ? "zo snel mogelijk" : `om ${time(new Date(placed.time))}`;
    return (
      <motion.div className="wrap confirm" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
        <motion.div className="tick" initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.15 }}>✓</motion.div>
        <h1 className="display" style={{ fontSize: "clamp(52px, 7vw, 96px)" }}>Bedankt, <em>{placed.customer.name.split(" ")[0]}</em></h1>
        <p className="lead" style={{ margin: "20px auto 0" }}>Je bestelling wordt {placed.mode === "delivery" ? "geleverd" : "klaargemaakt om af te halen"} {when}.</p>
        <div className="order-no">{placed.id}</div>
        {!ordering.enabled && (
          <p className="demo-note" style={{ textAlign: "left" }}>
            Dit was een <strong>demo-bestelling</strong>: er is niets naar BATATA verstuurd. Echt bestellen kan voorlopig via{" "}
            <a href={restaurant.links.takeaway} target="_blank" rel="noopener">Takeaway</a> of <a href={restaurant.links.ubereats} target="_blank" rel="noopener">Uber Eats</a>.
          </p>
        )}
        <p className="muted">Totaal {money(placed.total)} · {placed.payment === "cash" ? "cash" : "Bancontact"} {placed.mode === "delivery" ? "bij levering" : "bij afhalen"}</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginTop: 32 }}>
          <Link to="/" className="btn btn-ink">Naar home</Link>
          <Link to="/menu" className="btn btn-line">Nieuwe bestelling</Link>
        </div>
      </motion.div>
    );
  }

  if (cart.lines.length === 0) {
    return (
      <div className="wrap confirm">
        <h1 className="display" style={{ fontSize: "clamp(52px, 7vw, 96px)" }}>Nog <em>leeg</em></h1>
        <p className="lead" style={{ margin: "20px auto 36px" }}>Je hebt nog niets gekozen. Kijk eens wat er op de kaart staat.</p>
        <Link to="/menu" className="btn btn-ink">Naar het menu</Link>
      </div>
    );
  }

  const field = (k: FieldKey, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={`f${invalid.has(k) ? " invalid" : ""}`}>
      <label htmlFor={`f-${k}`}>{label}</label>
      <input id={`f-${k}`} className="input" value={f[k]} onChange={set(k)} aria-invalid={invalid.has(k)} aria-describedby={`e-${k}`} {...props} />
      <div className="err" id={`e-${k}`}>{messages[k]}</div>
    </div>
  );

  let step = 1;
  const short = cart.shortOfMinimum;

  return (
    <>
      <div className="wrap co-head">
        <span className="eyebrow">Bestelling</span>
        <h1 className="display" style={{ fontSize: "clamp(56px, 8vw, 112px)" }}>Afrekenen</h1>
      </div>

      <div className="wrap checkout">
        <form id="checkout" onSubmit={onSubmit} noValidate>
          {!ordering.enabled && (
            <div className="demo-note"><strong>Demo-modus:</strong> online bestellen is nog niet gekoppeld. Je bestelling wordt nog niet naar BATATA verstuurd.</div>
          )}

          <section className="panel">
            <h2><span className="step">{step++}</span>Afhalen of levering</h2>
            <div className="choices">
              {ordering.pickup && (
                <label className="choice"><input type="radio" name="mode" checked={!del} onChange={() => cart.setMode("pickup")} /><span className="dot" />
                  <span><strong>Afhalen</strong><small>{restaurant.street} · ± {ordering.prepMinutes} min</small></span></label>
              )}
              {ordering.delivery && (
                <label className="choice"><input type="radio" name="mode" checked={del} onChange={() => cart.setMode("delivery")} /><span className="dot" />
                  <span><strong>Levering</strong><small>{ordering.deliveryFee === 0 ? "Gratis" : money(ordering.deliveryFee)} · ± {ordering.deliveryMinutes} min</small></span></label>
              )}
            </div>
          </section>

          {del && (
            <section className="panel">
              <h2><span className="step">{step++}</span>Bezorgadres</h2>
              <div className="g3">
                {field("street", "Straat", { autoComplete: "address-line1" })}
                {field("nr", "Nr. / bus", { autoComplete: "address-line2" })}
                {field("postcode", "Postcode", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 4 })}
              </div>
              {field("city", "Gemeente", { autoComplete: "address-level2" })}
            </section>
          )}

          <section className="panel">
            <h2><span className="step">{step++}</span>Je gegevens</h2>
            <div className="g2">
              {field("name", "Naam", { autoComplete: "name" })}
              {field("phone", "Telefoon", { type: "tel", autoComplete: "tel", placeholder: "04xx xx xx xx" })}
            </div>
            {field("email", "E-mail", { type: "email", autoComplete: "email" })}
          </section>

          <section className="panel">
            <h2><span className="step">{step++}</span>Wanneer?</h2>
            <div className="f">
              <label htmlFor="f-time">{del ? "Levertijd" : "Afhaaltijd"}</label>
              <select id="f-time" className="select" value={f.time} onChange={set("time")}>
                <option value="asap">Zo snel mogelijk (± {lead} min)</option>
                {timeOptions.map((d) => <option key={d.toISOString()} value={d.toISOString()}>{time(d)}</option>)}
              </select>
            </div>
            <div className="f">
              <label htmlFor="f-remark">Opmerking <span className="muted" style={{ fontWeight: 400 }}>(optioneel)</span></label>
              <textarea id="f-remark" className="textarea" maxLength={300} value={f.remark} onChange={set("remark")} placeholder="Bv. bel aan bij de achterdeur, allergieën…" />
            </div>
          </section>

          <section className="panel">
            <h2><span className="step">{step++}</span>Betaling</h2>
            <div className="choices">
              <label className="choice"><input type="radio" name="pay" checked={f.pay === "cash"} onChange={() => setF((s) => ({ ...s, pay: "cash" }))} /><span className="dot" />
                <span><strong>Cash</strong><small>{del ? "Bij levering" : "Bij afhalen"}</small></span></label>
              <label className="choice"><input type="radio" name="pay" checked={f.pay === "bancontact"} onChange={() => setF((s) => ({ ...s, pay: "bancontact" }))} /><span className="dot" />
                <span><strong>Bancontact</strong><small>{del ? "Kaartlezer bij levering" : "Kaart bij afhalen"}</small></span></label>
              <label className="choice"><input type="radio" name="pay" disabled /><span className="dot" />
                <span><strong>Online betalen</strong><small>Binnenkort</small></span></label>
            </div>
          </section>
        </form>

        <aside className="summary-col">
          <div className="basket summary">
            <div className="basket-head"><h2>Overzicht</h2><Link to="/menu" className="text-btn">Wijzigen</Link></div>
            <div className="basket-body">
              {cart.lines.map((l) => {
                const o = optionSummary(l);
                return (
                  <div className="b-line" key={l.key}>
                    <span className="q">{l.qty}×</span>
                    <span className="b-name">{productById[l.productId].name}</span>
                    <span className="b-price">{money(unitPrice(l.productId, l.options) * l.qty)}</span>
                    {o && <span className="b-opts">{o}</span>}
                  </div>
                );
              })}
            </div>
            <div className="basket-foot">
              <div className="sum"><span>Subtotaal</span><span>{money(cart.subtotal)}</span></div>
              {del && <div className="sum"><span>Bezorging</span><span>{cart.deliveryFee === 0 ? "Gratis" : money(cart.deliveryFee)}</span></div>}
              <div className="sum total"><span>Totaal</span><span>{money(cart.total)}</span></div>
              {short > 0 && <p className="warn">Nog {money(short)} tot het minimum voor levering. <Link to="/menu" style={{ textDecoration: "underline" }}>Voeg iets toe</Link></p>}
              <button type="submit" form="checkout" className="btn btn-ink btn-block" disabled={busy || short > 0}>
                {busy ? "Bezig…" : `Bestelling plaatsen · ${money(cart.total)}`}
              </button>
              <p className="muted" style={{ fontSize: 12, textAlign: "center", margin: "12px 0 0" }}>Je gegevens worden enkel gebruikt voor deze bestelling.</p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
