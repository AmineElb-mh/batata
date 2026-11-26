import type { Category, OptionGroup } from "./types";

/*
 * Menukaart — overgenomen van Takeaway (november 2026).
 * Productfoto's: zet ze in /public/menu/ en vul `image` in, bv. image: "/menu/falafel-wrap.jpg".
 */

// TODO bevestigen: Takeaway toont "vanaf" bij friet, wat wijst op keuzes met meerprijs.
// Aangenomen: saus erbij, aan de prijzen van de losse sauzen.
const sauceAddOn: OptionGroup = {
  id: "saus",
  name: "Saus erbij",
  type: "multi",
  max: 3,
  choices: [
    { id: "mayonnaise", name: "Mayonnaise", price: 1.75 },
    { id: "ketchup", name: "Ketchup", price: 1.75 },
    { id: "andalouse", name: "Andalouse", price: 1.75 },
    { id: "mammout", name: "Mammout", price: 1.75 },
    { id: "samourai", name: "Samourai", price: 1.75 },
    { id: "pink-mayonnaise", name: "Pink mayonnaise", price: 1.75 },
    { id: "hot-shot", name: "Hot shot", price: 1.75 },
    { id: "toum", name: "Toum", price: 2.7 },
    { id: "stoofvleessaus", name: "Stoofvleessaus", price: 4.5 },
  ],
};

export const menu: Category[] = [
  {
    id: "wraps",
    name: "Wraps",
    intro: "Gerold in vers Libanees brood.",
    products: [
      { id: "falafel-wrap", name: "Falafel wrap", price: 9.9, popular: true, veggie: true,
        description: "Falafel, roze augurk, tahinsaus, tomaat en peterselie." },
      { id: "batata-special", name: "Batata special", price: 9.9, popular: true,
        description: "Toum, friet, fried bread, ketchup." },
      { id: "shawarma-chicken", name: "Shawarma chicken", price: 10.9, available: false,
        description: "Chicken shawarma, augurk, sla, friet, toum (huisgemaakte looksaus)." },
      { id: "shawarma-beef", name: "Shawarma beef", price: 11.9, available: false,
        description: "Beef shawarma, peterselie, tomaat, tahinsaus, augurk." },
    ],
  },
  {
    id: "salades",
    name: "Salades",
    intro: "Libanese klassiekers, fris en vol smaak.",
    products: [
      { id: "fattoush", name: "Fattoush", price: 11.9, veggie: true,
        description: "Tomaat, munt, komkommer, rucola, rode ajuin, gefrituurd brood gekruid met za'atar en sumak, granaatappelsiroop." },
      { id: "taboule", name: "Taboulé", price: 10.9, popular: true, veggie: true,
        description: "Peterselie, tomaat, rode ajuin, bulgur, olijfolie en citroensap." },
    ],
  },
  {
    id: "friet",
    name: "Friet",
    intro: "Belgische frieten, vers gebakken.",
    products: [
      { id: "friet-medium", name: "Friet medium", price: 4.9, fromPrice: true, veggie: true, options: [sauceAddOn] },
      { id: "friet-large", name: "Friet large", price: 6.9, fromPrice: true, veggie: true, options: [sauceAddOn] },
    ],
  },
  {
    id: "snacks",
    name: "Snacks",
    products: [
      { id: "chicken-tenders", name: "Chicken tenders", note: "4 stuks", price: 8.9, popular: true },
      { id: "chicken-nuggets", name: "Chicken nuggets", note: "6 stuks", price: 6.9 },
      { id: "falafel-5", name: "Falafel", note: "5 stuks", price: 8.5, veggie: true },
      { id: "kebbeh", name: "Kebbeh", note: "2 stuks", price: 5.9, popular: true },
      { id: "stoofvlees-snack", name: "Stoofvlees", price: 7.6, popular: true },
      { id: "bitterballen", name: "Bitterballen", note: "5 stuks", price: 5.9, popular: true },
      { id: "frikandel", name: "Frikandel", price: 3.9, popular: true },
      { id: "frikandel-speciale", name: "Frikandel speciale", price: 4.9, popular: true },
      { id: "kaassouffle", name: "Kaassoufflé", price: 4.9, popular: true, veggie: true },
      { id: "rundvleeskroket", name: "Rundvleeskroket", price: 4.9, popular: true },
      { id: "mexicano", name: "Mexicano", price: 5.9, popular: true },
    ],
  },
  {
    id: "sides",
    name: "Sides",
    intro: "Om te delen, of niet.",
    products: [
      { id: "hummus", name: "Hummus", price: 7.9, veggie: true },
      { id: "baba-ghanoush", name: "Baba ghanoush", price: 8.5, veggie: true },
      { id: "fried-bread", name: "Fried bread", price: 4.0, veggie: true },
      { id: "lebanese-bread", name: "Lebanese bread", note: "5 stuks", price: 2.9, veggie: true },
    ],
  },
  {
    id: "sauzen",
    name: "Sauzen",
    products: [
      { id: "toum", name: "Toum", description: "Huisgemaakte looksaus.", price: 2.7, veggie: true },
      { id: "guacamole", name: "Guacamole", price: 2.7, veggie: true },
      { id: "mayonnaise", name: "Mayonnaise", price: 1.75 },
      { id: "ketchup", name: "Ketchup", price: 1.75 },
      { id: "andalouse", name: "Andalouse", price: 1.75 },
      { id: "mammout", name: "Mammout", price: 1.75 },
      { id: "samourai", name: "Samourai", price: 1.75 },
      { id: "pink-mayonnaise", name: "Pink mayonnaise", price: 1.75 },
      { id: "hot-shot", name: "Hot shot", price: 1.75 },
      { id: "stoofvleessaus", name: "Stoofvleessaus", price: 4.5 },
      { id: "stoofvlees-saus", name: "Stoofvlees", price: 7.5 },
    ],
  },
  {
    id: "frisdranken",
    name: "Frisdranken",
    products: [
      { id: "coca-cola", name: "Coca-Cola", price: 3.5 },
      { id: "coca-cola-zero", name: "Coca-Cola Zero", price: 3.5 },
      { id: "fanta", name: "Fanta", price: 3.5 },
      { id: "sprite", name: "Sprite", price: 3.5 },
      { id: "iced-tea", name: "Iced tea", price: 3.5 },
      { id: "red-bull", name: "Red Bull", price: 4.0 },
      { id: "barbican", name: "Barbican", note: "Granaatappel", price: 4.9 },
      { id: "ayran", name: "Ayran", price: 3.8 },
      { id: "capri-sun", name: "Capri-Sun", price: 3.3 },
      { id: "ananas-top-juice", name: "Ananas Top Juice", price: 3.3 },
      { id: "spa-plat", name: "Spa plat", note: "33 cl", price: 3.3 },
      { id: "spa-bruis", name: "Spa bruis", note: "33 cl", price: 3.3 },
    ],
  },
  {
    id: "warme-dranken",
    name: "Warme dranken",
    intro: "Momenteel niet beschikbaar.",
    products: [
      "Espresso", "Americano", "Cappuccino", "Latte macchiato", "Hot chocolate",
      "Hot chocolate met slagroom", "Black tea", "Fresh mint tea", "Ginger tea", "Rooibos tea", "Chamomile tea",
    ].map((name) => ({
      id: name.toLowerCase().replace(/\s+/g, "-"),
      name,
      price: null,
      available: false,
    })),
  },
];

/*
 * Productfoto's (van Batata's Takeaway-pagina) in /public/menu/<id>.jpg.
 * Nieuwe foto? Zet het bestand in /public/menu/ en voeg het id hier toe.
 */
const PHOTOS: Record<string, string> = {
  "stoofvlees-snack": "stoofvlees",
  "stoofvlees-saus": "stoofvlees",
};
const WITH_PHOTO = [
  "falafel-wrap", "batata-special", "shawarma-chicken", "shawarma-beef", "fattoush", "taboule",
  "friet-medium", "friet-large", "chicken-tenders", "chicken-nuggets", "falafel-5", "bitterballen",
  "frikandel", "frikandel-speciale", "kaassouffle", "rundvleeskroket", "mexicano",
  "hummus", "baba-ghanoush", "fried-bread", "lebanese-bread",
  "toum", "mayonnaise", "ketchup", "andalouse", "mammout", "samourai", "pink-mayonnaise", "stoofvleessaus",
  "coca-cola", "coca-cola-zero", "fanta", "sprite", "iced-tea", "red-bull", "barbican", "ayran",
  "capri-sun", "ananas-top-juice", "spa-plat", "spa-bruis",
];
for (const id of WITH_PHOTO) PHOTOS[id] = id;
for (const c of menu) for (const p of c.products) if (!p.image && PHOTOS[p.id]) p.image = `/menu/${PHOTOS[p.id]}.jpg`;

/** Uitgelicht bovenaan het menu en op de homepage */
export const featuredIds = ["falafel-wrap", "batata-special", "fattoush", "taboule", "chicken-tenders", "bitterballen"];

export const allProducts = menu.flatMap((c) => c.products.map((p) => ({ ...p, categoryId: c.id })));
export const productById = Object.fromEntries(allProducts.map((p) => [p.id, p]));

export const isOrderable = (p: { price: number | null; available?: boolean }) =>
  p.price != null && p.available !== false;
