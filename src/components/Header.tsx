import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ease } from "../lib/motion";
import { useCart } from "../cart/CartContext";

const BagIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5.5 8h13l-1.1 12H6.6L5.5 8z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);

const MOBILE_LINKS: [string, string][] = [["/", "Home"], ["/menu", "Menu"], ["/#verhaal", "Ons verhaal"], ["/#bezoek", "Bezoek"]];

export default function Header() {
  const { pathname } = useLocation();
  const { count } = useCart();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobiel menu sluiten bij navigatie
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    document.body.classList.toggle("lock", open);
  }, [open]);

  const overHero = isHome && !scrolled && !open;
  const logo = overHero ? "/img/logo-cream.png" : "/img/logo-ink.png";

  return (
    <>
      <header className={`header${overHero ? " over-hero" : ""}`}>
        <div className="wrap header-inner">
          <Link to="/" className="logo" aria-label="BATATA — home">
            <img src={logo} alt="BATATA" width={130} height={33} />
          </Link>

          <nav className="nav" aria-label="Hoofdnavigatie">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/menu">Menu</NavLink>
            <Link to="/#verhaal">Ons verhaal</Link>
            <Link to="/#bezoek">Bezoek</Link>
          </nav>

          <div className="header-actions">
            <Link to="/menu#mand" className="icon-btn" aria-label={`Winkelmand, ${count} items`}>
              <BagIcon />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key="badge"
                    className="count"
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.3, opacity: 0, transition: { duration: 0.15 } }}
                    transition={{ type: "spring", stiffness: 600, damping: 18 }}
                  >
                    {/* key={count}: bij elke toevoeging veert het getal even op */}
                    <motion.span key={count} initial={{ scale: 1.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 15 }} style={{ display: "inline-block" }}>
                      {count}
                    </motion.span>
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
            {/* Altijd zichtbaar, ook op de menupagina */}
            <Link to="/menu" className="btn btn-sm btn-order">
              Bestel<span className="lbl-long">&nbsp;nu</span>
            </Link>
            <button className="icon-btn burger" aria-label={open ? "Menu sluiten" : "Menu openen"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              <span />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-menu"
            aria-label="Mobiele navigatie"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            {MOBILE_LINKS.map(([to, label], i) => (
              <motion.div key={to} initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease, delay: 0.05 + i * 0.06 }}>
                <Link className="m-link" to={to}>{label} <small>0{i + 1}</small></Link>
              </motion.div>
            ))}
            <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease, delay: 0.32 }}>
              <Link className="btn btn-ink btn-block" to="/menu">Bestel nu</Link>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
