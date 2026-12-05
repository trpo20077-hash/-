(() => {
  "use strict";

  const CONFIG = window.STORE_CONFIG || {};
  const RAW_PRODUCTS = Array.isArray(window.STORE_PRODUCTS) ? window.STORE_PRODUCTS : [];
  const CART_KEY = "store-cart-v1";
  const MAX_QTY = 20;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Validation of editable data ----------
  const IG_RE = /^[A-Za-z0-9._]{1,30}$/;
  const WA_RE = /^[1-9]\d{7,14}$/;
  const ID_RE = /^[a-z0-9-]{1,40}$/;
  const IMG_RE = /^images\/[A-Za-z0-9_-]{1,60}\.(jpe?g|png|webp)$/;

  const instagram = IG_RE.test(CONFIG.instagram || "") ? CONFIG.instagram : "";
  const whatsapp = WA_RE.test(CONFIG.whatsapp || "") ? CONFIG.whatsapp : "";
  const currency = String(CONFIG.currency || "").slice(0, 6);

  const CATEGORIES = [
    { id: "all", label: "الكل" },
    { id: "audio", label: "صوتيات" },
    { id: "phones", label: "هواتف وإكسسوارات" },
    { id: "watches", label: "ساعات ذكية" },
    { id: "computers", label: "كمبيوتر وملحقات" },
    { id: "gaming", label: "ألعاب" },
    { id: "power", label: "شواحن وكوابل" },
  ];
  const CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

  // Products live in a Map so lookups by id never touch Object.prototype.
  const PRODUCTS = new Map();
  for (const p of RAW_PRODUCTS) {
    if (!p || !ID_RE.test(p.id) || PRODUCTS.has(p.id)) continue;
    const price = Number(p.price);
    if (!Number.isFinite(price) || price < 0) continue;
    PRODUCTS.set(p.id, Object.freeze({
      id: p.id,
      name: String(p.name || "").slice(0, 80),
      category: CATEGORY_IDS.has(p.category) ? p.category : "all",
      price,
      specs: String(p.specs || "").slice(0, 120),
      stock: p.stock !== false,
      badge: p.badge ? String(p.badge).slice(0, 20) : "",
      image: IMG_RE.test(p.image || "") ? p.image : "",
    }));
  }

  // ---------- Line icons (static, authored here) ----------
  const ring = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const ICONS = {
    audio: ["M50 124 V100 a50 50 0 0 1 100 0 V124", "M38 122 a10 10 0 0 1 10 -10 H66 V160 H48 a10 10 0 0 1 -10 -10 Z", "M162 122 a10 10 0 0 0 -10 -10 H134 V160 H152 a10 10 0 0 0 10 -10 Z"],
    phones: ["M76 28 H124 a14 14 0 0 1 14 14 V158 a14 14 0 0 1 -14 14 H76 a14 14 0 0 1 -14 -14 V42 a14 14 0 0 1 14 -14 Z", "M90 42 H110", "M92 156 H108"],
    watches: ["M80 62 H120 a20 20 0 0 1 20 20 V122 a20 20 0 0 1 -20 20 H80 a20 20 0 0 1 -20 -20 V82 a20 20 0 0 1 20 -20 Z", "M78 62 V28 H122 V62", "M78 142 V172 H122 V142", "M100 102 V82", "M100 102 L114 110"],
    computers: ["M44 136 V56 a6 6 0 0 1 6 -6 H150 a6 6 0 0 1 6 6 V136", "M24 136 H176 L166 152 H34 Z", "M88 144 H112"],
    gaming: ["M60 76 H140 C166 76 182 128 170 146 C162 160 146 156 136 140 L128 128 H72 L64 140 C54 156 38 160 30 146 C18 128 34 76 60 76 Z", "M58 102 H82", "M70 90 V114", ring(128, 98, 5), ring(142, 112, 5)],
    power: ["M112 24 L60 112 H98 L88 176 L140 88 H102 Z"],
  };
  const SVG_NS = "http://www.w3.org/2000/svg";

  function iconSvg(category, className) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 200 200");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", className);
    for (const d of ICONS[category] || ICONS.power) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    }
    return svg;
  }

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const fmt = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
  const money = (n) => `${fmt.format(n)} ${currency}`.trim();

  function el(tag, attrs = {}, text) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Arabic-aware normalisation so "اساور" finds "أساور" and "ساعه" finds "ساعة".
  function normalize(s) {
    return String(s)
      .toLowerCase()
      .replace(/[ً-ٰٟـ]/g, "")
      .replace(/[إأآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .trim();
  }

  let toastTimer;
  function toast(msg) {
    const t = $(".toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // ---------- Store text and links ----------
  for (const node of $$("[data-store]")) {
    const key = node.dataset.store;
    if (["name", "tagline", "delivery"].includes(key)) node.textContent = String(CONFIG[key] || "");
  }
  if (CONFIG.name) document.title = `${CONFIG.name}، متجر إلكترونيات`;

  for (const a of $$('[data-link="instagram"]')) {
    if (instagram) a.href = `https://www.instagram.com/${encodeURIComponent(instagram)}/`;
    else a.hidden = true;
  }

  // ---------- Hero: one orchestrated drawing loop ----------
  const heroOrder = ["audio", "phones", "watches", "computers", "gaming", "power"];
  const heroGroup = $(".device-paths");
  const heroLabel = $(".device-label");

  function drawHero(category) {
    heroGroup.replaceChildren();
    for (const d of ICONS[category]) {
      const p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", d);
      heroGroup.appendChild(p);
    }
    heroLabel.textContent = (CATEGORIES.find((c) => c.id === category) || {}).label || "";
    if (reduceMotion) return;
    $$("path", heroGroup).forEach((p, i) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.animate(
        [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
        { duration: 1400, delay: i * 160, easing: "cubic-bezier(.6,0,.2,1)", fill: "both" }
      );
    });
    heroLabel.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 500, delay: 700, fill: "both", easing: "ease-out" });
  }

  let heroIndex = 0;
  drawHero(heroOrder[0]);
  if (!reduceMotion) {
    setInterval(() => {
      if (document.hidden) return;
      heroIndex = (heroIndex + 1) % heroOrder.length;
      drawHero(heroOrder[heroIndex]);
    }, 3600);
  }

  // ---------- Catalogue ----------
  const grid = $("#grid");
  const filters = $(".filters");
  const search = $("#search");
  const note = $(".result-note");
  let activeCategory = "all";

  for (const c of CATEGORIES) {
    const b = el("button", { type: "button", "data-cat": c.id, "aria-pressed": String(c.id === "all") }, c.label);
    filters.appendChild(b);
  }
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-cat]");
    if (!b || !CATEGORY_IDS.has(b.dataset.cat)) return;
    activeCategory = b.dataset.cat;
    $$("button", filters).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    renderGrid();
  });
  search.addEventListener("input", renderGrid);

  function productCard(p) {
    const li = el("li", { class: "card" + (p.stock ? "" : " is-out") });
    const visual = el("div", { class: "card-visual" });
    if (p.image) {
      const img = el("img", { src: p.image, alt: p.name, loading: "lazy", decoding: "async", width: "400", height: "300" });
      visual.appendChild(img);
    } else {
      visual.appendChild(iconSvg(p.category, "card-icon"));
    }
    if (p.badge) visual.appendChild(el("span", { class: "badge" }, p.badge));
    li.appendChild(visual);

    const body = el("div", { class: "card-body" });
    body.appendChild(el("h3", {}, p.name));
    body.appendChild(el("p", { class: "specs" }, p.specs));
    const foot = el("div", { class: "card-foot" });
    foot.appendChild(el("p", { class: "price" }, money(p.price)));
    const btn = el("button", { type: "button", class: "add", "data-id": p.id }, p.stock ? "أضف للطلب" : "نفدت الكمية");
    if (!p.stock) btn.disabled = true;
    foot.appendChild(btn);
    body.appendChild(foot);
    li.appendChild(body);
    return li;
  }

  function renderGrid() {
    const q = normalize(search.value.slice(0, 60));
    const list = [...PRODUCTS.values()].filter((p) =>
      (activeCategory === "all" || p.category === activeCategory) &&
      (!q || normalize(`${p.name} ${p.specs}`).includes(q))
    );
    grid.replaceChildren(...list.map(productCard));
    note.textContent = list.length ? "" : "لا توجد منتجات بهذا الاسم. جرّب كلمة أقصر أو اختر قسماً آخر.";
  }

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("button.add");
    if (!btn || btn.disabled) return;
    const p = PRODUCTS.get(btn.dataset.id);
    if (!p) return;
    addToCart(p.id);
    btn.textContent = "أُضيف ✓";
    btn.classList.add("added");
    setTimeout(() => { btn.textContent = "أضف للطلب"; btn.classList.remove("added"); }, 1400);
  });

  // ---------- Cart ----------
  const cart = new Map();

  function loadCart() {
    let data;
    try { data = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch { data = []; }
    if (!Array.isArray(data)) return;
    for (const entry of data.slice(0, 100)) {
      if (!Array.isArray(entry)) continue;
      const [id, qty] = entry;
      const p = PRODUCTS.get(id);
      const n = Math.floor(Number(qty));
      if (p && p.stock && n >= 1) cart.set(id, Math.min(n, MAX_QTY));
    }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify([...cart])); } catch { /* storage full or blocked */ }
  }

  function addToCart(id) {
    cart.set(id, Math.min((cart.get(id) || 0) + 1, MAX_QTY));
    saveCart();
    renderCart();
    const count = $(".cart-count");
    if (!reduceMotion) count.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.3,1.6,.5,1)" });
    toast("أُضيف إلى طلبك");
  }

  function setQty(id, qty) {
    if (!PRODUCTS.has(id)) return;
    if (qty <= 0) cart.delete(id);
    else cart.set(id, Math.min(qty, MAX_QTY));
    saveCart();
    renderCart();
  }

  function cartTotal() {
    let sum = 0;
    for (const [id, qty] of cart) sum += PRODUCTS.get(id).price * qty;
    return sum;
  }

  function orderText() {
    const lines = ["مرحباً، أريد طلب:"];
    for (const [id, qty] of cart) {
      const p = PRODUCTS.get(id);
      lines.push(`- ${p.name} × ${qty} = ${money(p.price * qty)}`);
    }
    lines.push(`المجموع: ${money(cartTotal())}`);
    return lines.join("\n");
  }

  const cartList = $(".cart-list");
  const waBtn = $('[data-order="whatsapp"]');
  const igBtn = $('[data-order="instagram"]');
  if (!whatsapp) waBtn.hidden = true;
  if (!instagram) igBtn.hidden = true;

  function renderCart() {
    let count = 0;
    const items = [];
    for (const [id, qty] of cart) {
      const p = PRODUCTS.get(id);
      count += qty;
      const li = el("li", { class: "cart-item" });
      const info = el("div", { class: "cart-info" });
      info.appendChild(el("p", { class: "cart-name" }, p.name));
      info.appendChild(el("p", { class: "cart-price" }, money(p.price * qty)));
      const stepper = el("div", { class: "stepper", role: "group", "aria-label": `كمية ${p.name}` });
      stepper.appendChild(el("button", { type: "button", "data-step": "-1", "data-id": id, "aria-label": "إنقاص" }, "−"));
      stepper.appendChild(el("output", {}, String(qty)));
      stepper.appendChild(el("button", { type: "button", "data-step": "1", "data-id": id, "aria-label": "زيادة" }, "+"));
      li.append(info, stepper);
      items.push(li);
    }
    cartList.replaceChildren(...items);
    $(".cart-count").textContent = String(count);
    $(".cart-total strong").textContent = money(cartTotal());
    const empty = cart.size === 0;
    $(".cart-empty").hidden = !empty;
    $(".cart-foot").hidden = empty;
    if (whatsapp && !empty) {
      waBtn.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(orderText())}`;
    }
  }

  cartList.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-step]");
    if (!b) return;
    const id = b.dataset.id;
    setQty(id, (cart.get(id) || 0) + Number(b.dataset.step));
  });

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const ta = el("textarea", { readonly: "", class: "visually-hidden" });
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }

  igBtn.addEventListener("click", async () => {
    if (!instagram || cart.size === 0) return;
    const ok = await copyText(orderText());
    $(".cart-hint").textContent = ok
      ? "نُسخ الطلب. الصقه في المحادثة وأرسله."
      : "لم يُنسخ الطلب تلقائياً. اكتب أسماء المنتجات في المحادثة.";
    window.open(`https://ig.me/m/${encodeURIComponent(instagram)}`, "_blank", "noopener,noreferrer");
  });

  const dialog = $("#cart");
  $(".cart-btn").addEventListener("click", () => { $(".cart-hint").textContent = ""; dialog.showModal(); });
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-close]")) dialog.close();
  });

  loadCart();
  renderGrid();
  renderCart();
})();
