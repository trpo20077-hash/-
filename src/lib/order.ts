import { z } from "zod";
import { PRODUCTS, WHATSAPP_INTL } from "./catalog";
import { iqd } from "./format";

export const GOVERNORATES = [
  "بغداد", "البصرة", "نينوى", "أربيل", "النجف", "كربلاء", "ذي قار", "بابل", "الأنبار",
  "ديالى", "كركوك", "صلاح الدين", "واسط", "ميسان", "المثنى", "القادسية", "دهوك", "السليمانية",
] as const;

// Arabic-Indic digits are converted before validation so "٠٧٨..." is accepted.
export function toLatinDigits(s: string) {
  return s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

const text = (min: number, max: number, msg: string) =>
  z.string().trim().min(min, msg).max(max, `الحد الأعلى ${max} حرف`)
    // no control characters or angle brackets in free text
    .refine((v) => !/[<>\u0000-\u001F\u007F]/.test(v), "يحتوي على رموز غير مسموحة");

export const checkoutSchema = z.object({
  name: text(2, 60, "اكتب اسمك الكامل"),
  phone: z.string().transform((v) => toLatinDigits(v).replace(/[\s-]/g, ""))
    .refine((v) => /^07[3-9]\d{8}$/.test(v), "رقم الهاتف يبدأ بـ 07 ويتكون من 11 رقم"),
  governorate: z.enum(GOVERNORATES, { message: "اختر المحافظة" }),
  area: text(2, 60, "اكتب المنطقة أو الحي"),
  landmark: text(2, 100, "اكتب أقرب نقطة دالة"),
  notes: text(0, 300, "").optional().default(""),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export type CartLine = { slug: string; qty: number };
export const MAX_QTY = 10;

/** Rebuild lines from storage against the catalogue; prices always come from the catalogue. */
export function sanitizeCart(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  const out = new Map<string, number>();
  for (const item of raw.slice(0, 50)) {
    if (!item || typeof item !== "object") continue;
    const { slug, qty } = item as Record<string, unknown>;
    if (typeof slug !== "string") continue;
    const p = PRODUCTS.find((x) => x.slug === slug);
    const n = Math.floor(Number(qty));
    if (!p || p.price === null || !Number.isFinite(n) || n < 1) continue;
    out.set(slug, Math.min(n, MAX_QTY));
  }
  return [...out].map(([slug, qty]) => ({ slug, qty }));
}

export function priced(lines: CartLine[]) {
  const items = lines.flatMap((l) => {
    const p = PRODUCTS.find((x) => x.slug === l.slug);
    return p && p.price !== null ? [{ product: p, qty: l.qty, total: p.price * l.qty }] : [];
  });
  return { items, total: items.reduce((s, i) => s + i.total, 0), count: items.reduce((s, i) => s + i.qty, 0) };
}

export function newOrderId() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const r = crypto.getRandomValues(new Uint32Array(1))[0] % 100000;
  return `TF-${ymd}-${String(r).padStart(5, "0")}`;
}
export const ORDER_ID_RE = /^TF-\d{6}-\d{5}$/;

export type StoredOrder = { id: string; createdAt: string; customer: CheckoutInput; lines: CartLine[] };

export function orderMessage(o: StoredOrder) {
  const { items, total } = priced(o.lines);
  const c = o.customer;
  return [
    `طلب جديد من موقع TechFone`,
    `رقم الطلب: ${o.id}`,
    ``,
    ...items.map((i) => `• ${i.product.model} × ${i.qty} = ${iqd(i.total)}`),
    `المجموع: ${iqd(total)} (الدفع عند الاستلام)`,
    ``,
    `الاسم: ${c.name}`,
    `الهاتف: ${c.phone}`,
    `العنوان: ${c.governorate}، ${c.area}، قرب ${c.landmark}`,
    c.notes ? `ملاحظات: ${c.notes}` : "",
  ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n").trim();
}

export const whatsappLink = (message: string) =>
  `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(message)}`;
