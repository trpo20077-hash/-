"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ORDER_ID_RE, checkoutSchema, orderMessage, priced, sanitizeCart, whatsappLink, type StoredOrder } from "@/lib/order";
import { iqd } from "@/lib/format";
import { Icon } from "../Icon";
import { Giant } from "../Giant";

const ORDERS_KEY = "techfone-orders-v1";

/** Reads the order back from this browser and re-validates it before showing anything. */
function loadOrder(id: string): StoredOrder | null {
  try {
    const list = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    if (!Array.isArray(list)) return null;
    const raw = list.find((o) => o && typeof o === "object" && o.id === id);
    if (!raw) return null;
    const customer = checkoutSchema.safeParse(raw.customer);
    const lines = sanitizeCart(raw.lines);
    if (!customer.success || !lines.length) return null;
    return { id, createdAt: String(raw.createdAt).slice(0, 30), customer: customer.data, lines };
  } catch { return null; }
}

export function OrderConfirmation() {
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const valid = ORDER_ID_RE.test(id);
  const [order, setOrder] = useState<StoredOrder | null | undefined>(undefined);
  useEffect(() => { setOrder(valid ? loadOrder(id) : null); }, [id, valid]);

  return (
    <section className="confirm">
      <Giant word="THANK YOU" />
      <div className="wrap">
        <div className="confirm-inner">
          <span className="confirm-mark"><Icon name="check" size={30} /></span>
          <h1>{order === null ? "ما لقينا هذا الطلب" : "وصلنا طلبك"}</h1>
          {order === null ? (
            <>
              <p className="muted">يمكن فتحت الرابط من جهاز ثاني. راسلنا على واتساب باسمك ونكمل الطلب ويّاك.</p>
              <a className="btn btn-orange" href={whatsappLink("مرحبا، سويت طلب من الموقع")} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18} />تواصل عبر واتساب</a>
            </>
          ) : order && (
            <>
              <div>
                <p className="muted" style={{ fontSize: 14 }}>رقم الطلب</p>
                <p className="order-id" dir="ltr">{order.id}</p>
              </div>
              <p className="muted">آخر خطوة: أرسل الطلب على واتساب حتى نثبته ونتصل بيك على <span className="num" dir="ltr">{order.customer.phone}</span> قبل التوصيل إلى {order.customer.governorate}.</p>
              <div className="summary">
                {priced(order.lines).items.map((i) => (
                  <div className="summary-row" key={i.product.slug}><span>{i.product.name} <span className="mono num">× {i.qty}</span></span><span className="num">{iqd(i.total)}</span></div>
                ))}
                <div className="summary-row total"><span>المجموع عند الاستلام</span><span className="price">{iqd(priced(order.lines).total)}</span></div>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <a className="btn btn-orange" href={whatsappLink(orderMessage(order))} target="_blank" rel="noopener noreferrer"><Icon name="chat" size={18} />تواصل عبر واتساب</a>
                <Link className="btn btn-line" href="/">رجوع للمتجر</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
