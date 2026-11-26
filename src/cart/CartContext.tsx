import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { isOrderable, productById } from "../data/menu";
import { ordering } from "../data/restaurant";

export type Mode = "pickup" | "delivery";
/** optionGroupId -> gekozen choice-id's */
export type Selected = Record<string, string[]>;

export type CartLine = {
  key: string;
  productId: string;
  qty: number;
  options: Selected;
  note: string;
};

type State = { mode: Mode; lines: CartLine[] };

type Action =
  | { type: "add"; productId: string; qty: number; options: Selected; note: string }
  | { type: "setQty"; key: string; qty: number }
  | { type: "clear" }
  | { type: "mode"; mode: Mode }
  | { type: "replace"; state: State };

const STORAGE_KEY = "batata_cart_v2";

const lineKey = (productId: string, options: Selected, note: string) =>
  `${productId}|${JSON.stringify(Object.fromEntries(Object.entries(options).map(([k, v]) => [k, [...v].sort()])))}|${note}`;

function sanitize(s: unknown): State {
  const fallback: State = { mode: "pickup", lines: [] };
  if (!s || typeof s !== "object") return fallback;
  const st = s as Partial<State>;
  const lines = Array.isArray(st.lines)
    ? st.lines.filter((l) => l && productById[l.productId] && isOrderable(productById[l.productId]) && l.qty > 0)
    : [];
  return { mode: st.mode === "delivery" ? "delivery" : "pickup", lines };
}

function load(): State {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    return sanitize(null);
  }
}

function reducer(state: State, a: Action): State {
  switch (a.type) {
    case "add": {
      const note = a.note.trim();
      const key = lineKey(a.productId, a.options, note);
      const existing = state.lines.find((l) => l.key === key);
      const lines = existing
        ? state.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(99, l.qty + a.qty) } : l))
        : [...state.lines, { key, productId: a.productId, qty: a.qty, options: a.options, note }];
      return { ...state, lines };
    }
    case "setQty":
      return {
        ...state,
        lines: state.lines
          .map((l) => (l.key === a.key ? { ...l, qty: Math.min(99, Math.max(0, a.qty)) } : l))
          .filter((l) => l.qty > 0),
      };
    case "clear":
      return { ...state, lines: [] };
    case "mode":
      return { ...state, mode: a.mode };
    case "replace":
      return a.state;
  }
}

/** Prijs per stuk: basisprijs + meerprijs van gekozen opties */
export function unitPrice(productId: string, options: Selected) {
  const p = productById[productId];
  let total = p.price ?? 0;
  for (const g of p.options ?? []) {
    for (const cid of options[g.id] ?? []) total += g.choices.find((c) => c.id === cid)?.price ?? 0;
  }
  return total;
}

export function optionSummary(line: Pick<CartLine, "productId" | "options" | "note">) {
  const p = productById[line.productId];
  const parts: string[] = [];
  for (const g of p.options ?? []) {
    for (const cid of line.options[g.id] ?? []) {
      const c = g.choices.find((x) => x.id === cid);
      if (c) parts.push(c.name);
    }
  }
  if (line.note) parts.push(`“${line.note}”`);
  return parts.join(" · ");
}

type CartApi = State & {
  add: (productId: string, qty: number, options: Selected, note: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  setMode: (m: Mode) => void;
  count: number;
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  /** resterend bedrag tot minimum voor levering */
  shortOfMinimum: number;
};

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Synchroon houden tussen tabbladen
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) dispatch({ type: "replace", state: load() });
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback(
    (productId: string, qty: number, options: Selected, note: string) => {
      if (isOrderable(productById[productId])) dispatch({ type: "add", productId, qty, options, note });
    },
    []
  );
  const setQty = useCallback((key: string, qty: number) => dispatch({ type: "setQty", key, qty }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);
  const setMode = useCallback((mode: Mode) => dispatch({ type: "mode", mode }), []);

  const api = useMemo<CartApi>(() => {
    const count = state.lines.reduce((a, l) => a + l.qty, 0);
    const subtotal = state.lines.reduce((a, l) => a + unitPrice(l.productId, l.options) * l.qty, 0);
    const deliveryFee = state.mode === "delivery" ? ordering.deliveryFee : 0;
    const min = ordering.minOrderDelivery;
    const shortOfMinimum = state.mode === "delivery" && min != null ? Math.max(0, min - subtotal) : 0;
    return {
      ...state, add, setQty, clear, setMode, count, subtotal, deliveryFee,
      total: subtotal + (deliveryFee ?? 0), shortOfMinimum,
    };
  }, [state, add, setQty, clear, setMode]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart moet binnen <CartProvider> gebruikt worden");
  return ctx;
}
