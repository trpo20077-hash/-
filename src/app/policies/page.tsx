import type { Metadata } from "next";

export const metadata: Metadata = { title: "سياسة التوصيل والاستبدال" };

export default function Policies() {
  const items = [
    ["التوصيل", "نوصل لكل محافظات العراق خلال 1 إلى 3 أيام عمل. أجور التوصيل تختلف حسب المحافظة ونبلغك بيها عند الاتصال لتأكيد الطلب."],
    ["الدفع", "الدفع نقداً عند الاستلام فقط. الموقع ما يطلب أي بيانات بطاقة مصرفية."],
    ["الأصالة", "كل المنتجات أصلية أو وكالة كما هو مكتوب بصفحة كل منتج."],
    ["الاستبدال", "إذا وصلتك القطعة بيها عيب مصنعي، راسلنا على واتساب خلال 3 أيام من الاستلام ونستبدلها."],
    ["بياناتك", "نستخدم اسمك ورقمك وعنوانك فقط لتوصيل طلبك، وما نشاركها ويا أي جهة."],
  ];
  return (
    <div className="wrap" style={{ paddingBlock: "clamp(48px, 8vw, 110px) 140px", maxWidth: 820 }}>
      <h1 style={{ fontSize: "var(--t-h2)", marginBottom: 40 }}>سياسة التوصيل والاستبدال</h1>
      <dl style={{ margin: 0, borderTop: "1px solid var(--line-l)" }}>
        {items.map(([t, d]) => (
          <div key={t} style={{ padding: "22px 0", borderBottom: "1px solid var(--line-l)" }}>
            <dt style={{ fontWeight: 600, marginBottom: 6 }}>{t}</dt>
            <dd style={{ margin: 0, color: "var(--ink-soft)" }}>{d}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
