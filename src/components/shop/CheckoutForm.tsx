"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GOVERNORATES, checkoutSchema, newOrderId, type CheckoutInput, type StoredOrder } from "@/lib/order";
import { iqd } from "@/lib/format";
import { useCart } from "../CartProvider";
import { CartLines } from "./CartLines";

type Field = keyof CheckoutInput;
const ORDERS_KEY = "techfone-orders-v1";

export function CheckoutForm() {
  const { ready, count, total, lines, clear } = useCart();
  const router = useRouter();
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [busy, setBusy] = useState(false);

  if (!ready) return <div style={{ minHeight: "40vh" }} />;
  if (count === 0) {
    return (
      <div className="empty" style={{ paddingBottom: 140 }}>
        <p>ما في منتجات بالسلة حتى تكمل الطلب.</p>
        <Link className="btn btn-ink" href="/c/all" style={{ marginTop: 20 }}>تصفّح المنتجات</Link>
      </div>
    );
  }

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = checkoutSchema.safeParse(data);
    if (!parsed.success) {
      const errs: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as Field;
        if (!errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      const first = Object.keys(errs)[0];
      if (first) document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setBusy(true);
    const order: StoredOrder = { id: newOrderId(), createdAt: new Date().toISOString(), customer: parsed.data, lines };
    try {
      const prev = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
      const list = Array.isArray(prev) ? prev.slice(-4) : [];
      localStorage.setItem(ORDERS_KEY, JSON.stringify([...list, order]));
    } catch { /* storage blocked: confirmation page will still show the id */ }
    clear();
    router.push(`/order?id=${encodeURIComponent(order.id)}`);
  };

  const field = (name: Field) => ({
    id: `f-${name}`, name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `e-${name}` : undefined,
    onChange: () => errors[name] && setErrors((x) => ({ ...x, [name]: undefined })),
  });
  const err = (name: Field) => errors[name] && <span className="err" id={`e-${name}`}>{errors[name]}</span>;

  return (
    <div className="cart-page">
      <form className="form" noValidate onSubmit={submit} aria-label="بيانات التوصيل">
        <div className="form-row">
          <div className="field">
            <label htmlFor="f-name">الاسم الكامل</label>
            <input {...field("name")} autoComplete="name" maxLength={60} required />
            {err("name")}
          </div>
          <div className="field">
            <label htmlFor="f-phone">رقم الهاتف <small>(يبدأ بـ 07)</small></label>
            <input {...field("phone")} className="phone-input" type="tel" inputMode="numeric" autoComplete="tel" placeholder="07XX XXX XXXX" maxLength={14} required />
            {err("phone")}
          </div>
        </div>
        <div className="form-row">
          <div className="field">
            <label htmlFor="f-governorate">المحافظة</label>
            <select {...field("governorate")} defaultValue="" required>
              <option value="" disabled>اختر المحافظة</option>
              {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
            {err("governorate")}
          </div>
          <div className="field">
            <label htmlFor="f-area">المنطقة أو الحي</label>
            <input {...field("area")} autoComplete="address-level3" maxLength={60} required />
            {err("area")}
          </div>
        </div>
        <div className="field">
          <label htmlFor="f-landmark">أقرب نقطة دالة</label>
          <input {...field("landmark")} placeholder="مثلاً: قرب جامع الرحمن، مقابل صيدلية الشفاء" maxLength={100} required />
          {err("landmark")}
        </div>
        <div className="field">
          <label htmlFor="f-notes">ملاحظات <small>(اختياري)</small></label>
          <textarea {...field("notes")} maxLength={300} placeholder="وقت مناسب للاتصال، لون مفضل…" />
          {err("notes")}
        </div>
        <button className="btn btn-orange" type="submit" disabled={busy}>{busy ? "نسجّل طلبك…" : `أكّد الطلب، ${iqd(total)}`}</button>
        <p className="muted" style={{ fontSize: 13 }}>بالضغط على التأكيد نعطيك رقم طلب، وترسله لنا على واتساب حتى نجهزه.</p>
      </form>
      <aside className="summary" aria-label="طلبك">
        <CartLines editable={false} />
        <div className="summary-row total"><span>المجموع</span><span className="price">{iqd(total)}</span></div>
        <p className="muted" style={{ fontSize: 13 }}>أجور التوصيل تُبلغ عند الاتصال حسب المحافظة.</p>
      </aside>
    </div>
  );
}
