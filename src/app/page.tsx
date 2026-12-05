import { HeroFlosser } from "@/components/home/HeroFlosser";
import { NightFeature } from "@/components/home/NightFeature";
import { BestSellers } from "@/components/home/BestSellers";
import { Offer } from "@/components/home/Offer";
import { TrustBar, CategoryBento, Installments, bestSellers } from "@/components/home/Sections";
import { productBySlug } from "@/lib/catalog";

export default function Home() {
  const flosser = productBySlug("water-flosser")!;
  const lite = productBySlug("honor-earbuds-x7-lite")!;
  const TOTAL = 4;
  return (
    <>
      <HeroFlosser price={flosser.price!} />
      <TrustBar />
      <CategoryBento index={1} total={TOTAL} />
      <NightFeature product={lite} index={2} total={TOTAL} />
      <BestSellers products={bestSellers()} index={3} total={TOTAL} />
      <Offer index={4} total={TOTAL} />
      <div className="sec" style={{ paddingBlock: "clamp(48px, 7vw, 96px)" }}>
        <Installments />
      </div>
    </>
  );
}
