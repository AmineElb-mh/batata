/** Algemene info over de zaak + instellingen voor het bestelsysteem. */
export const restaurant = {
  name: "BATATA",
  tagline: "Lebanese streetfood & Belgische frieten",
  street: "Kardinaal Mercierlei 94",
  postcode: "2600",
  city: "Antwerpen",
  district: "Berchem",
  vat: "BE1001898449",
  phone: null as string | null, // TODO: telefoonnummer
  email: null as string | null, // TODO: e-mailadres
  /** Gezien op Takeaway: "Open 17:30". Volledige uren nog te bevestigen. */
  opensAt: "17:30",
  /** 0 = zondag … 6 = zaterdag. null = nog niet bevestigd. */
  hours: null as Record<number, [string, string] | null> | null,
  links: {
    instagram: "https://www.instagram.com/batata.antwerp/",
    tiktok: "https://www.tiktok.com/@batata.antwerp",
    takeaway: "https://www.takeaway.com/be/menu/batata-antwerpen",
    ubereats: "https://www.ubereats.com/store/batata/ojcgvmKBS0-9eylBy9v7rg",
    maps: "https://www.google.com/maps/dir/?api=1&destination=Kardinaal+Mercierlei+94+2600+Antwerpen",
    mapsEmbed: "https://www.google.com/maps?q=Kardinaal+Mercierlei+94,+2600+Antwerpen&output=embed",
  },
};

export const ordering = {
  /** false = demo: bestellingen worden niet verzonden */
  enabled: false,
  /** POST-endpoint voor bestellingen zodra er een backend is */
  endpoint: null as string | null,
  pickup: true,
  delivery: true,
  /** Takeaway toont "Gratis" bezorging */
  deliveryFee: 0,
  minOrderDelivery: null as number | null, // TODO
  prepMinutes: 20,
  deliveryMinutes: 40,
};
