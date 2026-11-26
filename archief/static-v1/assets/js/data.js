/* =========================================================================
   BATATA — centrale data (restaurant-info + menukaart)
   -------------------------------------------------------------------------
   Alles wat de website toont komt hieruit. Pas prijzen/producten HIER aan.

   Product-velden:
     id          unieke sleutel (geen spaties)
     name        productnaam
     desc        beschrijving / ingrediënten
     price       prijs in euro (getal) — null = "prijs volgt" (niet bestelbaar)
     img         optioneel pad naar foto
     tags        optioneel: ["populair", "veggie", "pikant", ...]
     verified    true = overgenomen van de Takeaway-kaart (2026)
                 false = placeholder, nog te bevestigen door BATATA
     options     optioneel: keuzegroepen, bv.
                 [{ id:"saus", name:"Kies je saus", type:"single", required:true,
                    choices:[{id:"toum", name:"Toum", price:0}, {id:"tahini", name:"Tahini", price:0}] },
                  { id:"extra", name:"Extra's", type:"multi", max:3,
                    choices:[{id:"kaas", name:"Kaas", price:1.0}] }]
   ========================================================================= */

window.BATATA = {
  restaurant: {
    name: "BATATA",
    tagline: "Lebanese streetfood · Belgische frieten",
    street: "Kardinaal Mercierlei 94",
    city: "2600 Antwerpen (Berchem)",
    phone: null,            // TODO: telefoonnummer invullen
    email: null,            // TODO: e-mailadres invullen
    instagram: "https://www.instagram.com/batata.antwerp/",
    tiktok: "https://www.tiktok.com/@batata.antwerp",
    takeaway: "https://www.takeaway.com/be/menu/batata-antwerpen",
    ubereats: "https://www.ubereats.com/store/batata/ojcgvmKBS0-9eylBy9v7rg",
    maps: "https://www.google.com/maps/dir/?api=1&destination=Kardinaal+Mercierlei+94+2600+Antwerpen",
    // Openingsuren: 0 = zondag ... 6 = zaterdag. null = nog niet bevestigd.
    // Voorbeeld: { 1: ["11:30","22:00"], 2: null (gesloten) ... }
    hours: null,            // TODO: openingsuren invullen
  },

  // Instellingen voor het (toekomstige) eigen bestelsysteem
  ordering: {
    enabled: false,         // false = demo-modus: bestelling wordt niet verzonden
    endpoint: null,         // TODO backend: bv. "/api/orders" (POST, JSON)
    pickup: true,
    delivery: true,
    deliveryFee: null,      // TODO: bezorgkosten in euro, bv. 2.5
    minOrderDelivery: null, // TODO: minimum bestelbedrag levering, bv. 15
    prepMinutes: 20,        // geschatte bereidingstijd afhalen
    deliveryMinutes: 40,    // geschatte levertijd
  },

  categories: [
    {
      id: "wraps",
      name: "Wraps",
      intro: "Vers gerold, met huisgemaakte toum en onze eigen kruidenmix.",
      items: [
        {
          id: "shawarma-chicken",
          name: "Shawarma chicken",
          desc: "Chicken shawarma, augurk, sla, friet, toum (huisgemaakte looksaus).",
          price: 10.9,
          img: "assets/img/wrap-tafel.jpg",
          tags: ["populair"],
          verified: true,
        },
        {
          id: "shawarma-beef",
          name: "Shawarma beef",
          desc: "Beef shawarma, peterselie, tomaat, tahinisaus, augurk.",
          price: 11.9,
          img: "assets/img/klant-wrap.jpg",
          tags: ["populair"],
          verified: true,
        },
        {
          id: "falafel-wrap",
          name: "Falafel wrap",
          desc: "Huisgemaakte falafel, roze augurk, tahinisaus, tomaat, peterselie.",
          price: 9.9,
          img: "assets/img/falafel.jpg",
          tags: ["veggie"],
          verified: true,
        },
        {
          id: "batata-special",
          name: "Batata special",
          desc: "Toum, friet, gebakken brood, ketchup.",
          price: 9.9,
          tags: ["huisspecialiteit"],
          verified: true,
        },
      ],
    },
    {
      id: "frieten",
      name: "Frieten",
      intro: "Belgische frieten met schil, vers gebakken.",
      items: [
        { id: "friet", name: "Friet", desc: "Verse frieten met schil.", price: null, verified: false },
        {
          id: "loaded-fries",
          name: "Loaded fries",
          desc: "Frieten met topping en saus naar keuze.",
          price: null,
          verified: false,
        },
      ],
    },
    {
      id: "sides",
      name: "Sides & snacks",
      intro: "Libanese klassiekers om te delen.",
      items: [
        {
          id: "falafel-portie",
          name: "Falafel",
          desc: "Huisgemaakte falafel, krokant gebakken.",
          price: null,
          img: "assets/img/falafel.jpg",
          tags: ["veggie"],
          verified: false,
        },
      ],
    },
    {
      id: "sauzen",
      name: "Sauzen",
      intro: "",
      items: [
        { id: "toum", name: "Toum", desc: "Huisgemaakte Libanese looksaus.", price: null, verified: false },
        { id: "tahini", name: "Tahini", desc: "Sesamsaus.", price: null, verified: false },
      ],
    },
    {
      id: "dranken",
      name: "Dranken",
      intro: "",
      items: [
        { id: "capri-sun", name: "Capri-Sun", desc: "", price: null, verified: false },
      ],
    },
  ],
};
