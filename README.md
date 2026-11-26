# BATATA Antwerpen — website (React + Vite)

## Starten

```bash
npm install      # eenmalig
npm run dev      # ontwikkelserver op http://localhost:5173
npm run build    # productieversie in /dist
npm run preview  # productieversie lokaal bekijken
```

## Structuur

```
src/
  data/menu.ts         Volledige menukaart (van Takeaway)  ← prijzen/producten hier aanpassen
  data/restaurant.ts   Adres, uren, links, bestelinstellingen (bezorgkosten, minimum, demo-modus)
  cart/CartContext.tsx Winkelmand (bewaard in localStorage)
  pages/               Home, Menu, Checkout
  components/          Header, Footer, ProductModal, Basket, Thumb (foto/placeholder)
  styles/global.css    Volledig designsysteem (kleuren, typografie, layout)
public/
  img/                 Foto's + logo's (logo-ink = donker, logo-cream/gold = op donker)
  media/hero.mp4       ← zet hier de hero-video (zie hieronder)
  menu/                ← zet hier productfoto's
archief/               Vorige versies (statische HTML + originele design-export)
```

## Hero-video toevoegen
Zet de video als `public/media/hero.mp4` (H.264, zonder geluid, liefst ≤ 8 MB, 1920×1080 of verticaal → wordt bijgesneden).
Zonder video toont de hero automatisch de foto.

## Productfoto's (42 staan er al, van Takeaway; Kebbeh, Hot shot en Guacamole hebben er nog geen)
1. Zet de foto in `public/menu/`, bv. `public/menu/falafel-wrap.jpg` (vierkant of 4:5, ± 1200 px).
2. Zet het product-id in de lijst `WITH_PHOTO` in `src/data/menu.ts` (bestandsnaam = id, bv. `kebbeh.jpg`).

## Nog te bevestigen
- [ ] Volledige openingsuren (nu enkel "open vanaf 17:30") en telefoonnummer
- [ ] Minimum bestelbedrag voor levering
- [ ] Friet "vanaf"-prijs: aangenomen dat dit om sauzen erbij gaat
- [ ] Shawarma chicken/beef en warme dranken staan op Takeaway als "niet beschikbaar"

## Bestelsysteem live zetten
Nu in demo-modus (`ordering.enabled = false`). Volgende stappen:
1. Backend die `POST`-bestellingen ontvangt (zie `submitOrder` in `src/pages/Checkout.tsx`)
2. Melding naar de zaak (tablet/printer) + bevestigingsmail
3. Online betalen (Mollie/Stripe: Bancontact, Payconiq)
4. `ordering.endpoint` invullen en `ordering.enabled = true`
