import { Link } from "react-router-dom";
import { restaurant } from "../data/restaurant";

export default function Footer() {
  const r = restaurant;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <Link to="/" className="logo" aria-label="BATATA — home">
              <img src="/img/logo-gold.png" alt="BATATA" width={150} height={38} />
            </Link>
            <p>Libanese streetfood en Belgische frieten, vers bereid in Berchem.</p>
          </div>
          <div className="f-col">
            <span className="k">Ontdek</span>
            <Link to="/menu">Menu &amp; bestellen</Link>
            <Link to="/#verhaal">Ons verhaal</Link>
            <Link to="/#bezoek">Bezoek</Link>
          </div>
          <div className="f-col">
            <span className="k">Adres</span>
            <span>{r.street}</span>
            <span>{r.postcode} {r.city}</span>
            <a href={r.links.maps} target="_blank" rel="noopener">Route →</a>
          </div>
          <div className="f-col">
            <span className="k">Volg ons</span>
            <a href={r.links.instagram} target="_blank" rel="noopener">Instagram</a>
            <a href={r.links.tiktok} target="_blank" rel="noopener">TikTok</a>
          </div>
        </div>
        <div className="footer-word" aria-hidden="true">Batata</div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} BATATA Antwerpen · BTW {r.vat}</span>
          <span>Prijzen onder voorbehoud · Allergenen? Vraag het ons.</span>
        </div>
      </div>
    </footer>
  );
}
