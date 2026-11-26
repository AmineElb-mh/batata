const eur = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" });

export const money = (n: number | null | undefined) => (n == null ? "–" : eur.format(n));

export const time = (d: Date) => d.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
