"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/catalog";
import { WHATSAPP_INTL } from "@/lib/catalog";
import { MAX_QTY } from "@/lib/order";
import { iqd } from "@/lib/format";
import { Icon } from "../Icon";
import { useCart } from "../CartProvider";

export function BuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [stuck, setStuck] = useState(false);
  const anchor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < 0));
    if (anchor.current) io.observe(anchor.current);
    return () => io.disconnect();
  }, []);

  if (product.price === null) {
    const ask = `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(`مرحبا، أريد أعرف سعر ${product.model}`)}`;
    return (
      <div ref={anchor} className="pdp-actions">
        <span className="price-tba">السعر يُضاف قريباً</span>
        <a className="btn btn-orange" href={ask} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18} />اسأل عن السعر</a>
      </div>
    );
  }

  const buyNow = () => { add(product.slug, qty); router.push("/checkout"); };
  return (
    <>
      <div className="pdp-price">{iqd(product.price)}</div>
      <div ref={anchor} className="pdp-actions">
        <div className="qty" role="group" aria-label="الكمية">
          <button type="button" aria-label="زيادة" onClick={() => setQty((q) => Math.min(q + 1, MAX_QTY))}><Icon name="plus" size={16} /></button>
          <output className="num" aria-live="polite">{qty}</output>
          <button type="button" aria-label="إنقاص" onClick={() => setQty((q) => Math.max(q - 1, 1))}><Icon name="minus" size={16} /></button>
        </div>
        <button type="button" className="btn btn-orange" onClick={buyNow}>اطلب الآن</button>
        <button type="button" className="btn btn-line" onClick={() => add(product.slug, qty)}>أضف للسلة</button>
      </div>
      <div className={`sticky-buy${stuck ? " show" : ""}`} aria-hidden={!stuck}>
        <div>
          <div className="mono" dir="ltr" style={{ color: "var(--muted)" }}>{product.model}</div>
          <span className="price">{iqd(product.price)}</span>
        </div>
        <button type="button" className="btn btn-orange" tabIndex={stuck ? 0 : -1} onClick={buyNow}>اطلب الآن</button>
      </div>
    </>
  );
}
