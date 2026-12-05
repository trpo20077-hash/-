"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { OFFER } from "@/lib/offer";
import { Words } from "../Reveal";

const pad = (n: number) => String(n).padStart(2, "0");

/** Discount banner with a countdown to the real end time in lib/offer.ts. Hides itself once the offer ends. */
export function Offer({ index, total }: { index: number; total: number }) {
  const end = new Date(OFFER.endsAt).getTime();
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [end]);

  if (!OFFER.active || (left !== null && left <= 0)) return null;
  const s = Math.floor((left ?? 0) / 1000);
  const cells = [
    { v: Math.floor(s / 3600), l: "ساعة" },
    { v: Math.floor((s % 3600) / 60), l: "دقيقة" },
    { v: s % 60, l: "ثانية" },
  ];
  return (
    <section className="sec offer" aria-labelledby="offer-title">
      <div className="wrap">
        <div className="sec-index mono"><span className="num" dir="ltr">{pad(index)} / {pad(total)}</span></div>
        <div className="offer-grid">
          <h2 id="offer-title"><Words as="span" text={OFFER.title} /> <span className="u">{OFFER.highlight}</span></h2>
          <div className="offer-side">
            <div className="countdown" role="timer" aria-label="الوقت المتبقي على انتهاء العرض">
              {cells.map((c) => (
                <div className="cd-cell" key={c.l}><b>{left === null ? "--" : pad(c.v)}</b><span>{c.l}</span></div>
              ))}
            </div>
            <p className="offer-note">{OFFER.note}</p>
            <Link className="btn btn-orange" href="/c/all">تسوّق العرض</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
