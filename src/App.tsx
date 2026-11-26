import { useEffect, useRef } from "react";
import { Outlet, Route, Routes, useLocation, Link } from "react-router-dom";
import { motion } from "motion/react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import Checkout from "./pages/Checkout";

/** Bij navigatie: naar boven, of naar #anker als dat in de URL staat. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    const behavior: ScrollBehavior = first.current ? "auto" : "smooth";
    first.current = false;
    if (hash && hash !== "#mand") {
      // even wachten tot de pagina gerenderd is
      const id = hash.slice(1);
      const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior }), 80);
      return () => window.clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

const TITLES: Record<string, string> = {
  "/": "BATATA Antwerpen — Libanese streetfood & Belgische frieten",
  "/menu": "Menu & bestellen — BATATA Antwerpen",
  "/afrekenen": "Afrekenen — BATATA Antwerpen",
};

function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { document.title = TITLES[pathname] ?? "BATATA Antwerpen"; }, [pathname]);
  return (
    <>
      <ScrollManager />
      <Header />
      {/* Enkel opacity (geen transform), zodat position: fixed binnen pagina's blijft werken */}
      <motion.main key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
        <Outlet />
      </motion.main>
      <Footer />
    </>
  );
}

function NotFound() {
  return (
    <div className="wrap confirm">
      <h1 className="display" style={{ fontSize: "clamp(64px, 9vw, 140px)" }}>4<em>0</em>4</h1>
      <p className="lead" style={{ margin: "20px auto 36px" }}>Deze pagina bestaat niet (meer).</p>
      <Link to="/" className="btn btn-ink">Naar home</Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="afrekenen" element={<Checkout />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
