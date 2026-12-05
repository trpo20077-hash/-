"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";
import { iqd } from "@/lib/format";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { useCart } from "./CartProvider";

const NAV = ["audio", "chargers", "powerbanks", "gaming", "care"] as const;

function norm(s: string) {
  return s.toLowerCase().replace(/[ً-ٟـ]/g, "").replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
}

export function Header() {
  const { count, ready } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { setOpen(false); setQ(""); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const results = useMemo(() => {
    const n = norm(q.slice(0, 60));
    if (!n) return [];
    return PRODUCTS.filter((p) => norm(`${p.name} ${p.model} ${p.brand}`).includes(n)).slice(0, 8);
  }, [q]);

  return (
    <>
      <header className="hdr">
        <div className="wrap">
          <Link href="/" aria-label="TechFone، الصفحة الرئيسية"><Logo /></Link>
          <nav className="hdr-nav" aria-label="الأقسام">
            {NAV.map((id) => {
              const c = CATEGORIES.find((x) => x.id === id)!;
              return <Link key={id} href={`/c/${id}`} aria-current={pathname === `/c/${id}` ? "page" : undefined}>{c.name}</Link>;
            })}
            <Link href="/c/all" aria-current={pathname === "/c/all" ? "page" : undefined}>كل المنتجات</Link>
          </nav>
          <div className="hdr-actions">
            <button className="icon-btn" type="button" aria-label="بحث" aria-expanded={open} aria-controls="search-sheet" onClick={() => setOpen((v) => !v)}>
              <Icon name={open ? "close" : "search"} />
            </button>
            <Link className="icon-btn" href="/cart" aria-label={`السلة، ${count} قطعة`}>
              <Icon name="bag" />
              <span className="cart-badge" data-empty={!ready || count === 0}>{count}</span>
            </Link>
          </div>
        </div>
      </header>
      {open && (
        <div className="search-sheet" id="search-sheet" role="dialog" aria-label="البحث في المنتجات">
          <div className="wrap">
            <label className="visually-hidden" htmlFor="q">ابحث عن منتج</label>
            <input id="q" ref={input} type="search" value={q} maxLength={60} autoComplete="off"
              placeholder="ابحث: باور بانك، HOCO، شاحن سامسونج" onChange={(e) => setQ(e.target.value)} />
            {q && (results.length ? (
              <div className="search-results">
                {results.map((p) => (
                  <Link key={p.slug} href={`/p/${p.slug}`}>
                    <span className="sr-name">{p.name} <span className="mono" dir="ltr">{p.model}</span></span>
                    <span className="num">{p.price !== null ? iqd(p.price) : "عند الطلب"}</span>
                  </Link>
                ))}
              </div>
            ) : <p className="search-empty">ما لقينا منتج بهذا الاسم. جرّب اسم الماركة مثل HOCO أو Anker.</p>)}
          </div>
        </div>
      )}
    </>
  );
}
