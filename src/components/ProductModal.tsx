import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { Product } from "../data/types";
import { unitPrice, useCart, type Selected } from "../cart/CartContext";
import { money } from "../lib/format";
import { motion } from "motion/react";
import { ease } from "../lib/motion";
import Thumb from "./Thumb";

type Props = { product: Product; onClose: () => void; onAdded: (msg: string) => void };

function initialSelection(p: Product): Selected {
  const s: Selected = {};
  for (const g of p.options ?? []) if (g.type === "single" && g.required) s[g.id] = [g.choices[0].id];
  return s;
}

export default function ProductModal({ product: p, onClose, onAdded }: Props) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [sel, setSel] = useState<Selected>(() => initialSelection(p));
  const [note, setNote] = useState("");
  const addRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.body.classList.add("lock");
    addRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);

  const price = useMemo(() => unitPrice(p.id, sel), [p.id, sel]);
  const missing = (p.options ?? []).find((g) => g.required && !(sel[g.id]?.length));

  function toggle(groupId: string, choiceId: string, multi: boolean) {
    setSel((s) => {
      if (!multi) return { ...s, [groupId]: [choiceId] };
      const cur = s[groupId] ?? [];
      const next = cur.includes(choiceId) ? cur.filter((c) => c !== choiceId) : [...cur, choiceId];
      return { ...s, [groupId]: next };
    });
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (missing) return;
    const clean = Object.fromEntries(Object.entries(sel).filter(([, v]) => v.length));
    add(p.id, qty, clean, note);
    onAdded(`${qty}× ${p.name} toegevoegd`);
    onClose();
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pm-title">
      <motion.div className="modal-bg" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} />
      <motion.form
        className="modal-panel"
        onSubmit={submit}
        initial={{ opacity: 0, y: 48, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 32, scale: 0.98, transition: { duration: 0.22, ease } }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Sluiten">×</button>
        <Thumb name={p.name} image={p.image} />
        <div className="modal-body">
          <h2 id="pm-title">{p.name}</h2>
          {p.description && <p className="desc">{p.description}</p>}
          <div className="price-l">{p.fromPrice && <span className="muted" style={{ fontWeight: 400 }}>vanaf </span>}{money(p.price)}{p.note && <span className="muted" style={{ fontWeight: 400 }}> · {p.note}</span>}</div>

          {(p.options ?? []).map((g) => {
            const multi = g.type === "multi";
            const chosen = sel[g.id] ?? [];
            const full = multi && g.max != null && chosen.length >= g.max;
            return (
              <fieldset className="opt-group" key={g.id}>
                <legend className="sr-only">{g.name}</legend>
                <div className="opt-head">
                  <strong>{g.name}</strong>
                  {g.required ? <small className="req">Verplicht</small> : <small>Optioneel{multi && g.max ? ` · max. ${g.max}` : ""}</small>}
                </div>
                {g.choices.map((c) => {
                  const checked = chosen.includes(c.id);
                  const disabled = !checked && full;
                  return (
                    <label key={c.id} className={`opt${disabled ? " disabled" : ""}`}>
                      <input
                        type={multi ? "checkbox" : "radio"}
                        name={`opt-${g.id}`}
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggle(g.id, c.id, multi)}
                      />
                      <span>{c.name}</span>
                      <span className="op">{c.price ? `+ ${money(c.price)}` : ""}</span>
                    </label>
                  );
                })}
              </fieldset>
            );
          })}

          <label className="field-l" htmlFor="pm-note">Opmerking voor de keuken <span className="muted" style={{ fontWeight: 400 }}>(optioneel)</span></label>
          <textarea id="pm-note" className="textarea" maxLength={140} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Bv. zonder augurk, extra pikant…" />
        </div>
        <div className="modal-foot">
          <div className="stepper lg">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Minder">−</button>
            <span aria-live="polite">{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="Meer">+</button>
          </div>
          <motion.button ref={addRef} type="submit" className="btn btn-ink" disabled={!!missing} whileTap={{ scale: 0.97 }}>
            <span>Toevoegen</span>
            {/* prijs telt zichtbaar mee bij aantal/opties */}
            <motion.span key={price * qty} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>{money(price * qty)}</motion.span>
          </motion.button>
        </div>
      </motion.form>
    </div>
  );
}
