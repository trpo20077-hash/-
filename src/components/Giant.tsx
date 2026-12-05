"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion } from "./Motion";

gsap.registerPlugin(ScrollTrigger);

/** The signature giant English word behind a product, drifting slowly with scroll. */
export function Giant({ word, className = "", drift = 12 }: { word: string; className?: string; drift?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const parent = el.parentElement;
    const tween = gsap.fromTo(el, { xPercent: -drift / 2 }, {
      xPercent: drift / 2, ease: "none",
      scrollTrigger: { trigger: parent, start: "top bottom", end: "bottom top", scrub: true },
    });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [drift]);
  return <span ref={ref} className={`giant ${className}`} aria-hidden="true" style={{ "--n": Math.max(word.length, 4) } as React.CSSProperties}>{word}</span>;
}
