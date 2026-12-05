"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { reducedMotion } from "../Motion";
import { useCart } from "../CartProvider";
import { iqd } from "@/lib/format";

gsap.registerPlugin(ScrollTrigger);

// Geometry of /products/water-flosser-cut.webp (402 x 1830), as fractions of the image box.
const TIP = { x: 136 / 402, y: 4 / 1830 };
const WATER_TOP = 0.72; // water line inside the clear tank

type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number };

export function HeroFlosser({ price }: { price: number }) {
  const { add } = useCart();
  const root = useRef<HTMLElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wave = useRef<SVGPathElement>(null);
  const wave2 = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = root.current!;
    const dev = device.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = reducedMotion();
    const q = gsap.utils.selector(el);

    // ---- scroll choreography: turn, spray, reveal ----
    const state = { spray: 0, slosh: 0 };
    const mm = gsap.matchMedia();
    if (!reduce) {
      mm.add("all", () => {
        gsap.set(dev, { transformPerspective: 900 });
        gsap.set(q(".hero-copy .hw > span"), { yPercent: 105 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 },
        });
        tl.addLabel("turn", 0)
          // one slow turn: the body yaws in perspective while the light sweeps across it twice
          .to(dev, { rotationY: -24, duration: 1, ease: "sine.inOut" }, "turn")
          .to(dev, { rotationY: 22, duration: 2, ease: "sine.inOut" }, "turn+=1")
          .to(dev, { rotationY: 0, duration: 1, ease: "sine.inOut" }, "turn+=3")
          .fromTo(q(".hero-shine"), { backgroundPosition: "100% 0" }, { backgroundPosition: "-50% 0", duration: 2 }, "turn")
          .fromTo(q(".hero-shine"), { backgroundPosition: "100% 0" }, { backgroundPosition: "-50% 0", duration: 2, immediateRender: false }, "turn+=2")
          .to(q(".hero-shade"), { opacity: 1, duration: 1, yoyo: true, repeat: 3 }, "turn")
          .to(state, { slosh: 1, duration: 2, yoyo: true, repeat: 1 }, "turn")
          .to(q(".hero-giant .g1"), { xPercent: -14, duration: 7 }, 0)
          .to(q(".hero-giant .g2"), { xPercent: 14, duration: 7 }, 0)
          .to(q(".hero-intro"), { autoAlpha: 0, y: -20, duration: 0.6 }, "turn+=3.2")
          // spray
          .addLabel("spray", 4)
          .to(dev, { y: "-3%", duration: 0.6, ease: "power2.out" }, "spray")
          .to(state, { spray: 1, duration: 0.4 }, "spray+=0.2")
          .to(state, { spray: 0, duration: 0.5 }, "spray+=1.6")
          .to(dev, { y: "0%", duration: 0.6, ease: "power2.inOut" }, "spray+=1.6")
          // reveal name and price, word by word from below
          .addLabel("reveal", 6)
          .to(dev, { yPercent: window.innerWidth < 900 ? -14 : 0, scale: window.innerWidth < 900 ? 0.8 : 1, duration: 0.6, ease: "power2.inOut" }, "reveal-=0.2")
          .to(q(".hero-copy .hw > span"), { yPercent: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, "reveal")
          .fromTo(q(".hero-meta"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, "reveal+=0.3")
          .to(q(".hero-hint"), { autoAlpha: 0, duration: 0.3 }, 0.2)
          .to({}, { duration: 0.6 });
        const phase = q(".hero-phase")[0] as HTMLElement | undefined;
        tl.eventCallback("onUpdate", () => {
          if (!phase) return;
          const t = tl.time();
          phase.textContent = t < 4 ? "01" : t < 6 ? "02" : "03";
        });
      });
    }

    // ---- canvas: water spray + water surface ----
    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = el.querySelector(".hero-stage")!.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      cv.style.width = `${w}px`; cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const drops: Drop[] = [];
    let raf = 0, running = false, last = performance.now(), phaseT = 0;

    const tipPoint = () => {
      const stage = el.querySelector(".hero-stage")!.getBoundingClientRect();
      const d = dev.getBoundingClientRect();
      return { x: d.left - stage.left + d.width * TIP.x, y: d.top - stage.top + d.height * TIP.y, scale: d.height / 1830 };
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; phaseT += dt;

      // water surface: two layered sine waves, livelier while the bottle turns
      const amp = 2.2 + state.slosh * 7 + state.spray * 3;
      const build = (offset: number, k: number) => {
        let d = `M0 ${10 + Math.sin(offset) * amp}`;
        for (let x = 0; x <= 200; x += 8) {
          d += ` L${x} ${10 + Math.sin(x / 200 * Math.PI * 2 * k + offset) * amp + Math.sin(x / 33 + offset * 1.7) * amp * 0.25}`;
        }
        return d + " L200 120 L0 120 Z";
      };
      wave.current?.setAttribute("d", build(phaseT * 1.6, 1.2));
      wave2.current?.setAttribute("d", build(phaseT * 1.1 + 1.4, 0.8));

      // spray: droplets leave the tip in a tight cone up and slightly left, then fall
      ctx.clearRect(0, 0, w, h);
      if (state.spray > 0.02) {
        const tip = tipPoint();
        // the jet: a thin tapered stream right out of the tip
        const len = 140 * state.spray * Math.max(tip.scale * 2.4, 0.7);
        const ang0 = (-90 - 14) * (Math.PI / 180);
        const ex = tip.x + Math.cos(ang0) * len, ey = tip.y + Math.sin(ang0) * len;
        const g = ctx.createLinearGradient(tip.x, tip.y, ex, ey);
        g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(10,10,10,0.10)"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = g; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(ex, ey); ctx.stroke();
        const n = Math.round(state.spray * 14);
        for (let i = 0; i < n; i++) {
          const speed = (520 + Math.random() * 380) * tip.scale * 2.2;
          const ang = (-90 - 14 + (Math.random() - 0.5) * 12) * (Math.PI / 180);
          drops.push({ x: tip.x, y: tip.y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
            r: (1.2 + Math.random() * 2.6) * Math.max(tip.scale * 2.4, 0.7), life: 0, max: 0.9 + Math.random() * 0.7 });
        }
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const p = drops[i];
        p.life += dt;
        if (p.life > p.max || p.y > h) { drops.splice(i, 1); continue; }
        p.vy += 980 * dt * 0.55; p.vx *= 0.995;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = 1 - p.life / p.max;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${0.85 * a})`;
        ctx.fill();
        ctx.lineWidth = 0.75;
        ctx.strokeStyle = `rgba(10,10,10,${0.3 * a})`;
        ctx.stroke();
      }
      if (running) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      const vis = e.isIntersecting && !reduce;
      if (vis && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!vis) { running = false; cancelAnimationFrame(raf); }
    });
    io.observe(el);
    if (reduce) frame(performance.now());

    return () => { io.disconnect(); cancelAnimationFrame(raf); window.removeEventListener("resize", resize); mm.revert(); };
  }, []);

  return (
    <section className="hero" ref={root} aria-labelledby="hero-title">
      <div className="hero-stage">
        <div className="giant hero-giant" aria-hidden="true"><span className="g1">WATER</span><span className="g2">FLOSSER</span></div>
        <div className="hero-intro">
          <strong>إكسسوارات موبايل أصلية، توصلك لباب البيت بكل العراق.</strong>
          <p>جودة، فخامة، وأسعار مميزة. نزّل للأسفل وشوف القطعة الأكثر طلباً هذا الأسبوع.</p>
        </div>
        <div className="hero-progress mono" aria-hidden="true" dir="ltr"><b className="hero-phase">01</b> / 03</div>
        <div className="hero-floor" aria-hidden="true" />
        <div className="hero-device" ref={device}>
          <Image src="/products/water-flosser-cut.webp" alt="خيط مائي محمول بخزان شفاف" width={402} height={1830} priority sizes="(min-width: 900px) 200px, 28vw" />
          <div className="hero-water" aria-hidden="true" style={{ top: `${WATER_TOP * 100}%` }}>
            <svg viewBox="0 0 200 120" preserveAspectRatio="none">
              <path ref={wave2} fill="rgba(255,255,255,.35)" />
              <path ref={wave} fill="rgba(255,255,255,.45)" stroke="rgba(10,10,10,.14)" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <div className="hero-shade" aria-hidden="true" />
          <div className="hero-shine" aria-hidden="true" />
        </div>
        <canvas className="hero-spray" ref={canvas} aria-hidden="true" />
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            {"خيط مائي يوصل للمكان اللي الفرشاة ما توصله".split(" ").map((w, i, a) => (
              <Fragment key={i}><span className="hw"><span>{w}</span></span>{i < a.length - 1 ? " " : ""}</Fragment>
            ))}
          </h1>
          <div className="hero-meta">
            <span className="mono" dir="ltr">PORTABLE ORAL IRRIGATOR</span>
            <span className="hero-price">{iqd(price)}</span>
            <div className="hero-actions">
              <Link className="btn btn-line" href="/p/water-flosser">التفاصيل</Link>
              <button className="btn btn-orange" type="button" onClick={() => add("water-flosser")}>أضف للسلة</button>
            </div>
          </div>
        </div>
        <span className="hero-hint">مرّر للأسفل</span>
      </div>
    </section>
  );
}
