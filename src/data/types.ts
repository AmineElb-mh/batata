export type OptionChoice = { id: string; name: string; price: number };

export type OptionGroup = {
  id: string;
  name: string;
  /** single = radio (één keuze), multi = checkboxes */
  type: "single" | "multi";
  required?: boolean;
  max?: number;
  choices: OptionChoice[];
};

export type Product = {
  id: string;
  name: string;
  description?: string;
  /** korte extra info, bv. "5 stuks" of "33 cl" */
  note?: string;
  /** prijs in euro; null = geen prijs bekend */
  price: number | null;
  /** toont "vanaf" voor de prijs (bv. bij keuzes met meerprijs) */
  fromPrice?: boolean;
  /** pad in /public, bv. "/menu/falafel-wrap.jpg" */
  image?: string;
  available?: boolean;
  popular?: boolean;
  veggie?: boolean;
  options?: OptionGroup[];
};

export type Category = {
  id: string;
  name: string;
  intro?: string;
  products: Product[];
};
