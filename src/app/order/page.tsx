import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderConfirmation } from "@/components/shop/OrderConfirmation";

export const metadata: Metadata = { title: "تم استلام طلبك", robots: { index: false } };

export default function OrderPage() {
  return <Suspense><OrderConfirmation /></Suspense>;
}
