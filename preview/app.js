"use strict";
{
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
// every value that reaches innerHTML goes through esc()
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const iqd = (n) => `${n.toLocaleString("en-US")} د.ع`;
const pad = (n) => String(n).padStart(2, "0");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const icon = (n, size = 22, cls = "") => `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${PATHS[n]}"/></svg>`;
const logo = `<span class="logo" dir="ltr" aria-label="TechFone"><span aria-hidden="true">Tech</span><span class="logo-fone" aria-hidden="true">F<svg viewBox="0 0 24 24" class="logo-power" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M7.05 6.5a7.5 7.5 0 1 0 9.9 0"/><path d="M12 2.8v8"/></svg>ne</span></span>`;
const bySlug = (s) => PRODUCTS.find((p) => p.slug === s);
const catById = (id) => CATEGORIES.find((c) => c.id === id);
const productsIn = (id) => PRODUCTS.filter((p) => p.category === id);
const waLink = (msg) => `https://wa.me/${WHATSAPP_INTL}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;
const ext = `target="_blank" rel="noopener noreferrer"`;
const GLYPH_CAT = { audio: "driver", chargers: "bolt", powerbanks: "battery", gaming: "gamepad", pens: "pen", watches: "watch", care: "water", car: "rotate" };
const GLYPH_P = { "anker-usb-a-to-c": "cable", "acefast-otg": "usb", "hoco-q46": "magnet", "bluetooth-gamepad": "gamepad", "hoco-hp38": "shield", "aemax-rp-u195": "ports" };
const glyphFor = (p) => GLYPH_P[p.slug] || GLYPH_CAT[p.category];
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked in this viewer */ } },
};

/* ---------- cart (prices always from the catalogue) ---------- */
const MAX_QTY = 10, CART_KEY = "techfone-cart-v1", ORDERS_KEY = "techfone-orders-v1";
function sanitizeCart(raw) {
  if (!Array.isArray(raw)) return [];
  const out = new Map();
  for (const it of raw.slice(0, 50)) {
    if (!it || typeof it !== "object" || typeof it.slug !== "string") continue;
    const p = bySlug(it.slug), n = Math.floor(Number(it.qty));
    if (!p || p.price === null || !Number.isFinite(n) || n < 1) continue;
    out.set(it.slug, Math.min(n, MAX_QTY));
  }
  return [...out].map(([slug, qty]) => ({ slug, qty }));
}
let lines = sanitizeCart(store.get(CART_KEY));
const priced = (ls) => {
  const items = ls.flatMap((l) => { const p = bySlug(l.slug); return p && p.price !== null ? [{ p, qty: l.qty, total: p.price * l.qty }] : []; });
  return { items, total: items.reduce((s, i) => s + i.total, 0), count: items.reduce((s, i) => s + i.qty, 0) };
};
function saveCart() { store.set(CART_KEY, lines); badge(); }
let toastT;
function add(slug, qty = 1) {
  const p = bySlug(slug); if (!p || p.price === null) return;
  const cur = lines.find((l) => l.slug === slug);
  if (cur) cur.qty = Math.min(cur.qty + qty, MAX_QTY); else lines.push({ slug, qty: Math.min(qty, MAX_QTY) });
  saveCart();
  const t = $("#toast");
  t.innerHTML = `<span>أُضيف ${esc(p.model)} إلى السلة</span><a href="#cart">عرض السلة</a>`;
  t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2800);
}
function setQty(slug, q) {
  lines = q <= 0 ? lines.filter((l) => l.slug !== slug) : lines.map((l) => l.slug === slug ? { slug, qty: Math.min(Math.floor(q), MAX_QTY) } : l);
  saveCart();
}

/* ---------- header, search, footer ---------- */
const NAV = ["audio", "chargers", "powerbanks", "gaming", "care"];
$("#hdr").innerHTML = `<div class="wrap"><a href="#home" aria-label="TechFone، الصفحة الرئيسية">${logo}</a>
<nav class="hdr-nav" aria-label="الأقسام">${NAV.map((id) => `<a href="#c-${id}">${esc(catById(id).name)}</a>`).join("")}<a href="#c-all">كل المنتجات</a></nav>
<div class="hdr-actions"><button class="icon-btn" id="sbtn" type="button" aria-label="بحث" aria-expanded="false" aria-controls="search-sheet">${icon("search")}</button>
<a class="icon-btn" href="#cart" id="cartlink">${icon("bag")}<span class="cart-badge" id="badge"></span></a></div></div>`;
function badge() { const { count } = priced(lines); const b = $("#badge"); b.textContent = count; b.dataset.empty = String(count === 0); $("#cartlink").setAttribute("aria-label", `السلة، ${count} قطعة`); }
badge();
const norm = (s) => s.toLowerCase().replace(/[ً-ٟـ]/g, "").replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
function openSearch(open) {
  $("#sbtn").setAttribute("aria-expanded", String(open));
  $("#sbtn").innerHTML = icon(open ? "close" : "search");
  if (!open) { $("#sheet").innerHTML = ""; return; }
  $("#sheet").innerHTML = `<div class="search-sheet" id="search-sheet" role="dialog" aria-label="البحث في المنتجات"><div class="wrap"><label class="visually-hidden" for="q">ابحث عن منتج</label><input id="q" type="search" maxlength="60" autocomplete="off" placeholder="ابحث: باور بانك، HOCO، شاحن سامسونج"><div id="sres"></div></div></div>`;
  const q = $("#q"); q.focus();
  q.addEventListener("input", () => {
    const n = norm(q.value.slice(0, 60));
    if (!n) { $("#sres").innerHTML = ""; return; }
    const r = PRODUCTS.filter((p) => norm(`${p.name} ${p.model} ${p.brand}`).includes(n)).slice(0, 8);
    $("#sres").innerHTML = r.length ? `<div class="search-results">${r.map((p) => `<a href="#p-${p.slug}"><span class="sr-name">${esc(p.name)} <span class="mono" dir="ltr">${esc(p.model)}</span></span><span class="num">${p.price !== null ? iqd(p.price) : "عند الطلب"}</span></a>`).join("")}</div>`
      : `<p class="search-empty">ما لقينا منتج بهذا الاسم. جرّب اسم الماركة مثل HOCO أو Anker.</p>`;
  });
}
$("#sbtn").addEventListener("click", () => openSearch($("#sbtn").getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => { if (e.key === "Escape") openSearch(false); });

$("#ftr").innerHTML = `<div class="wrap"><div class="ftr-grid"><div>${logo}<p class="ftr-tag">جودة، فخامة، وأسعار مميزة. توصيل لكافة أنحاء العراق والدفع عند الاستلام.</p></div>
<div><h3>الأقسام</h3><ul>${CATEGORIES.slice(0, 4).map((c) => `<li><a href="#c-${c.id}">${esc(c.name)}</a></li>`).join("")}</ul></div>
<div><h3>&nbsp;</h3><ul>${CATEGORIES.slice(4).map((c) => `<li><a href="#c-${c.id}">${esc(c.name)}</a></li>`).join("")}</ul></div>
<div><h3>تواصل ويانا</h3><ul class="ftr-contact"><li><a href="${waLink()}" ${ext}>${icon("chat", 18)}<span class="num" dir="ltr">${WHATSAPP_LOCAL}</span></a></li><li><a href="https://www.instagram.com/${INSTAGRAM}/" ${ext}>${icon("instagram", 18)}<span class="lat" dir="ltr">${INSTAGRAM}</span></a></li></ul></div></div>
<div class="ftr-base"><span>© ${new Date().getFullYear()} TechFone، العراق</span><span>الدفع عند الاستلام فقط</span></div></div>`;

/* ---------- shared pieces ---------- */
const words = (text, tag = "span", cls = "", attrs = "") => `<${tag} class="${cls}" data-reveal aria-label="${esc(text)}" ${attrs}>${text.split(" ").map((w, i) => `<span class="rv-word" aria-hidden="true"><span style="transition-delay:${i * 60}ms">${esc(w)}</span></span>`).join(" ")}</${tag}>`;
const giant = (word, drift = 12, cls = "") => `<span class="giant ${cls}" data-drift="${drift}" aria-hidden="true" style="--n:${Math.max(word.length, 4)}">${esc(word)}</span>`;
const media = (p) => p.image ? `<img src="${p.image}" alt="${esc(p.model)}" width="1200" height="1200" loading="lazy" decoding="async">`
  : `<span class="glyph" role="img" aria-label="${esc(p.model)}، الصورة قريباً">${icon(glyphFor(p), 160)}</span>`;
const secIndex = (i, t) => `<div class="sec-index mono"><span class="num" dir="ltr">${pad(i)} / ${pad(t)}</span></div>`;
const card = (p, i) => `<article class="card"><div class="card-media"><span class="giant" aria-hidden="true" style="--n:${Math.max(p.word.length, 4)}">${esc(p.word)}</span>${i !== undefined ? `<span class="card-tag mono">${pad(i + 1)}</span>` : ""}${media(p)}</div>
<div class="card-body"><span class="card-model mono">${esc(p.model)}</span><h3 class="card-name"><a href="#p-${p.slug}" class="card-link">${esc(p.name)}</a></h3><div class="card-row">
${p.price !== null ? `<span class="price">${iqd(p.price)}</span><button type="button" class="card-add" data-add="${p.slug}" aria-label="أضف ${esc(p.model)} إلى السلة">${icon("plus", 18)}</button>`
  : `<span class="price-tba">السعر عند الطلب</span><a href="#p-${p.slug}" class="card-add" aria-label="اسأل عن سعر ${esc(p.model)}">${icon("chat", 18)}</a>`}</div></div></article>`;

/* ---------- pages ---------- */
const HERO_WORDS = "خيط مائي يوصل للمكان اللي الفرشاة ما توصله";
function home() {
  const fl = bySlug("water-flosser"), lite = bySlug("honor-earbuds-x7-lite"), T = 4;
  const best = PRODUCTS.filter((p) => p.bestSeller);
  const order = ["audio", "powerbanks", "gaming", "chargers", "pens", "care", "watches", "car"];
  const specs = `<ul class="night-specs">${lite.specs.map((s) => `<li>${icon(s.icon, 26)}<span class="v">${esc(s.value)}</span><span class="l">${esc(s.label)}</span></li>`).join("")}</ul>`;
  return `
<section class="hero" aria-labelledby="hero-title"><div class="hero-stage">
  <div class="giant hero-giant" aria-hidden="true"><span class="g1">WATER</span><span class="g2">FLOSSER</span></div>
  <div class="hero-intro"><strong>إكسسوارات موبايل أصلية، توصلك لباب البيت بكل العراق.</strong><p>جودة، فخامة، وأسعار مميزة. نزّل للأسفل وشوف القطعة الأكثر طلباً هذا الأسبوع.</p></div>
  <div class="hero-progress mono" aria-hidden="true" dir="ltr"><b class="hero-phase">01</b> / 03</div>
  <div class="hero-floor" aria-hidden="true"></div>
  <div class="hero-device"><img src="products/water-flosser-cut.webp" alt="خيط مائي محمول بخزان شفاف" width="402" height="1830" fetchpriority="high">
    <div class="hero-water" aria-hidden="true" style="top:72%"><svg viewBox="0 0 200 120" preserveAspectRatio="none"><path class="w2" fill="rgba(255,255,255,.35)"/><path class="w1" fill="rgba(255,255,255,.45)" stroke="rgba(10,10,10,.14)" stroke-width="0.8" vector-effect="non-scaling-stroke"/></svg></div>
    <div class="hero-shade" aria-hidden="true"></div><div class="hero-shine" aria-hidden="true"></div></div>
  <canvas class="hero-spray" aria-hidden="true"></canvas>
  <div class="hero-copy"><h1 id="hero-title" class="hero-title">${HERO_WORDS.split(" ").map((w) => `<span class="hw"><span>${esc(w)}</span></span>`).join(" ")}</h1>
    <div class="hero-meta"><span class="mono" dir="ltr">PORTABLE ORAL IRRIGATOR</span><span class="hero-price">${iqd(fl.price)}</span>
    <div class="hero-actions"><a class="btn btn-line" href="#p-water-flosser">التفاصيل</a><button class="btn btn-orange" type="button" data-add="water-flosser">أضف للسلة</button></div></div></div>
  <span class="hero-hint">مرّر للأسفل</span></div></section>
<section class="trust" aria-label="ليش TechFone"><ul class="wrap">${[["truck", "توصيل لكل محافظات العراق"], ["cash", "الدفع عند الاستلام"], ["shield", "منتجات أصلية ووكالة"], ["chat", "دعم مباشر على واتساب"]].map(([i, t]) => `<li>${icon(i, 20)}${t}</li>`).join("")}</ul></section>
<section class="sec" aria-labelledby="cats"><div class="wrap"><div class="sec-head">${secIndex(1, T)}${words("تسوّق حسب الفئة", "h2", "sec-title", 'id="cats"')}<p class="sec-aside fade-up" data-reveal>ثمان فئات، كل قطعة بيها مجرّبة قبل ما تنعرض. اختر الفئة وشوف الأسعار مباشرة.</p></div>
<div class="bento">${order.map((id, i) => { const c = catById(id), n = productsIn(id).length; return `<a href="#c-${id}" class="tile fade-up" data-reveal style="transition-delay:${(i % 4) * 70}ms">${giant(c.word, 8)}<span class="tile-top mono num">${pad(i + 1)}</span>${c.image ? `<img src="${c.image}" alt="" width="1200" height="1200" loading="lazy">` : `<span class="tile-glyph" aria-hidden="true">${icon(glyphFor(productsIn(id)[0]), 120)}</span>`}<span class="tile-foot"><span class="tile-name">${esc(c.name)}</span><span class="tile-count mono">${n} ${n > 2 && n < 11 ? "منتجات" : "منتج"}</span></span></a>`; }).join("")}</div></div></section>
<section class="night" aria-labelledby="night-title"><div class="night-stage wrap"><span class="giant" aria-hidden="true">${esc(lite.word)}</span>
  <div class="night-light"><img src="${lite.image}" alt="${esc(lite.model)}" width="1200" height="1200" loading="lazy"></div>
  <div class="night-copy">${secIndex(2, T)}<h2 id="night-title">${esc(lite.name)}</h2><p class="model mono" dir="ltr">${esc(lite.model)}</p>${specs}
  <div class="night-buy"><span class="price">${iqd(lite.price)}</span><button class="btn btn-orange" type="button" data-add="${lite.slug}">أضف للسلة</button><a class="link-u" href="#p-${lite.slug}">المواصفات</a></div></div>
  <div class="night-side">${specs}</div></div></section>
<section class="sec" aria-labelledby="best"><div class="wrap"><div class="sec-head">${secIndex(3, T)}<span id="best" class="sec-title">${words("الأكثر طلباً")}</span><p class="sec-aside fade-up" data-reveal>القطع اللي تطلع أكثر شي من صفحتنا على انستغرام. اسحب لتشوف الباقي.</p></div></div>
  <div class="strip" data-lenis-prevent-horizontal>${best.map((p, i) => card(p, i)).join("")}</div>
  <div class="wrap strip-bar" aria-hidden="true"><span class="strip-track"><span class="strip-thumb"></span></span><span class="mono num">${pad(best.length)}</span></div></section>
<section class="sec offer" id="offer" aria-labelledby="offer-title"><div class="wrap">${secIndex(4, T)}<div class="offer-grid"><h2 id="offer-title">${words(OFFER.title)} <span class="u">${esc(OFFER.highlight)}</span></h2>
  <div class="offer-side"><div class="countdown" role="timer" aria-label="الوقت المتبقي على انتهاء العرض">${["ساعة", "دقيقة", "ثانية"].map((l) => `<div class="cd-cell"><b>--</b><span>${l}</span></div>`).join("")}</div><p class="offer-note">${esc(OFFER.note)}</p><a class="btn btn-orange" href="#c-all">تسوّق العرض</a></div></div></div></section>
<div class="sec" style="padding-block:clamp(48px,7vw,96px)"><section class="wrap" aria-label="الأقساط"><div class="inst fade-up" data-reveal>${icon("card", 34)}<div><strong>تريد تقسّط؟ متوفر على ماستر كارد مصرف الرافدين.</strong><p>راسلنا على واتساب باسم القطعة ونرتب لك القسط قبل التوصيل.</p></div></div></section></div>`;
}

function category(id) {
  const c = id === "all" ? { id: "all", name: "كل المنتجات", word: "TECHFONE" } : catById(id);
  if (!c) return notFound();
  const list = id === "all" ? PRODUCTS : productsIn(id);
  const brands = [...new Set(list.map((p) => p.brand))].sort();
  return `<header class="page-head">${giant(c.word)}<div class="wrap"><nav class="crumbs" aria-label="مسار التصفح"><a href="#home">الرئيسية</a><span aria-hidden="true">/</span><span>${esc(c.name)}</span></nav><h1>${esc(c.name)}</h1><p>${list.length} منتج، كلها أصلية ومتوفرة للتوصيل.</p></div></header>
<div class="wrap"><div class="listing" data-cat="${c.id}"><aside class="filters" aria-label="تصفية المنتجات">
${id === "all" ? `<fieldset><legend>الفئة</legend><div class="chips" data-f="cat"><button type="button" class="chip" aria-pressed="true" data-v="">الكل</button>${CATEGORIES.map((x) => `<button type="button" class="chip" aria-pressed="false" data-v="${x.id}">${esc(x.name)}</button>`).join("")}</div></fieldset>` : ""}
<fieldset><legend>الماركة</legend><div class="chips" data-f="brand"><button type="button" class="chip" aria-pressed="true" data-v="">الكل</button>${brands.map((b) => `<button type="button" class="chip lat" aria-pressed="false" data-v="${esc(b)}">${esc(b)}</button>`).join("")}</div></fieldset>
<fieldset><legend>السعر بالدينار</legend><div class="range"><label class="visually-hidden" for="pmin">من</label><input id="pmin" inputmode="numeric" placeholder="من" maxlength="9"><label class="visually-hidden" for="pmax">إلى</label><input id="pmax" inputmode="numeric" placeholder="إلى" maxlength="9"></div></fieldset></aside>
<div><div class="list-top"><span class="num" id="lcount"></span><label><span class="visually-hidden">ترتيب</span><select class="select" id="sort"><option value="featured">الترتيب المقترح</option><option value="price-asc">السعر: من الأقل</option><option value="price-desc">السعر: من الأعلى</option><option value="name">الاسم</option></select></label></div><div id="lgrid"></div></div></div></div>`;
}
function initListing() {
  const root = $(".listing"); if (!root) return;
  const id = root.dataset.cat, base = id === "all" ? PRODUCTS : productsIn(id);
  const f = { cat: "", brand: "" };
  const num = (v) => Math.min(Number(v.replace(/\D/g, "").slice(0, 7)) || 0, 1e6);
  const draw = () => {
    const lo = $("#pmin").value, hi = $("#pmax").value, sort = $("#sort").value;
    const list = base.filter((p) => (!f.brand || p.brand === f.brand) && (!f.cat || p.category === f.cat) &&
      (p.price === null ? !lo && !hi : p.price >= (lo ? num(lo) : 0) && p.price <= (hi ? num(hi) : Infinity)));
    if (sort === "price-asc") list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    if (sort === "price-desc") list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sort === "name") list.sort((a, b) => a.model.localeCompare(b.model));
    $("#lcount").textContent = `${list.length} منتج`;
    $("#lgrid").innerHTML = list.length ? `<div class="grid-products">${list.map((p) => card(p)).join("")}</div>`
      : `<div class="empty"><p>ما في منتج يطابق هذا الفلتر. وسّع نطاق السعر أو اختر ماركة ثانية.</p><button type="button" class="btn btn-line" id="reset" style="margin-top:16px">امسح الفلاتر</button></div>`;
  };
  root.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (chip) { const g = chip.parentElement; f[g.dataset.f] = chip.dataset.v; $$(".chip", g).forEach((c) => c.setAttribute("aria-pressed", String(c === chip))); draw(); }
    if (e.target.closest("#reset")) { f.cat = f.brand = ""; $("#pmin").value = $("#pmax").value = ""; $$(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === ""))); draw(); }
  });
  for (const i of ["#pmin", "#pmax"]) $(i).addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, ""); draw(); });
  $("#sort").addEventListener("change", draw);
  draw();
}

function product(slug) {
  const p = bySlug(slug); if (!p) return notFound();
  const c = catById(p.category);
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && (x.category === p.category || x.bestSeller)).slice(0, 4);
  const buy = p.price === null
    ? `<div class="pdp-actions" id="anchor"><span class="price-tba">السعر يُضاف قريباً</span><a class="btn btn-orange" href="${waLink(`مرحبا، أريد أعرف سعر ${p.model}`)}" ${ext}>${icon("chat", 18)}اسأل عن السعر</a></div>`
    : `<div class="pdp-price">${iqd(p.price)}</div><div class="pdp-actions" id="anchor"><div class="qty" role="group" aria-label="الكمية"><button type="button" aria-label="زيادة" data-q="1">${icon("plus", 16)}</button><output class="num" id="qty" aria-live="polite">1</output><button type="button" aria-label="إنقاص" data-q="-1">${icon("minus", 16)}</button></div>
      <button type="button" class="btn btn-orange" data-buy="${p.slug}">اطلب الآن</button><button type="button" class="btn btn-line" data-addq="${p.slug}">أضف للسلة</button></div>
      <div class="sticky-buy" id="sticky" aria-hidden="true"><div><div class="mono" dir="ltr" style="color:var(--muted)">${esc(p.model)}</div><span class="price">${iqd(p.price)}</span></div><button type="button" class="btn btn-orange" tabindex="-1" data-buy="${p.slug}">اطلب الآن</button></div>`;
  return `<div class="wrap"><nav class="crumbs" aria-label="مسار التصفح" style="padding-top:28px"><a href="#home">الرئيسية</a><span aria-hidden="true">/</span><a href="#c-${c.id}">${esc(c.name)}</a><span aria-hidden="true">/</span><span>${esc(p.name)}</span></nav>
<div class="pdp"><div class="gallery"><div class="gallery-main" id="gmain" data-img="${p.image ? 1 : 0}">${giant(p.word)}
${p.image ? `<img src="${p.image}" alt="${esc(p.model)}" width="1200" height="1200">` : `<span class="glyph" role="img" aria-label="صورة المنتج قريباً">${icon(glyphFor(p), 200)}</span>`}
${p.imageIsReference ? `<span class="gallery-note">صورة توضيحية من نفس الفئة، الشكل الفعلي قد يختلف</span>` : ""}${!p.image ? `<span class="gallery-note">الصورة الحقيقية قريباً</span>` : ""}
${p.image ? `<button type="button" class="icon-btn gallery-zoom" id="zbtn" aria-pressed="false" aria-label="تكبير الصورة">${icon("zoom", 20)}</button>` : ""}</div></div>
<div class="pdp-info"><span class="pdp-model mono">${esc(p.model)}</span><h1>${esc(p.name)}</h1><p class="pdp-summary">${esc(p.summary)}</p>
<ul class="pdp-specs">${p.specs.map((s) => `<li>${icon(s.icon, 24)}<span class="v">${esc(s.value)}</span><span class="l">${esc(s.label)}</span></li>`).join("")}</ul>${buy}
<ul class="pdp-assure"><li>${icon("truck", 18)}توصيل لكل المحافظات خلال 1 إلى 3 أيام</li><li>${icon("cash", 18)}تدفع عند الاستلام بعد ما تشوف القطعة</li><li>${icon("shield", 18)}منتج أصلي، وأي عيب مصنعي يُستبدل</li></ul></div></div></div>
<section class="sec" aria-labelledby="related" style="padding-top:0"><div class="wrap"><h2 id="related" style="font-size:var(--t-h3);margin-bottom:28px">يمكن تحتاج ويّاه</h2><div class="grid-products related">${related.map((r) => card(r)).join("")}</div></div></section>`;
}
let stickyIO;
function initProduct() {
  const g = $("#gmain"); if (!g) return;
  let qty = 1;
  const point = (x, y) => { const r = g.getBoundingClientRect(); g.style.setProperty("--zx", `${(x - r.left) / r.width * 100}%`); g.style.setProperty("--zy", `${(y - r.top) / r.height * 100}%`); };
  const zoom = (on) => { g.classList.toggle("zoom", on); const b = $("#zbtn"); if (b) { b.setAttribute("aria-pressed", String(on)); b.setAttribute("aria-label", on ? "تصغير الصورة" : "تكبير الصورة"); } };
  if (g.dataset.img === "1") {
    g.addEventListener("click", (e) => { if (e.target.closest("#zbtn")) { zoom(!g.classList.contains("zoom")); return; } point(e.clientX, e.clientY); zoom(!g.classList.contains("zoom")); });
    g.addEventListener("pointermove", (e) => g.classList.contains("zoom") && point(e.clientX, e.clientY));
  }
  $("main").addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]"); if (q) { qty = Math.max(1, Math.min(MAX_QTY, qty + Number(q.dataset.q))); $("#qty").textContent = qty; }
    const a = e.target.closest("[data-addq]"); if (a) add(a.dataset.addq, qty);
    const b = e.target.closest("[data-buy]"); if (b) { add(b.dataset.buy, qty); location.hash = "checkout"; }
  });
  const st = $("#sticky");
  if (st) {
    stickyIO = new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; st.classList.toggle("show", on); st.setAttribute("aria-hidden", String(!on)); $("button", st).tabIndex = on ? 0 : -1; });
    stickyIO.observe($("#anchor"));
  }
}

const cartLines = (editable) => `<ul class="cart-lines">${priced(lines).items.map(({ p, qty, total }) => `<li class="cart-line"><a href="#p-${p.slug}" class="cart-thumb" aria-label="${esc(p.model)}">${p.image ? `<img src="${p.image}" alt="" width="176" height="176">` : icon(glyphFor(p), 40)}</a>
<div><span class="mono">${esc(p.model)}</span><h3>${esc(p.name)}</h3>${editable ? `<button type="button" class="remove" data-rm="${p.slug}">إزالة</button>` : ""}</div>
<div class="cart-line-side"><span class="price">${iqd(total)}</span>${editable ? `<div class="qty" role="group" aria-label="كمية ${esc(p.model)}"><button type="button" aria-label="زيادة" data-set="${p.slug}" data-to="${qty + 1}">${icon("plus", 14)}</button><output class="num">${qty}</output><button type="button" aria-label="إنقاص" data-set="${p.slug}" data-to="${qty - 1}">${icon("minus", 14)}</button></div>` : `<span class="mono num">× ${qty}</span>`}</div></li>`).join("")}</ul>`;
const emptyCart = (msg) => `<div class="empty" style="padding-bottom:140px"><p>${msg}</p><a class="btn btn-ink" href="#c-all" style="margin-top:20px">تصفّح المنتجات</a></div>`;
function cart() {
  const { count, total } = priced(lines);
  return `<div class="wrap"><header style="padding-block:clamp(40px,6vw,80px) 28px"><h1 style="font-size:var(--t-h2)">السلة</h1></header>${count === 0 ? emptyCart("سلتك فارغة. ابدأ من الأكثر طلباً أو تصفّح الفئات.") :
  `<div class="cart-page">${cartLines(true)}<aside class="summary" aria-label="ملخص الطلب"><div class="summary-row"><span>عدد القطع</span><span class="num">${count}</span></div><div class="summary-row"><span>التوصيل</span><span class="muted">يُحدد حسب المحافظة</span></div><div class="summary-row total"><span>المجموع</span><span class="price">${iqd(total)}</span></div><a class="btn btn-orange" href="#checkout">إتمام الطلب</a><p class="muted" style="font-size:13px">الدفع عند الاستلام فقط. ما نطلب أي بيانات بطاقة.</p></aside></div>`}</div>`;
}

/* checkout: same rules as the zod schema in src/lib/order.ts */
const toLatin = (s) => s.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0);
const BAD = /[<>\u0000-\u001F\u007F]/;
function validate(d) {
  const out = {}, err = {};
  const text = (k, min, max, msg) => { const v = String(d[k] ?? "").trim(); if (v.length < min) err[k] = msg; else if (v.length > max) err[k] = `الحد الأعلى ${max} حرف`; else if (BAD.test(v)) err[k] = "يحتوي على رموز غير مسموحة"; out[k] = v; };
  text("name", 2, 60, "اكتب اسمك الكامل");
  const ph = toLatin(String(d.phone ?? "")).replace(/[\s-]/g, ""); if (!/^07[3-9]\d{8}$/.test(ph)) err.phone = "رقم الهاتف يبدأ بـ 07 ويتكون من 11 رقم"; out.phone = ph;
  if (!GOVERNORATES.includes(d.governorate)) err.governorate = "اختر المحافظة"; out.governorate = d.governorate;
  text("area", 2, 60, "اكتب المنطقة أو الحي");
  text("landmark", 2, 100, "اكتب أقرب نقطة دالة");
  text("notes", 0, 300, "");
  return { ok: !Object.keys(err).length, data: out, err };
}
function checkout() {
  const { count, total } = priced(lines);
  const f = (n, label, extra = "", hint = "") => `<div class="field"><label for="f-${n}">${label}${hint}</label><input id="f-${n}" name="${n}" ${extra} required><span class="err" id="e-${n}" hidden></span></div>`;
  return `<div class="wrap"><header style="padding-block:clamp(40px,6vw,80px) 28px"><h1 style="font-size:var(--t-h2)">إتمام الطلب</h1><p class="muted" style="margin-top:10px">تدفع عند الاستلام. نتصل بيك قبل التوصيل حتى نأكد العنوان.</p></header>
${count === 0 ? emptyCart("ما في منتجات بالسلة حتى تكمل الطلب.") : `<div class="cart-page"><form class="form" id="cform" novalidate aria-label="بيانات التوصيل">
<div class="form-row">${f("name", "الاسم الكامل", 'autocomplete="name" maxlength="60"')}${f("phone", "رقم الهاتف", 'class="phone-input" type="tel" inputmode="numeric" autocomplete="tel" placeholder="07XX XXX XXXX" maxlength="14"', " <small>(يبدأ بـ 07)</small>")}</div>
<div class="form-row"><div class="field"><label for="f-governorate">المحافظة</label><select id="f-governorate" name="governorate" required><option value="" disabled selected>اختر المحافظة</option>${GOVERNORATES.map((g) => `<option>${g}</option>`).join("")}</select><span class="err" id="e-governorate" hidden></span></div>${f("area", "المنطقة أو الحي", 'autocomplete="address-level3" maxlength="60"')}</div>
${f("landmark", "أقرب نقطة دالة", 'placeholder="مثلاً: قرب جامع الرحمن، مقابل صيدلية الشفاء" maxlength="100"')}
<div class="field"><label for="f-notes">ملاحظات <small>(اختياري)</small></label><textarea id="f-notes" name="notes" maxlength="300" placeholder="وقت مناسب للاتصال، لون مفضل…"></textarea><span class="err" id="e-notes" hidden></span></div>
<button class="btn btn-orange" type="submit">أكّد الطلب، ${iqd(total)}</button><p class="muted" style="font-size:13px">بالضغط على التأكيد نعطيك رقم طلب، وترسله لنا على واتساب حتى نجهزه.</p></form>
<aside class="summary" aria-label="طلبك">${cartLines(false)}<div class="summary-row total"><span>المجموع</span><span class="price">${iqd(total)}</span></div><p class="muted" style="font-size:13px">أجور التوصيل تُبلغ عند الاتصال حسب المحافظة.</p></aside></div>`}</div>`;
}
let lastOrder = null;
function initCheckout() {
  const form = $("#cform"); if (!form) return;
  form.addEventListener("input", (e) => { const n = e.target.name; if (n) { $(`#e-${n}`).hidden = true; e.target.removeAttribute("aria-invalid"); } });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const r = validate(Object.fromEntries(new FormData(form)));
    for (const k of ["name", "phone", "governorate", "area", "landmark", "notes"]) {
      const el = $(`#f-${k}`), er = $(`#e-${k}`);
      if (r.err[k]) { er.textContent = r.err[k]; er.hidden = false; el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", `e-${k}`); }
      else { er.hidden = true; el.removeAttribute("aria-invalid"); }
    }
    if (!r.ok) { $(`#f-${Object.keys(r.err)[0]}`).focus(); return; }
    const d = new Date();
    const id = `TF-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${String(crypto.getRandomValues(new Uint32Array(1))[0] % 100000).padStart(5, "0")}`;
    lastOrder = { id, customer: r.data, lines: lines.slice() };
    const prev = store.get(ORDERS_KEY); store.set(ORDERS_KEY, [...(Array.isArray(prev) ? prev.slice(-4) : []), lastOrder]);
    lines = []; saveCart();
    location.hash = `order-${id}`;
  });
}
function orderMsg(o) {
  const { items, total } = priced(o.lines), c = o.customer;
  return [`طلب جديد من موقع TechFone`, `رقم الطلب: ${o.id}`, ``, ...items.map((i) => `• ${i.p.model} × ${i.qty} = ${iqd(i.total)}`), `المجموع: ${iqd(total)} (الدفع عند الاستلام)`, ``,
    `الاسم: ${c.name}`, `الهاتف: ${c.phone}`, `العنوان: ${c.governorate}، ${c.area}، قرب ${c.landmark}`, c.notes ? `ملاحظات: ${c.notes}` : ""].join("\n").trim();
}
function order(id) {
  let o = lastOrder && lastOrder.id === id ? lastOrder : null;
  if (!o) { const list = store.get(ORDERS_KEY); const raw = Array.isArray(list) ? list.find((x) => x && x.id === id) : null;
    if (raw) { const v = validate(raw.customer || {}), ls = sanitizeCart(raw.lines); if (v.ok && ls.length) o = { id, customer: v.data, lines: ls }; } }
  const wa = `<a class="btn btn-orange" href="${o ? waLink(orderMsg(o)) : waLink("مرحبا، سويت طلب من الموقع")}" ${ext}>${icon("chat", 18)}تواصل عبر واتساب</a>`;
  const body = !o ? `<p class="muted">يمكن فتحت الرابط من جهاز ثاني. راسلنا على واتساب باسمك ونكمل الطلب ويّاك.</p>${wa}` :
    `<div><p class="muted" style="font-size:14px">رقم الطلب</p><p class="order-id" dir="ltr">${esc(o.id)}</p></div>
<p class="muted">آخر خطوة: أرسل الطلب على واتساب حتى نثبته ونتصل بيك على <span class="num" dir="ltr">${esc(o.customer.phone)}</span> قبل التوصيل إلى ${esc(o.customer.governorate)}.</p>
<div class="summary">${priced(o.lines).items.map((i) => `<div class="summary-row"><span>${esc(i.p.name)} <span class="mono num">× ${i.qty}</span></span><span class="num">${iqd(i.total)}</span></div>`).join("")}<div class="summary-row total"><span>المجموع عند الاستلام</span><span class="price">${iqd(priced(o.lines).total)}</span></div></div>
<div style="display:flex;gap:10px;flex-wrap:wrap">${wa}<a class="btn btn-line" href="#home">رجوع للمتجر</a></div>`;
  return `<section class="confirm">${giant("THANK YOU")}<div class="wrap"><div class="confirm-inner"><span class="confirm-mark">${icon("check", 30)}</span><h1>${o ? "وصلنا طلبك" : "ما لقينا هذا الطلب"}</h1>${body}</div></div></section>`;
}
const notFound = () => `<section class="confirm">${giant("404")}<div class="wrap"><div class="confirm-inner"><h1>الصفحة غير موجودة</h1><a class="btn btn-ink" href="#home">رجوع للمتجر</a></div></div></section>`;

/* ---------- motion ---------- */
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!reduce && window.Lenis) {
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const dot = document.createElement("div"); dot.className = "cursor"; dot.setAttribute("aria-hidden", "true"); document.body.appendChild(dot);
  const xTo = gsap.quickTo(dot, "x", { duration: 0.35, ease: "power3" }), yTo = gsap.quickTo(dot, "y", { duration: 0.35, ease: "power3" });
  addEventListener("pointermove", (e) => { dot.classList.add("on"); xTo(e.clientX); yTo(e.clientY); dot.classList.toggle("big", !!e.target.closest?.("a, button, select, label")); }, { passive: true });
  document.addEventListener("pointerleave", () => dot.classList.remove("on"));
}
let cleanups = [];
function reveal() {
  const els = $$("[data-reveal]");
  if (reduce) { els.forEach((el) => el.classList.add("rv-in", "is-in")); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("rv-in", "is-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
  els.forEach((el) => io.observe(el)); cleanups.push(() => io.disconnect());
  if (!reduce) $$(".giant[data-drift]").forEach((el) => { const d = +el.dataset.drift; gsap.fromTo(el, { xPercent: -d / 2 }, { xPercent: d / 2, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } }); });
}
function initHero() {
  const el = $(".hero"); if (!el) return;
  const dev = $(".hero-device", el), cv = $(".hero-spray", el), ctx = cv.getContext("2d"), q = gsap.utils.selector(el);
  const TIP = { x: 136 / 402, y: 4 / 1830 }, state = { spray: 0, slosh: 0 };
  if (!reduce) {
    gsap.set(dev, { transformPerspective: 900 }); gsap.set(q(".hero-copy .hw > span"), { yPercent: 140 });
    const mob = innerWidth < 900;
    const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 } });
    tl.addLabel("turn", 0)
      .to(dev, { rotationY: -24, duration: 1, ease: "sine.inOut" }, "turn").to(dev, { rotationY: 22, duration: 2, ease: "sine.inOut" }, "turn+=1").to(dev, { rotationY: 0, duration: 1, ease: "sine.inOut" }, "turn+=3")
      .fromTo(q(".hero-shine"), { backgroundPosition: "100% 0" }, { backgroundPosition: "-50% 0", duration: 2 }, "turn")
      .fromTo(q(".hero-shine"), { backgroundPosition: "100% 0" }, { backgroundPosition: "-50% 0", duration: 2, immediateRender: false }, "turn+=2")
      .to(q(".hero-shade"), { opacity: 1, duration: 1, yoyo: true, repeat: 3 }, "turn")
      .to(state, { slosh: 1, duration: 2, yoyo: true, repeat: 1 }, "turn")
      .to(q(".hero-giant .g1"), { xPercent: -14, duration: 7 }, 0).to(q(".hero-giant .g2"), { xPercent: 14, duration: 7 }, 0)
      .to(q(".hero-intro"), { autoAlpha: 0, y: -20, duration: 0.6 }, "turn+=3.2")
      .addLabel("spray", 4).to(dev, { yPercent: 12, scale: 0.86, duration: 0.6, ease: "power2.out" }, "spray")
      .to(state, { spray: 1, duration: 0.4 }, "spray+=0.2").to(state, { spray: 0, duration: 0.5 }, "spray+=1.6")
      .addLabel("reveal", 6).to(dev, { yPercent: mob ? -14 : 0, scale: mob ? 0.8 : 1, duration: 0.8, ease: "power2.inOut" }, "spray+=1.6")
      .to(q(".hero-copy .hw > span"), { yPercent: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" }, "reveal")
      .fromTo(q(".hero-meta"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, "reveal+=0.3")
      .to(q(".hero-hint"), { autoAlpha: 0, duration: 0.3 }, 0.2).to({}, { duration: 0.6 });
    const ph = $(".hero-phase", el);
    tl.eventCallback("onUpdate", () => { const t = tl.time(); ph.textContent = t < 4 ? "01" : t < 6 ? "02" : "03"; });
  }
  let w = 0, h = 0;
  const resize = () => { const dpr = Math.min(devicePixelRatio || 1, 2), r = $(".hero-stage", el).getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + "px"; cv.style.height = h + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener("resize", resize);
  const drops = [], w1 = $(".w1", el), w2 = $(".w2", el);
  let raf = 0, running = false, last = performance.now(), T = 0;
  const tip = () => { const s = $(".hero-stage", el).getBoundingClientRect(), d = dev.getBoundingClientRect(); return { x: d.left - s.left + d.width * TIP.x, y: d.top - s.top + d.height * TIP.y, scale: d.height / 1830 }; };
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now; T += dt;
    const amp = 2.2 + state.slosh * 7 + state.spray * 3;
    const build = (o, k) => { let d = `M0 ${10 + Math.sin(o) * amp}`; for (let x = 0; x <= 200; x += 8) d += ` L${x} ${10 + Math.sin(x / 200 * Math.PI * 2 * k + o) * amp + Math.sin(x / 33 + o * 1.7) * amp * 0.25}`; return d + " L200 120 L0 120 Z"; };
    w1.setAttribute("d", build(T * 1.6, 1.2)); w2.setAttribute("d", build(T * 1.1 + 1.4, 0.8));
    ctx.clearRect(0, 0, w, h);
    if (state.spray > 0.02) {
      const t = tip(), k = Math.max(t.scale * 2.4, 0.7), len = 140 * state.spray * k, a0 = -104 * Math.PI / 180;
      const ex = t.x + Math.cos(a0) * len, ey = t.y + Math.sin(a0) * len, g = ctx.createLinearGradient(t.x, t.y, ex, ey);
      g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(10,10,10,0.10)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(ex, ey); ctx.stroke();
      for (let i = 0, n = Math.round(state.spray * 14); i < n; i++) { const sp = (520 + Math.random() * 380) * t.scale * 2.2, a = (-104 + (Math.random() - 0.5) * 12) * Math.PI / 180;
        drops.push({ x: t.x, y: t.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: (1.2 + Math.random() * 2.6) * k, life: 0, max: 0.9 + Math.random() * 0.7 }); }
    }
    for (let i = drops.length - 1; i >= 0; i--) { const p = drops[i]; p.life += dt; if (p.life > p.max || p.y > h) { drops.splice(i, 1); continue; }
      p.vy += 980 * dt * 0.55; p.vx *= 0.995; p.x += p.vx * dt; p.y += p.vy * dt; const a = 1 - p.life / p.max;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${0.85 * a})`; ctx.fill(); ctx.lineWidth = 0.75; ctx.strokeStyle = `rgba(10,10,10,${0.3 * a})`; ctx.stroke(); }
    if (running) raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(([e]) => { const v = e.isIntersecting && !reduce; if (v && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); } if (!v) { running = false; cancelAnimationFrame(raf); } });
  io.observe(el); if (reduce) frame(performance.now());
  cleanups.push(() => { io.disconnect(); running = false; cancelAnimationFrame(raf); removeEventListener("resize", resize); });
}
function initNight() {
  const el = $(".night"); if (!el || reduce) return;
  const q = gsap.utils.selector(el), specs = q(".night-specs li");
  gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6,
    onUpdate: (st) => specs.forEach((li, i) => li.classList.toggle("on", st.progress >= 0.35 + (i % (specs.length / 2)) * (0.5 / (specs.length / 2)))) } })
    .fromTo(q(".night-light img"), { filter: "brightness(0.06)", scale: 0.9 }, { filter: "brightness(1)", scale: 1, duration: 1, ease: "power1.inOut" })
    .fromTo(q(".night .giant"), { xPercent: 10 }, { xPercent: -10, duration: 1 }, 0)
    .fromTo(q(".night-copy h2, .night-copy .model, .night-buy"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.3, ease: "power2.out" }, 0.55);
}
function initStrip() {
  const el = $(".strip"); if (!el) return;
  const th = $(".strip-thumb");
  let down = false, sx = 0, ss = 0, moved = false;
  el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; ss = el.scrollLeft; });
  const mv = (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4 && !moved) { moved = true; el.classList.add("dragging"); } if (moved) el.scrollLeft = ss - dx; };
  const up = () => { down = false; requestAnimationFrame(() => el.classList.remove("dragging")); };
  const sc = () => { const max = el.scrollWidth - el.clientWidth, p = max > 0 ? Math.abs(el.scrollLeft) / max : 0, wd = Math.max(12, el.clientWidth / el.scrollWidth * 100); th.style.width = wd + "%"; th.style.insetInlineStart = p * (100 - wd) + "%"; };
  addEventListener("pointermove", mv); addEventListener("pointerup", up); el.addEventListener("scroll", sc, { passive: true }); sc();
  el.addEventListener("click", (e) => { if (el.classList.contains("dragging")) { e.preventDefault(); e.stopPropagation(); } }, true);
  cleanups.push(() => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); });
}
function initOffer() {
  const box = $("#offer"); if (!box) return;
  const end = new Date(OFFER.endsAt).getTime(), cells = $$(".cd-cell b", box);
  const tick = () => { const left = end - Date.now(); if (!OFFER.active || left <= 0) { box.remove(); clearInterval(id); return; }
    const s = Math.floor(left / 1000); [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].forEach((v, i) => { cells[i].textContent = pad(v); }); };
  const id = setInterval(tick, 1000); tick(); cleanups.push(() => clearInterval(id));
}

/* ---------- router (#home, #c-id, #p-slug, #cart, #checkout, #order-id) ---------- */
function route(keep) {
  cleanups.forEach((f) => f()); cleanups = [];
  if (stickyIO) { stickyIO.disconnect(); stickyIO = null; }
  ScrollTrigger.getAll().forEach((t) => t.kill());
  openSearch(false);
  const h = decodeURIComponent(location.hash.slice(1));
  const main = $("main"), old = main; const fresh = old.cloneNode(false); old.replaceWith(fresh); // drop old listeners
  let html, init = [];
  if (!h || h === "home") { html = home(); init = [initHero, initNight, initStrip, initOffer]; }
  else if (h.startsWith("c-")) { html = category(h.slice(2)); init = [initListing]; }
  else if (h.startsWith("p-")) { html = product(h.slice(2)); init = [initProduct]; }
  else if (h === "cart") html = cart();
  else if (h === "checkout") { html = checkout(); init = [initCheckout]; }
  else if (h.startsWith("order-") && /^TF-\d{6}-\d{5}$/.test(h.slice(6))) html = order(h.slice(6));
  else html = notFound();
  fresh.innerHTML = html;
  if (keep !== true) { if (lenis) lenis.scrollTo(0, { immediate: true }); else scrollTo(0, 0); }
  init.forEach((f) => f()); reveal();
  requestAnimationFrame(() => ScrollTrigger.refresh());
  $$(".hdr-nav a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === `#${h}`));
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-add]"); if (a) { add(a.dataset.add); a.classList?.contains("card-add") && (a.innerHTML = icon("check", 18), a.classList.add("added"), setTimeout(() => { a.innerHTML = icon("plus", 18); a.classList.remove("added"); }, 1200)); }
  const s = e.target.closest("[data-set]"); if (s) { setQty(s.dataset.set, +s.dataset.to); route(true); }
  const r = e.target.closest("[data-rm]"); if (r) { setQty(r.dataset.rm, 0); route(true); }
});
addEventListener("hashchange", () => route());
route();
}
