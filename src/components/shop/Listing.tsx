"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "../ProductCard";

type Sort = "featured" | "price-asc" | "price-desc" | "name";
const MAX_PRICE = 1_000_000;

const toNumber = (v: string) => {
  const n = Number(v.replace(/[^\d]/g, "").slice(0, 7));
  return Number.isFinite(n) ? Math.min(n, MAX_PRICE) : 0;
};

export function Listing({ products, showCategories, categories }: { products: Product[]; showCategories: boolean; categories: { id: string; name: string }[] }) {
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand))].sort(), [products]);
  const [brand, setBrand] = useState<string | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  const shown = useMemo(() => {
    const lo = min ? toNumber(min) : 0;
    const hi = max ? toNumber(max) : Infinity;
    const list = products.filter((p) =>
      (!brand || p.brand === brand) && (!cat || p.category === cat) &&
      (p.price === null ? !min && !max : p.price >= lo && p.price <= hi));
    const price = (p: Product) => p.price ?? Infinity;
    if (sort === "price-asc") list.sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sort === "name") list.sort((a, b) => a.model.localeCompare(b.model));
    return list;
  }, [products, brand, cat, min, max, sort]);

  const reset = () => { setBrand(null); setCat(null); setMin(""); setMax(""); };

  return (
    <div className="listing">
      <aside className="filters" aria-label="تصفية المنتجات">
        {showCategories && (
          <fieldset>
            <legend>الفئة</legend>
            <div className="chips">
              <button type="button" className="chip" aria-pressed={!cat} onClick={() => setCat(null)}>الكل</button>
              {categories.map((c) => <button key={c.id} type="button" className="chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</button>)}
            </div>
          </fieldset>
        )}
        <fieldset>
          <legend>الماركة</legend>
          <div className="chips">
            <button type="button" className="chip" aria-pressed={!brand} onClick={() => setBrand(null)}>الكل</button>
            {brands.map((b) => <button key={b} type="button" className="chip lat" aria-pressed={brand === b} onClick={() => setBrand(b)}>{b}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>السعر بالدينار</legend>
          <div className="range">
            <label className="visually-hidden" htmlFor="pmin">من</label>
            <input id="pmin" inputMode="numeric" placeholder="من" value={min} maxLength={9} onChange={(e) => setMin(e.target.value.replace(/[^\d]/g, ""))} />
            <label className="visually-hidden" htmlFor="pmax">إلى</label>
            <input id="pmax" inputMode="numeric" placeholder="إلى" value={max} maxLength={9} onChange={(e) => setMax(e.target.value.replace(/[^\d]/g, ""))} />
          </div>
        </fieldset>
      </aside>
      <div>
        <div className="list-top">
          <span className="num">{shown.length} منتج</span>
          <label>
            <span className="visually-hidden">ترتيب</span>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="featured">الترتيب المقترح</option>
              <option value="price-asc">السعر: من الأقل</option>
              <option value="price-desc">السعر: من الأعلى</option>
              <option value="name">الاسم</option>
            </select>
          </label>
        </div>
        {shown.length ? (
          <div className="grid-products">{shown.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        ) : (
          <div className="empty">
            <p>ما في منتج يطابق هذا الفلتر. وسّع نطاق السعر أو اختر ماركة ثانية.</p>
            <button type="button" className="btn btn-line" onClick={reset} style={{ marginTop: 16 }}>امسح الفلاتر</button>
          </div>
        )}
      </div>
    </div>
  );
}
