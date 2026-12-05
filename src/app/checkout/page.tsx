import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";

export const metadata: Metadata = { title: "إتمام الطلب", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="wrap">
      <header style={{ paddingBlock: "clamp(40px, 6vw, 80px) 28px" }}>
        <h1 style={{ fontSize: "var(--t-h2)" }}>إتمام الطلب</h1>
        <p className="muted" style={{ marginTop: 10 }}>تدفع عند الاستلام. نتصل بيك قبل التوصيل حتى نأكد العنوان.</p>
      </header>
      <CheckoutForm />
    </div>
  );
}
