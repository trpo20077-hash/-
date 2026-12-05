"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MAX_QTY, priced, sanitizeCart, type CartLine } from "@/lib/order";
import { productBySlug } from "@/lib/catalog";

const KEY = "techfone-cart-v1";

type Ctx = {
  lines: CartLine[];
  ready: boolean;
  count: number;
  total: number;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let raw: unknown = [];
    try { raw = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { raw = []; }
    setLines(sanitizeCart(raw));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage blocked */ }
  }, [lines, ready]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const add = useCallback((slug: string, qty = 1) => {
    const p = productBySlug(slug);
    if (!p || p.price === null) return;
    setLines((prev) => {
      const cur = prev.find((l) => l.slug === slug)?.qty ?? 0;
      const next = Math.min(cur + qty, MAX_QTY);
      return cur ? prev.map((l) => (l.slug === slug ? { ...l, qty: next } : l)) : [...prev, { slug, qty: next }];
    });
    notify(`أُضيف ${p.model} إلى السلة`);
  }, [notify]);

  const setQty = useCallback((slug: string, qty: number) => {
    setLines((prev) => qty <= 0
      ? prev.filter((l) => l.slug !== slug)
      : prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(Math.floor(qty), MAX_QTY) } : l)));
  }, []);
  const remove = useCallback((slug: string) => setLines((prev) => prev.filter((l) => l.slug !== slug)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const { count, total } = priced(lines);
    return { lines, ready, count, total, add, setQty, remove, clear };
  }, [lines, ready, add, setQty, remove, clear]);

  return (
    <CartCtx.Provider value={value}>
      {children}
      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toast && <><span>{toast}</span><a href="/cart">عرض السلة</a></>}
      </div>
    </CartCtx.Provider>
  );
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
