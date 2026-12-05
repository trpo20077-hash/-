import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, PRODUCTS, productsIn, type CategoryId } from "@/lib/catalog";
import { Icon } from "../Icon";
import { glyphFor } from "../ProductMedia";
import { Giant } from "../Giant";
import { Words } from "../Reveal";

export function TrustBar() {
  const items = [
    { icon: "truck", text: "توصيل لكل محافظات العراق" },
    { icon: "cash", text: "الدفع عند الاستلام" },
    { icon: "shield", text: "منتجات أصلية ووكالة" },
    { icon: "chat", text: "دعم مباشر على واتساب" },
  ] as const;
  return (
    <section className="trust" aria-label="ليش TechFone">
      <ul className="wrap">
        {items.map((i) => <li key={i.text}><Icon name={i.icon} size={20} />{i.text}</li>)}
      </ul>
    </section>
  );
}

export function SectionHead({ index, total, title, aside }: { index: number; total: number; title: string; aside?: string }) {
  return (
    <div className="sec-head">
      <div className="sec-index mono"><span className="num" dir="ltr">{String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}</span></div>
      <Words as="h2" className="sec-title" text={title} />
      {aside && <p className="sec-aside fade-up" data-reveal>{aside}</p>}
    </div>
  );
}

const BENTO_ORDER: CategoryId[] = ["audio", "powerbanks", "gaming", "chargers", "pens", "care", "watches", "car"];

export function CategoryBento({ index, total }: { index: number; total: number }) {
  return (
    <section className="sec" aria-labelledby="cats">
      <div className="wrap">
        <SectionHead index={index} total={total} title="تسوّق حسب الفئة" aside="ثمان فئات، كل قطعة بيها مجرّبة قبل ما تنعرض. اختر الفئة وشوف الأسعار مباشرة." />
        <h2 id="cats" className="visually-hidden">الفئات</h2>
        <div className="bento">
          {BENTO_ORDER.map((id, i) => {
            const c = CATEGORIES.find((x) => x.id === id)!;
            const n = productsIn(id).length;
            const sample = productsIn(id)[0];
            return (
              <Link key={id} href={`/c/${id}`} className="tile fade-up" data-reveal style={{ transitionDelay: `${(i % 4) * 70}ms` }}>
                <Giant word={c.word} drift={8} />
                <span className="tile-top mono num">{String(i + 1).padStart(2, "0")}</span>
                {c.image
                  ? <Image src={c.image} alt="" width={1200} height={1200} sizes="(min-width: 900px) 33vw, 50vw" />
                  : <span className="tile-glyph" aria-hidden="true"><Icon name={glyphFor(sample)} size={120} /></span>}
                <span className="tile-foot">
                  <span className="tile-name">{c.name}</span>
                  <span className="tile-count mono">{n} {n > 2 && n < 11 ? "منتجات" : "منتج"}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Installments() {
  return (
    <section className="wrap" aria-label="الأقساط">
      <div className="inst fade-up" data-reveal>
        <Icon name="card" size={34} />
        <div>
          <strong>تريد تقسّط؟ متوفر على ماستر كارد مصرف الرافدين.</strong>
          <p>راسلنا على واتساب باسم القطعة ونرتب لك القسط قبل التوصيل.</p>
        </div>
      </div>
    </section>
  );
}

export const bestSellers = () => PRODUCTS.filter((p) => p.bestSeller);
