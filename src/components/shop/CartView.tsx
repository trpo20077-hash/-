"use client";

import Link from "next/link";
import { iqd } from "@/lib/format";
import { useCart } from "../CartProvider";
import { CartLines } from "./CartLines";

export function CartView() {
  const { ready, count, total } = useCart();
  if (!ready) return <div style={{ minHeight: "40vh" }} />;
  if (count === 0) {
    return (
      <div className="empty" style={{ paddingBottom: 140 }}>
        <p>سلتك فارغة. ابدأ من الأكثر طلباً أو تصفّح الفئات.</p>
        <Link className="btn btn-ink" href="/c/all" style={{ marginTop: 20 }}>تصفّح المنتجات</Link>
      </div>
    );
  }
  return (
    <div className="cart-page">
      <CartLines />
      <aside className="summary" aria-label="ملخص الطلب">
        <div className="summary-row"><span>عدد القطع</span><span className="num">{count}</span></div>
        <div className="summary-row"><span>التوصيل</span><span className="muted">يُحدد حسب المحافظة</span></div>
        <div className="summary-row total"><span>المجموع</span><span className="price">{iqd(total)}</span></div>
        <Link className="btn btn-orange" href="/checkout">إتمام الطلب</Link>
        <p className="muted" style={{ fontSize: 13 }}>الدفع عند الاستلام فقط. ما نطلب أي بيانات بطاقة.</p>
      </aside>
    </div>
  );
}
