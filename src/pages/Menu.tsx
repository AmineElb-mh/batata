import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { featuredIds, isOrderable, menu, productById } from "../data/menu";
import { ordering, restaurant } from "../data/restaurant";
import type { Product } from "../data/types";
import { useCart } from "../cart/CartContext";
import { money } from "../lib/format";
import Thumb from "../components/Thumb";
import Basket from "../components/Basket";
import ProductModal from "../components/ProductModal";
import { AnimatePresence, motion } from "motion/react";
import { ease, spring } from "../lib/motion";

const isMobile = () => window.matchMedia("(max-width: 1140px)").matches;

function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  const show = useCallback((m: string) => {
    setMsg(m);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setMsg(null), 2200);
  }, []);
  return { msg, show };
}

function MenuItem({ p, qtyInCart, onOpen }: { p: Product; qtyInCart: number; onOpen: (p: Product) => void }) {
  const orderable = isOrderable(p);
  const open = () => orderable && onOpen(p);
  return (
    <motion.article
      whileTap={orderable ? { scale: 0.985 } : undefined}
      className={`item${p.image ? "" : " no-photo"}${orderable ? "" : " na"}`}
      id={`p-${p.id}`}
      onClick={open}
      onKeyDown={(e) => { if (orderable && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); } }}
      role={orderable ? "button" : undefined}
      tabIndex={orderable ? 0 : undefined}
      aria-label={orderable ? `${p.name}, ${money(p.price)}. Bekijk en voeg toe` : undefined}
    >
      <AnimatePresence>
        {qtyInCart > 0 && (
          <motion.span className="qty-tag" title={`${qtyInCart} in je bestelling`} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} exit={{ scaleY: 0 }} transition={spring} />
        )}
      </AnimatePresence>
      <div>
        <div className="item-title">
          <h3>{p.name}</h3>
          {p.note && <span className="note">{p.note}</span>}
        </div>
        {p.description && <p>{p.description}</p>}
        <div className="meta">
          {p.available === false ? (
            <span className="badge">Niet beschikbaar</span>
          ) : (
            <span>{p.fromPrice && <span className="from">vanaf </span>}{money(p.price)}</span>
          )}
          {p.popular && orderable && <span className="badge pop">Populair</span>}
          {p.veggie && orderable && <span className="badge veg">Veggie</span>}
          {qtyInCart > 0 && <span className="from">· {qtyInCart} in je bestelling</span>}
        </div>
      </div>
      {p.image && <Thumb name={p.name} image={p.image} size="sm" />}
      {orderable && <span className="plus" aria-hidden="true">+</span>}
    </motion.article>
  );
}

export default function Menu() {
  const cart = useCart();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("uitgelicht");
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState<Product | null>(null);
  const toast = useToast();
  const catsRef = useRef<HTMLDivElement>(null);
  const lockSpy = useRef(false);

  // Aantal per product in de mand
  const inCart = useMemo(() => {
    const m: Record<string, number> = {};
    for (const l of cart.lines) m[l.productId] = (m[l.productId] ?? 0) + l.qty;
    return m;
  }, [cart.lines]);

  // Zoeken
  const q = query.trim().toLowerCase();
  const filtered = useMemo(
    () => menu
      .map((c) => ({ ...c, products: c.products.filter((p) => !q || `${p.name} ${p.description ?? ""} ${p.note ?? ""}`.toLowerCase().includes(q)) }))
      .filter((c) => c.products.length > 0),
    [q]
  );

  // Deeplinks: ?product=id opent product, #mand opent mand (mobiel)
  useEffect(() => {
    const id = params.get("product");
    if (id && productById[id] && isOrderable(productById[id])) {
      setModal(productById[id]);
    }
  }, [params]);
  useEffect(() => {
    if (hash === "#mand" && isMobile() && cart.count > 0) setDrawer(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash]);

  // Scrollspy: actieve categorie volgen
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (lockSpy.current) return;
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id.replace("cat-", ""));
      },
      { rootMargin: "-170px 0px -60% 0px" }
    );
    document.querySelectorAll(".cat").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [filtered]);

  // Actieve tab in beeld scrollen
  useEffect(() => {
    const el = catsRef.current?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (el && catsRef.current) catsRef.current.scrollTo({ left: el.offsetLeft - 24, behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    document.body.classList.toggle("lock", drawer);
    if (drawer) {
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
  }, [drawer]);
  useEffect(() => { if (cart.count === 0) setDrawer(false); }, [cart.count]);

  const goCat = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setActive(id);
    lockSpy.current = true;
    document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => (lockSpy.current = false), 900);
  };

  const closeModal = useCallback(() => {
    setModal(null);
    if (params.has("product")) { params.delete("product"); setParams(params, { replace: true }); }
  }, [params, setParams]);

  const featured = featuredIds.map((id) => productById[id]).filter((p) => p && isOrderable(p));

  return (
    <>
      <section className="menu-top">
        <div className="wrap menu-top-grid">
          <div>
            <span className="eyebrow">Menu &amp; bestellen</span>
            <h1 className="display" style={{ fontSize: "clamp(64px, 9vw, 132px)", marginTop: 18 }}>De <em>kaart</em></h1>
            <div className="menu-facts">
              <span>{restaurant.street}, {restaurant.district}</span>
              <span>Open vanaf {restaurant.opensAt}</span>
              <span>{cart.mode === "delivery"
                ? `Levering ± ${ordering.deliveryMinutes} min · ${ordering.deliveryFee === 0 ? "gratis" : money(ordering.deliveryFee)}`
                : `Afhalen ± ${ordering.prepMinutes} min`}</span>
            </div>
          </div>
          <div className="segmented" role="group" aria-label="Afhalen of levering">
            {(["pickup", "delivery"] as const).filter((m) => ordering[m]).map((m) => (
              <button key={m} aria-pressed={cart.mode === m} onClick={() => cart.setMode(m)}>
                {cart.mode === m && <motion.span layoutId="mode-pill" className="pill" transition={spring} />}
                <span className="pill-label">{m === "pickup" ? "Afhalen" : "Levering"}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="cat-bar">
        <div className="wrap cat-bar-inner">
          <label className="search">
            <span className="sr-only">Zoek in het menu</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input type="search" placeholder="Zoek gerechten…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <nav className="cats" ref={catsRef} aria-label="Categorieën">
            {[...(q ? [] : [{ id: "uitgelicht", name: "Uitgelicht" }]), ...filtered].map((c) => (
              <a key={c.id} href={`#cat-${c.id}`} data-cat={c.id} className={active === c.id ? "active" : ""} onClick={goCat(c.id)}>
                {active === c.id && <motion.span layoutId="cat-pill" className="pill" transition={spring} />}
                <span className="pill-label">{c.name}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="wrap menu-layout">
        <div>
          {!q && (
            <section className="cat" id="cat-uitgelicht" style={{ paddingTop: 40 }}>
              <div className="cat-head"><h2 className="h3">Uitgelicht</h2><span className="muted">Populair bij vaste klanten</span></div>
              <div className="featured-row" style={{ marginTop: 18 }}>
                {featured.map((p) => (
                  <motion.button key={p.id} className="f-card" onClick={() => setModal(p)} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} transition={spring}>
                    <Thumb name={p.name} image={p.image} />
                    <div className="name">{p.name}</div>
                    <div className="price">{money(p.price)}</div>
                  </motion.button>
                ))}
              </div>
            </section>
          )}

          {filtered.map((c) => (
            <section key={c.id} className="cat" id={`cat-${c.id}`}>
              <div className="cat-head">
                <h2 className="h3">{c.name}</h2>
                <span className="muted">{c.intro ?? `${c.products.length} items`}</span>
              </div>
              <div className="items">
                {c.products.map((p) => <MenuItem key={p.id} p={p} qtyInCart={inCart[p.id] ?? 0} onOpen={setModal} />)}
              </div>
            </section>
          ))}

          {filtered.length === 0 && <div className="no-results">Niets gevonden voor “{query}”.</div>}
        </div>

        <aside id="mand" className={`basket-wrap${drawer ? " open" : ""}`} onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
          <Basket onClose={drawer ? () => setDrawer(false) : undefined} />
        </aside>
      </div>

      <AnimatePresence>
        {cart.count > 0 && !drawer && (
          <motion.button
            className="cart-bar"
            onClick={() => (isMobile() ? setDrawer(true) : navigate("/afrekenen"))}
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={spring}
            whileTap={{ scale: 0.97 }}
          >
            <motion.span key={cart.count} className="n" initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 16 }}>{cart.count}</motion.span>
            <span>Bekijk bestelling</span>
            <span>{money(cart.total)}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modal && <ProductModal key={modal.id} product={modal} onClose={closeModal} onAdded={toast.show} />}
      </AnimatePresence>
      <div className="toast-wrap" role="status" aria-live="polite">
        <AnimatePresence>
          {toast.msg && (
            <motion.div key={toast.msg} className="toast" initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98 }} transition={{ duration: 0.3, ease }}>
              {toast.msg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
