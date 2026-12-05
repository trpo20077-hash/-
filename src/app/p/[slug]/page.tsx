import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PRODUCTS, categoryById, productBySlug } from "@/lib/catalog";
import { iqd } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import { Gallery } from "@/components/shop/Gallery";
import { BuyBox } from "@/components/shop/BuyBox";
import { Icon } from "@/components/Icon";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = productBySlug((await params).slug);
  if (!p) return {};
  const price = p.price !== null ? ` بسعر ${iqd(p.price)}` : "";
  return {
    title: `${p.name} ${p.model}`,
    description: `${p.summary}${price}. توصيل لكل العراق والدفع عند الاستلام.`,
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: p.image ? { images: [p.image] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const p = productBySlug((await params).slug);
  if (!p) notFound();
  const cat = categoryById(p.category)!;
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && (x.category === p.category || x.bestSeller)).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: `${p.name} ${p.model}`, brand: p.brand, description: p.summary,
    ...(p.image ? { image: p.image } : {}),
    ...(p.price !== null ? { offers: { "@type": "Offer", priceCurrency: "IQD", price: p.price, availability: "https://schema.org/InStock" } } : {}),
  };
  return (
    <>
      <div className="wrap">
        <nav className="crumbs" aria-label="مسار التصفح" style={{ paddingTop: 28 }}>
          <Link href="/">الرئيسية</Link><span aria-hidden="true">/</span><Link href={`/c/${cat.id}`}>{cat.name}</Link><span aria-hidden="true">/</span><span>{p.name}</span>
        </nav>
        <div className="pdp">
          <Gallery product={p} />
          <div className="pdp-info">
            <span className="pdp-model mono">{p.model}</span>
            <h1>{p.name}</h1>
            <p className="pdp-summary">{p.summary}</p>
            <ul className="pdp-specs">
              {p.specs.map((s) => (
                <li key={s.label}><Icon name={s.icon} size={24} /><span className="v">{s.value}</span><span className="l">{s.label}</span></li>
              ))}
            </ul>
            <BuyBox product={p} />
            <ul className="pdp-assure">
              <li><Icon name="truck" size={18} />توصيل لكل المحافظات خلال 1 إلى 3 أيام</li>
              <li><Icon name="cash" size={18} />تدفع عند الاستلام بعد ما تشوف القطعة</li>
              <li><Icon name="shield" size={18} />منتج أصلي، وأي عيب مصنعي يُستبدل</li>
            </ul>
          </div>
        </div>
      </div>
      <section className="sec" aria-labelledby="related" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <h2 id="related" style={{ fontSize: "var(--t-h3)", marginBottom: 28 }}>يمكن تحتاج ويّاه</h2>
          <div className="grid-products related">{related.map((r) => <ProductCard key={r.slug} product={r} />)}</div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
