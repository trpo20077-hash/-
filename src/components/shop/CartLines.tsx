"use client";

import Image from "next/image";
import Link from "next/link";
import { priced } from "@/lib/order";
import { iqd } from "@/lib/format";
import { Icon } from "../Icon";
import { glyphFor } from "../ProductMedia";
import { useCart } from "../CartProvider";

export function CartLines({ editable = true }: { editable?: boolean }) {
  const { lines, setQty, remove } = useCart();
  const { items } = priced(lines);
  return (
    <ul className="cart-lines">
      {items.map(({ product: p, qty, total }) => (
        <li className="cart-line" key={p.slug}>
          <Link href={`/p/${p.slug}`} className="cart-thumb" aria-label={p.model}>
            {p.image ? <Image src={p.image} alt="" width={176} height={176} /> : <Icon name={glyphFor(p)} size={40} />}
          </Link>
          <div>
            <span className="mono">{p.model}</span>
            <h3>{p.name}</h3>
            {editable && <button type="button" className="remove" onClick={() => remove(p.slug)}>إزالة</button>}
          </div>
          <div className="cart-line-side">
            <span className="price">{iqd(total)}</span>
            {editable ? (
              <div className="qty" role="group" aria-label={`كمية ${p.model}`}>
                <button type="button" aria-label="زيادة" onClick={() => setQty(p.slug, qty + 1)}><Icon name="plus" size={14} /></button>
                <output className="num">{qty}</output>
                <button type="button" aria-label="إنقاص" onClick={() => setQty(p.slug, qty - 1)}><Icon name="minus" size={14} /></button>
              </div>
            ) : <span className="mono num">× {qty}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}
