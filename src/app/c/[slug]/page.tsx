import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, PRODUCTS, categoryById, productsIn, type CategoryId } from "@/lib/catalog";
import { Listing } from "@/components/shop/Listing";
import { Giant } from "@/components/Giant";

type Props = { params: Promise<{ slug: string }> };

const ALL = { id: "all", name: "كل المنتجات", word: "TECHFONE" };
const resolve = (slug: string) => (slug === "all" ? ALL : categoryById(slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = resolve((await params).slug);
  if (!c) return {};
  return { title: c.name, description: `${c.name} أصلية من TechFone بأسعار مميزة، توصيل لكل العراق والدفع عند الاستلام.`, alternates: { canonical: `/c/${c.id}` } };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const c = resolve(slug);
  if (!c) notFound();
  const products = c.id === "all" ? PRODUCTS : productsIn(c.id as CategoryId);
  return (
    <>
      <header className="page-head">
        <Giant word={c.word} />
        <div className="wrap">
          <nav className="crumbs" aria-label="مسار التصفح"><Link href="/">الرئيسية</Link><span aria-hidden="true">/</span><span>{c.name}</span></nav>
          <h1>{c.name}</h1>
          <p>{products.length} منتج، كلها أصلية ومتوفرة للتوصيل.</p>
        </div>
      </header>
      <div className="wrap">
        <Listing products={products} showCategories={c.id === "all"} categories={CATEGORIES.map(({ id, name }) => ({ id, name }))} />
      </div>
    </>
  );
}
