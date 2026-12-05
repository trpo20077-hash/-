import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter, IBM_Plex_Mono } from "next/font/google";
import { connection } from "next/server";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Motion, Cursor } from "@/components/Motion";

const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-arabic", display: "swap" });
const latin = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-latin", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://techfone.iq";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "تك فون TechFone | إكسسوارات موبايل أصلية في العراق", template: "%s | TechFone تك فون" },
  description: "إيربودات هونر، شواحن سامسونج وأنكر الأصلية، باور بانك HOCO، مبردات موبايل وأقلام. توصيل لكل محافظات العراق والدفع عند الاستلام.",
  keywords: ["اكسسوارات موبايل", "شاحن سامسونج اصلي", "باور بانك", "ايربود هونر", "توصيل العراق", "TechFone", "تك فون"],
  openGraph: { type: "website", locale: "ar_IQ", siteName: "TechFone تك فون", images: ["/og.png"] },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#0A0A0A", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Rendered per request so the CSP nonce from proxy.ts reaches Next.js' own scripts.
  await connection();
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${latin.variable} ${mono.variable}`}>
      <body>
        <a className="skip" href="#main">انتقل إلى المحتوى</a>
        <CartProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
        <Motion />
        <Cursor />
      </body>
    </html>
  );
}
