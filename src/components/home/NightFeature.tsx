"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Product } from "@/lib/catalog";
import { iqd } from "@/lib/format";
import { Icon } from "../Icon";
import { reducedMotion } from "../Motion";
import { useCart } from "../CartProvider";

gsap.registerPlugin(ScrollTrigger);

/** A dark stage: the earbuds come up out of the black as you scroll, specs light one by one. */
export function NightFeature({ product, index, total }: { product: Product; index: number; total: number }) {
  const root = useRef<HTMLElement>(null);
  const { add } = useCart();

  useEffect(() => {
    const el = root.current!;
    if (reducedMotion()) return;
    const q = gsap.utils.selector(el);
    const specs = q(".night-specs li") as HTMLElement[];
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
      trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6,
      onUpdate: (st) => {
        // each spec lights up in turn between 35% and 85% of the section
        specs.forEach((li, i) => {
          const at = 0.35 + (i % (specs.length / 2)) * (0.5 / (specs.length / 2));
          li.classList.toggle("on", st.progress >= at);
        });
      },
    } });
    tl.fromTo(q(".night-light img"), { filter: "brightness(0.06)", scale: 0.9 }, { filter: "brightness(1)", scale: 1, duration: 1, ease: "power1.inOut" })
      .fromTo(q(".night .giant"), { xPercent: 10 }, { xPercent: -10, duration: 1 }, 0)
      .fromTo(q(".night-copy h2, .night-copy .model, .night-buy"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.3, ease: "power2.out" }, 0.55);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, []);

  const specs = (
    <ul className="night-specs">
      {product.specs.map((s) => (
        <li key={s.label}><Icon name={s.icon} size={26} /><span className="v">{s.value}</span><span className="l">{s.label}</span></li>
      ))}
    </ul>
  );

  return (
    <section className="night" ref={root} aria-labelledby="night-title">
      <div className="night-stage wrap">
        <span className="giant" aria-hidden="true">{product.word}</span>
        <div className="night-light"><Image src={product.image!} alt={product.model} width={1200} height={1200} sizes="(min-width: 900px) 560px, 84vw" /></div>
        <div className="night-copy">
          <div className="sec-index mono"><span className="num" dir="ltr">{String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}</span></div>
          <h2 id="night-title">{product.name}</h2>
          <p className="model mono" dir="ltr">{product.model}</p>
          {specs}
          <div className="night-buy">
            <span className="price">{iqd(product.price!)}</span>
            <button className="btn btn-orange" type="button" onClick={() => add(product.slug)}>أضف للسلة</button>
            <Link className="link-u" href={`/p/${product.slug}`}>المواصفات</Link>
          </div>
        </div>
        <div className="night-side">{specs}</div>
      </div>
    </section>
  );
}
