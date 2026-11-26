# BATATA Antwerpen — website

Statische website (HTML/CSS/JS, geen build-stap). Open `index.html` in de browser.

```
index.html          Home (hero, favorieten, over ons, contact + kaart)
menu.html           Menu + bestelsysteem (categorieën, zoeken, product-popup, winkelmand)
checkout.html       Afrekenen (afhalen/levering, gegevens, tijdslot, betaling) — demo
assets/js/data.js   ALLE inhoud: restaurantinfo, instellingen, menukaart  ← hier aanpassen
assets/js/cart.js   Winkelmand (localStorage), gedeeld door alle pagina's
assets/js/menu.js   Logica menupagina
assets/js/checkout.js  Logica checkout (+ koppelpunt submitOrder() voor backend)
assets/css/style.css
assets/img/         Bewerkte foto's (opgeschaald + kleurcorrectie), logo (transparant), favicon
```

## Nog aan te vullen (data.js)
- [ ] Volledige menukaart + prijzen (enkel de 4 wraps zijn bevestigd via Takeaway)
- [ ] Keuzes/opties per product (sauzen, extra's) via `options`
- [ ] Openingsuren (`restaurant.hours`) en telefoonnummer
- [ ] Bezorgkosten en minimum bestelbedrag
- [ ] Bestelsysteem live zetten: backend bouwen, `ordering.endpoint` invullen, `ordering.enabled = true`

## Bestelsysteem: volgende stappen
1. Backend/API die bestellingen ontvangt (`POST` JSON, zie `order`-object in checkout.js)
2. Melding naar de zaak (tablet/printer/e-mail) + bevestigingsmail naar klant
3. Online betalen (bv. Mollie/Stripe: Bancontact, Payconiq)
4. Openingsuren & leveringszone (postcodes) afdwingen
