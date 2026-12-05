"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Product } from "@/lib/catalog";
import { Giant } from "../Giant";
import { Icon } from "../Icon";
import { glyphFor } from "../ProductMedia";

/** Large product stage with the giant word behind it; click or tap to zoom where you point. */
export function Gallery({ product }: { product: Product }) {
  const [zoom, setZoom] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const point = (x: number, y: number) => {
    const r = box.current!.getBoundingClientRect();
    box.current!.style.setProperty("--zx", `${((x - r.left) / r.width) * 100}%`);
    box.current!.style.setProperty("--zy", `${((y - r.top) / r.height) * 100}%`);
  };
  return (
    <div className="gallery">
      <div ref={box} className={`gallery-main${zoom ? " zoom" : ""}`}
        onClick={(e) => { if (!product.image) return; point(e.clientX, e.clientY); setZoom((z) => !z); }}
        onPointerMove={(e) => zoom && point(e.clientX, e.clientY)}>
        <Giant word={product.word} />
        {product.image
          ? <Image src={product.image} alt={product.model} width={1200} height={1200} priority sizes="(min-width: 900px) 58vw, 100vw" />
          : <span className="glyph" role="img" aria-label="صورة المنتج قريباً"><Icon name={glyphFor(product)} size={200} /></span>}
        {product.imageIsReference && <span className="gallery-note">صورة توضيحية من نفس الفئة، الشكل الفعلي قد يختلف</span>}
        {!product.image && <span className="gallery-note">الصورة الحقيقية قريباً</span>}
        {product.image && (
          <button type="button" className="icon-btn gallery-zoom" aria-pressed={zoom} aria-label={zoom ? "تصغير الصورة" : "تكبير الصورة"}
            onClick={(e) => { e.stopPropagation(); setZoom((z) => !z); }}>
            <Icon name="zoom" size={20} />
          </button>
        )}
      </div>
    </div>
  );
}
