import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";

export const metadata: Metadata = { title: "السلة", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="wrap">
      <header style={{ paddingBlock: "clamp(40px, 6vw, 80px) 28px" }}><h1 style={{ fontSize: "var(--t-h2)" }}>السلة</h1></header>
      <CartView />
    </div>
  );
}
