import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "motion/react";
import { featuredIds, productById } from "../data/menu";
import { restaurant } from "../data/restaurant";
import { money } from "../lib/format";
import { ease, fadeUp, inViewOnce, stagger, staggerItem } from "../lib/motion";
import Thumb from "../components/Thumb";

const MotionLink = motion.create(Link);
const Arrow = () => <span className="arrow" aria-hidden="true">→</span>;

/** Zet op true zodra /public/media/hero.mp4 er staat. */
const HERO_VIDEO = false;
const HERO_IMAGE = "/img/hero.jpg";

/** Hero-inhoud verschijnt bij het laden, element na element. */
const heroIn = (delay: number) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, ease, delay },
});

function HeroMedia() {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const useVideo = HERO_VIDEO && !failed && !reduce;

  // Zachte parallax: beeld schuift trager mee bij scrollen
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, 140]);

  useEffect(() => {
    if (useVideo) ref.current?.play().catch(() => {});
  }, [useVideo]);

  return (
    <motion.div className="hero-media" style={{ y }}>
      {useVideo ? (
        <video ref={ref} autoPlay muted loop playsInline preload="metadata" poster={HERO_IMAGE} onError={() => setFailed(true)}>
          <source src="/media/hero.mp4" type="video/mp4" onError={() => setFailed(true)} />
        </video>
      ) : (
        <motion.img
          src={HERO_IMAGE}
          alt="Wraps, frieten, falafel en sides van BATATA"
          fetchPriority="high"
          initial={{ scale: 1.08, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease }}
        />
      )}
    </motion.div>
  );
}

export default function Home() {
  const featured = featuredIds.map((id) => productById[id]).filter(Boolean);
  const r = restaurant;

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <HeroMedia />
        <div className="wrap hero-content">
          <motion.span className="eyebrow" {...heroIn(0.15)}>Libanese streetfood — Berchem</motion.span>
          <motion.h1 className="display d-xl" {...heroIn(0.3)}>Zin in iets <em>lekkers?</em></motion.h1>
          <div className="hero-row">
            <motion.div {...heroIn(0.5)}>
              <p className="hero-sub">Shawarma, huisgemaakte falafel en toum, en Belgische frieten. Vers bereid, elke dag.</p>
              <div className="hero-actions">
                <Link to="/menu" className="btn btn-cream">Bestel nu <Arrow /></Link>
                <Link to="/menu" className="btn btn-line" style={{ color: "var(--cream)" }}>Bekijk het menu</Link>
              </div>
            </motion.div>
            <motion.div className="hero-meta" {...heroIn(0.65)}>
              <strong>Open vanaf {r.opensAt}</strong>
              <span>{r.street}, {r.city}</span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className="section">
        <div className="wrap intro">
          <motion.span className="eyebrow" {...fadeUp}><span className="num">01</span> Over Batata</motion.span>
          <div>
            <motion.p className="statement" {...fadeUp}>
              <em>Batata</em> is Arabisch voor aardappel. Bij ons ontmoet de Libanese keuken de Belgische friet: shawarma, falafel en
              huisgemaakte toum naast frieten zoals het hoort.
            </motion.p>
            <motion.div className="intro-facts" variants={stagger(0.12)} {...inViewOnce}>
              <motion.div className="fact" variants={staggerItem}><div className="k">Huis<em>gemaakt</em></div><p>Falafel en toum, elke dag vers bereid in onze keuken.</p></motion.div>
              <motion.div className="fact" variants={staggerItem}><div className="k">Eigen <em>kruiden</em></div><p>Shawarma op smaak gebracht met onze eigen kruidenmix.</p></motion.div>
              <motion.div className="fact" variants={staggerItem}><div className="k">Vers <em>gebakken</em></div><p>Belgische frieten, gebakken op het moment dat je bestelt.</p></motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAVORIETEN */}
      <section className="section bg-2">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <motion.span className="eyebrow" {...fadeUp}><span className="num">02</span> Favorieten</motion.span>
              <motion.h2 className="h2" {...fadeUp}>Wat iedereen <em>bestelt</em></motion.h2>
            </div>
            <motion.div {...fadeUp}><Link to="/menu" className="link">Volledig menu <Arrow /></Link></motion.div>
          </div>
          <motion.div className="dish-grid" variants={stagger(0.08)} {...inViewOnce}>
            {featured.map((p) => (
              <MotionLink key={p.id} to={`/menu?product=${p.id}`} className="dish" variants={staggerItem} whileTap={{ scale: 0.98 }}>
                <Thumb name={p.name} image={p.image} />
                <div className="dish-body">
                  <span className="dish-name">{p.name}</span>
                  <span className="dish-price">{money(p.price)}</span>
                </div>
                {(p.description || p.note) && <p>{p.description ?? p.note}</p>}
              </MotionLink>
            ))}
          </motion.div>
        </div>
      </section>

      {/* VERHAAL */}
      <section className="section" id="verhaal">
        <div className="wrap story">
          <motion.div className="story-media" {...fadeUp}>
            <div className="main"><img src="/img/zaak-interieur.jpg" alt="Gerechten van BATATA aan tafel in de zaak" loading="lazy" /></div>
            <motion.div
              className="float"
              initial={{ opacity: 0, y: 40, rotate: 3 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 1.1, ease, delay: 0.25 }}
            >
              <img src="/img/gevel-uithangbord.jpg" alt="Het uithangbord van BATATA" loading="lazy" />
            </motion.div>
          </motion.div>
          <motion.div className="story-text" variants={stagger(0.1)} {...inViewOnce}>
            <motion.span className="eyebrow" variants={staggerItem}><span className="num">03</span> Ons verhaal</motion.span>
            <motion.h2 className="h2" variants={staggerItem}>Met liefde bereid, met <em>smaak</em> geserveerd.</motion.h2>
            <motion.p className="lead" variants={staggerItem}>BATATA is een frituur en streetfoodzaak in Berchem die Belgische frietklassiekers combineert met Libanese en Midden-Oosterse gerechten.</motion.p>
            <motion.p className="lead" variants={staggerItem}>Kom langs aan de Kardinaal Mercierlei, of bestel online voor afhaling of levering.</motion.p>
            <motion.div variants={staggerItem} style={{ marginTop: 36 }}><Link to="/menu" className="btn btn-ink">Ontdek het menu <Arrow /></Link></motion.div>
          </motion.div>
        </div>
      </section>

      {/* BEELDSTROOK */}
      <section className="section tight" style={{ paddingTop: 0 }}>
        <motion.div className="wrap strip" variants={stagger(0.12)} {...inViewOnce}>
          <motion.figure variants={staggerItem}><img src="/img/wrap-tafel.jpg" alt="Shawarma wrap met frieten en falafel" loading="lazy" /></motion.figure>
          <motion.figure variants={staggerItem}><img src="/img/falafel.jpg" alt="Huisgemaakte falafel in BATATA-papier" loading="lazy" /></motion.figure>
          <motion.figure variants={staggerItem}><img src="/img/klant-wrap.jpg" alt="Een klant geniet van een BATATA-wrap" loading="lazy" style={{ objectPosition: "center 30%" }} /></motion.figure>
        </motion.div>
      </section>

      {/* BESTELLEN */}
      <section className="section on-dark order-cta">
        <motion.div className="wrap" variants={stagger(0.1)} {...inViewOnce}>
          <motion.span className="eyebrow" variants={staggerItem}>Afhalen of levering</motion.span>
          <motion.h2 className="h2" variants={staggerItem} style={{ marginTop: 22 }}>Honger? <em>Bestel</em> online.</motion.h2>
          <motion.p className="lead" variants={staggerItem}>Stel je bestelling samen en haal ze op in Berchem, of laat ze aan huis leveren.</motion.p>
          <motion.div className="actions" variants={staggerItem}>
            <Link to="/menu" className="btn btn-gold">Bestel bij BATATA <Arrow /></Link>
          </motion.div>
          <motion.p className="alt" variants={staggerItem}>
            Liever via een platform? <a href={r.links.takeaway} target="_blank" rel="noopener">Takeaway</a> of <a href={r.links.ubereats} target="_blank" rel="noopener">Uber Eats</a>
          </motion.p>
        </motion.div>
      </section>

      {/* BEZOEK */}
      <section className="section" id="bezoek">
        <div className="wrap visit">
          <motion.div variants={stagger(0.1)} {...inViewOnce}>
            <motion.span className="eyebrow" variants={staggerItem}><span className="num">04</span> Bezoek</motion.span>
            <motion.h2 className="h2" variants={staggerItem} style={{ marginTop: 18 }}>Spring eens <em>binnen.</em></motion.h2>
            <motion.div className="info" variants={staggerItem}>
              <div className="info-row"><span className="k">Adres</span><span className="v">{r.street}<br />{r.postcode} {r.city} ({r.district})</span></div>
              <div className="info-row"><span className="k">Open</span><span className="v">Vanaf {r.opensAt}<br /><span className="muted small">Volledige openingsuren volgen binnenkort</span></span></div>
              <div className="info-row"><span className="k">Contact</span><span className="v">{r.phone ? <a href={`tel:${r.phone.replace(/\s/g, "")}`}>{r.phone}</a> : <a href={r.links.instagram} target="_blank" rel="noopener">@batata.antwerp</a>}</span></div>
            </motion.div>
            <motion.div variants={staggerItem} style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a className="btn btn-ink" href={r.links.maps} target="_blank" rel="noopener">Routebeschrijving <Arrow /></a>
              <a className="btn btn-line" href={r.links.instagram} target="_blank" rel="noopener">Instagram</a>
            </motion.div>
          </motion.div>
          <motion.iframe className="map" {...fadeUp} title="Kaart: BATATA, Kardinaal Mercierlei 94, Antwerpen" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={r.links.mapsEmbed} />
        </div>
      </section>
    </>
  );
}
