"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { iqd } from "@/lib/format";
import { Icon } from "./Icon";
import { ProductMedia } from "./ProductMedia";
import { useCart } from "./CartProvider";

export function ProductCard({ product, index }: { product: Product; index?: number }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const href = `/p/${product.slug}`;
  return (
    <article className="card">
      <div className="card-media">
        <span className="giant" aria-hidden="true" style={{ "--n": Math.max(product.word.length, 4) } as React.CSSProperties}>{product.word}</span>
        {index !== undefined && <span className="card-tag mono">{String(index + 1).padStart(2, "0")}</span>}
        <ProductMedia product={product} sizes="(min-width: 900px) 25vw, 50vw" />
      </div>
      <div className="card-body">
        <span className="card-model mono">{product.model}</span>
        <h3 className="card-name"><Link href={href} className="card-link">{product.name}</Link></h3>
        <div className="card-row">
          {product.price !== null
            ? <span className="price">{iqd(product.price)}</span>
            : <span className="price-tba">السعر عند الطلب</span>}
          {product.price !== null ? (
            <button type="button" className={`card-add${added ? " added" : ""}`} aria-label={`أضف ${product.model} إلى السلة`}
              onClick={() => { add(product.slug); setAdded(true); setTimeout(() => setAdded(false), 1200); }}>
              <Icon name={added ? "check" : "plus"} size={18} />
            </button>
          ) : (
            <Link href={href} className="card-add" aria-label={`اسأل عن سعر ${product.model}`}><Icon name="chat" size={18} /></Link>
          )}
        </div>
      </div>
    </article>
  );
}
