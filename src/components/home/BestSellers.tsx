"use client";

import { useEffect, useRef } from "react";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "../ProductCard";
import { SectionHeadClient } from "./SectionHeadClient";

/** Horizontal strip: native scroll with snap, plus mouse dragging on desktop. */
export function BestSellers({ products, index, total }: { products: Product[]; index: number; total: number }) {
  const strip = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = strip.current!;
    let down = false, startX = 0, startScroll = 0, moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startScroll = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4 && !moved) { moved = true; el.classList.add("dragging"); }
      if (moved) el.scrollLeft = startScroll - dx;
    };
    const onUp = () => { down = false; requestAnimationFrame(() => el.classList.remove("dragging")); };
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 0 ? Math.abs(el.scrollLeft) / max : 0;
      const t = thumb.current!;
      t.style.width = `${Math.max(12, (el.clientWidth / el.scrollWidth) * 100)}%`;
      t.style.insetInlineStart = `${p * (100 - parseFloat(t.style.width))}%`;
    };
    onScroll();
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section className="sec" aria-labelledby="best">
      <div className="wrap">
        <SectionHeadClient index={index} total={total} id="best" title="الأكثر طلباً" aside="القطع اللي تطلع أكثر شي من صفحتنا على انستغرام. اسحب لتشوف الباقي." />
      </div>
      <div className="strip" ref={strip} data-lenis-prevent-horizontal>
        {products.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
      </div>
      <div className="wrap strip-bar" aria-hidden="true">
        <span className="strip-track"><span className="strip-thumb" ref={thumb} /></span>
        <span className="mono num">{String(products.length).padStart(2, "0")}</span>
      </div>
    </section>
  );
}
