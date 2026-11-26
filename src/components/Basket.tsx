import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { optionSummary, unitPrice, useCart } from "../cart/CartContext";
import { productById } from "../data/menu";
import { money } from "../lib/format";
import { ease } from "../lib/motion";
import Potato from "./Potato";

export default function Basket({ onClose }: { onClose?: () => void }) {
  const cart = useCart();
  const { lines, mode, subtotal, deliveryFee, total, shortOfMinimum } = cart;

  return (
    <div className="basket" role="region" aria-label="Winkelmand">
      <div className="basket-head">
        <h2>Je bestelling</h2>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          {lines.length > 0 && (
            <button className="text-btn" onClick={() => confirm("Winkelmand leegmaken?") && cart.clear()}>Leegmaken</button>
          )}
          {onClose && <button className="drawer-close" onClick={onClose} aria-label="Sluiten">×</button>}
        </div>
      </div>

      <div className="basket-body">
        <AnimatePresence initial={false} mode="popLayout">
          {lines.length === 0 ? (
            <motion.div key="empty" className="basket-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div initial={{ rotate: -20, y: 6 }} animate={{ rotate: 0, y: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}>
                <Potato size={44} />
              </motion.div>
              <div className="serif">Nog leeg</div>
              Kies iets lekkers uit het menu om te beginnen.
            </motion.div>
          ) : (
            lines.map((l) => {
              const p = productById[l.productId];
              const opts = optionSummary(l);
              return (
                <motion.div
                  layout
                  className="b-line"
                  key={l.key}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 24, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.35, ease }}
                >
                  <span className="b-name">{p.name}</span>
                  <span className="b-price">{money(unitPrice(l.productId, l.options) * l.qty)}</span>
                  {opts && <span className="b-opts">{opts}</span>}
                  <div className="stepper" style={{ gridColumn: "1 / -1", justifySelf: "start" }}>
                    <button onClick={() => cart.setQty(l.key, l.qty - 1)} aria-label={`Eén ${p.name} minder`}>{l.qty === 1 ? "×" : "−"}</button>
                    <motion.span key={l.qty} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>
                      {l.qty}
                    </motion.span>
                    <button onClick={() => cart.setQty(l.key, l.qty + 1)} aria-label={`Eén ${p.name} meer`}>+</button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {lines.length > 0 && (
        <div className="basket-foot">
          <div className="sum"><span>Subtotaal</span><span>{money(subtotal)}</span></div>
          {mode === "delivery" && (
            <div className="sum"><span>Bezorging</span><span>{deliveryFee == null ? "n.t.b." : deliveryFee === 0 ? "Gratis" : money(deliveryFee)}</span></div>
          )}
          <div className="sum total">
            <span>Totaal</span>
            <motion.span key={total} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>{money(total)}</motion.span>
          </div>
          {shortOfMinimum > 0 && <p className="warn">Nog {money(shortOfMinimum)} tot het minimum voor levering.</p>}
          <Link to="/afrekenen" className="btn btn-ink btn-block" aria-disabled={shortOfMinimum > 0} onClick={onClose}>
            Afrekenen · {money(total)}
          </Link>
        </div>
      )}
    </div>
  );
}
