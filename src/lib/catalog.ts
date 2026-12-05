export type CategoryId =
  | "audio" | "chargers" | "powerbanks" | "gaming"
  | "pens" | "watches" | "care" | "car";

export type IconName =
  | "battery" | "bluetooth" | "noise" | "driver" | "link" | "bolt" | "ports"
  | "cable" | "screen" | "magnet" | "snow" | "fan" | "pen" | "palm" | "water"
  | "modes" | "rotate" | "shield" | "watch" | "drop" | "gift" | "gamepad" | "usb";

export type Spec = { icon: IconName; value: string; label: string };

export type Product = {
  slug: string;
  name: string;
  model: string;
  brand: string;
  category: CategoryId;
  /** Iraqi dinar; null when the price is not set yet */
  price: number | null;
  word: string;
  summary: string;
  specs: Spec[];
  image?: string;
  /** true when the photo shows a sibling model, not this exact one */
  imageIsReference?: boolean;
  bestSeller?: boolean;
};

export const CATEGORIES: { id: CategoryId; name: string; word: string; image?: string }[] = [
  { id: "audio", name: "الصوت", word: "SOUND", image: "/products/honor-x7-active.webp" },
  { id: "chargers", name: "الشواحن والكيبلات", word: "POWER" },
  { id: "powerbanks", name: "الباور بانك", word: "HOCO", image: "/products/hoco-j121.webp" },
  { id: "gaming", name: "التبريد والألعاب", word: "COOL", image: "/products/cool-down-p70.webp" },
  { id: "pens", name: "الأقلام", word: "STYLUS", image: "/products/stylus.webp" },
  { id: "watches", name: "الساعات", word: "WATCH" },
  { id: "care", name: "العناية الشخصية", word: "CARE", image: "/products/water-flosser.webp" },
  { id: "car", name: "السيارة والمنزل", word: "DRIVE" },
];

export const PRODUCTS: Product[] = [
  {
    slug: "honor-earbuds-x7-lite", name: "إيربود هونر بعزل تام", model: "HONOR Earbuds X7 Lite", brand: "HONOR",
    category: "audio", price: 27000, word: "HONOR", bestSeller: true,
    summary: "عزل ضوضاء نشط يسكّت الشارع والمولدة، وبطارية تكفيك أسبوع استخدام عادي.",
    specs: [
      { icon: "noise", value: "ANC", label: "عزل ضوضاء نشط" },
      { icon: "battery", value: "38 ساعة", label: "مع العلبة" },
      { icon: "bluetooth", value: "5.4", label: "بلوتوث" },
    ],
    image: "/products/honor-x7-active.webp", imageIsReference: true,
  },
  {
    slug: "honor-earbuds-x7-active", name: "إيربود هونر ربل", model: "HONOR Earbuds X7 Active", brand: "HONOR",
    category: "audio", price: 48000, word: "HONOR", bestSeller: true,
    summary: "محرك 12.4 ملم بصوت ممتلئ، ويبقى متصلاً بالموبايل واللابتوب بنفس الوقت.",
    specs: [
      { icon: "driver", value: "12.4 ملم", label: "محرك ديناميكي" },
      { icon: "link", value: "جهازين", label: "اتصال متزامن" },
      { icon: "battery", value: "38 ساعة", label: "عمر البطارية" },
    ],
    image: "/products/honor-x7-active.webp",
  },
  {
    slug: "samsung-65w", name: "شاحن سامسونج الأصلي 65W", model: "Samsung 65W PD", brand: "SAMSUNG",
    category: "chargers", price: 30000, word: "SAMSUNG", bestSeller: true,
    summary: "ثلاث منافذ تشحن الموبايل والتابلت واللابتوب من راس واحد.",
    specs: [
      { icon: "bolt", value: "65W", label: "قدرة كلية" },
      { icon: "ports", value: "3 منافذ", label: "شحن متعدد" },
      { icon: "usb", value: "PD", label: "Power Delivery" },
    ],
  },
  {
    slug: "samsung-45w", name: "شاحن سامسونج الأصلي 45W", model: "Samsung 45W USB-C", brand: "SAMSUNG",
    category: "chargers", price: 25000, word: "SAMSUNG",
    summary: "شحن فائق السرعة لأجهزة Galaxy بتيار 5A عبر منفذ USB-C.",
    specs: [
      { icon: "bolt", value: "45W", label: "Super Fast 2.0" },
      { icon: "usb", value: "USB-C", label: "منفذ واحد" },
      { icon: "cable", value: "5A", label: "تيار الشحن" },
    ],
  },
  {
    slug: "anker-33w-iphone", name: "شاحن آيفون من أنكر 33W", model: "Anker 33W + Cable 3ft", brand: "ANKER",
    category: "chargers", price: 30000, word: "ANKER", bestSeller: true,
    summary: "يشحن الآيفون من صفر إلى 50% بحدود نص ساعة، ويجي وياه كيبل 3 قدم.",
    specs: [
      { icon: "bolt", value: "33W", label: "شحن سريع" },
      { icon: "cable", value: "3 قدم", label: "كيبل مرفق" },
      { icon: "shield", value: "أصلي", label: "أنكر" },
    ],
  },
  {
    slug: "infinix-68w-gan", name: "شاحن إنفنكس وكالة 68W GaN", model: "Infinix 68W GaN", brand: "INFINIX",
    category: "chargers", price: 17000, word: "INFINIX",
    summary: "تقنية GaN تخلي الشاحن صغير وبارد، ووياه كيبل مضفّر 100W هدية.",
    specs: [
      { icon: "bolt", value: "68W", label: "GaN" },
      { icon: "gift", value: "100W", label: "كيبل مضفّر مجاناً" },
      { icon: "shield", value: "وكالة", label: "منشأ أصلي" },
    ],
  },
  {
    slug: "xiaomi-chargers", name: "شواحن شاومي الأصلية", model: "Xiaomi 33W / 67W / 90W / 120W", brand: "XIAOMI",
    category: "chargers", price: null, word: "XIAOMI",
    summary: "لأجهزة Mi وRedmi وPOCO. اختر القدرة المناسبة لجهازك.",
    specs: [
      { icon: "bolt", value: "33 إلى 120W", label: "أربع قدرات" },
      { icon: "shield", value: "أصلي", label: "شاومي" },
      { icon: "usb", value: "HyperCharge", label: "حسب الجهاز" },
    ],
  },
  {
    slug: "anker-usb-a-to-c", name: "كيبل أنكر USB-A إلى Type-C", model: "Anker USB-A to USB-C", brand: "ANKER",
    category: "chargers", price: null, word: "ANKER",
    summary: "كيبل متين لشحن ونقل البيانات من أي شاحن أو لابتوب بمنفذ USB-A.",
    specs: [
      { icon: "cable", value: "من A إلى C", label: "اتجاه التوصيل" },
      { icon: "shield", value: "أنكر", label: "أصلي" },
      { icon: "bolt", value: "شحن سريع", label: "يدعم" },
    ],
  },
  {
    slug: "acefast-otg", name: "محوّل OTG من Acefast", model: "Acefast USB-A to Type-C OTG", brand: "ACEFAST",
    category: "chargers", price: null, word: "ACEFAST",
    summary: "اربط فلاشة أو ماوس أو كيبورد بموبايلك مباشرة.",
    specs: [
      { icon: "usb", value: "USB 3.0", label: "نقل سريع" },
      { icon: "cable", value: "من A إلى C", label: "محوّل" },
      { icon: "shield", value: "Acefast", label: "علامة أصلية" },
    ],
  },
  {
    slug: "hoco-j121", name: "باور بانك 10,000mAh شحن سريع", model: "HOCO J121 22.5W+PD20W", brand: "HOCO",
    category: "powerbanks", price: 20000, word: "HOCO", bestSeller: true,
    summary: "خفيف بالجيب، يشحن الآيفون مرتين، وشاشته تعرض النسبة بالضبط.",
    specs: [
      { icon: "battery", value: "10,000mAh", label: "السعة" },
      { icon: "bolt", value: "22.5W", label: "QC 3.0" },
      { icon: "screen", value: "LED", label: "شاشة رقمية" },
      { icon: "ports", value: "3 مخارج", label: "شحن" },
    ],
    image: "/products/hoco-j121.webp",
  },
  {
    slug: "hoco-j101b", name: "باور بانك 30,000mAh", model: "HOCO J101B 22.5W", brand: "HOCO",
    category: "powerbanks", price: 27000, word: "HOCO",
    summary: "للسفر وانقطاع الكهرباء: يشحن الموبايل ست مرات تقريباً.",
    specs: [
      { icon: "battery", value: "30,000mAh", label: "السعة" },
      { icon: "bolt", value: "22.5W", label: "شحن سريع" },
      { icon: "ports", value: "2 + 3", label: "مدخلين وثلاث مخارج" },
    ],
    image: "/products/hoco-j121.webp", imageIsReference: true,
  },
  {
    slug: "hoco-q46", name: "باور لاسلكي مغناطيسي مع محفظة", model: "HOCO Q46 5000mAh 20W", brand: "HOCO",
    category: "powerbanks", price: 28000, word: "HOCO",
    summary: "يلزق بظهر الآيفون ويشحنه، وبيه محفظة لبطاقاتك.",
    specs: [
      { icon: "magnet", value: "مغناطيسي", label: "شحن لاسلكي" },
      { icon: "battery", value: "5000mAh", label: "السعة" },
      { icon: "bolt", value: "20W", label: "شحن سلكي" },
    ],
  },
  {
    slug: "cool-down-p70", name: "فريز موبايل ثلج", model: "COOL DOWN P70", brand: "COOL DOWN",
    category: "gaming", price: 20000, word: "FREEZ", bestSeller: true,
    summary: "يبرّد الموبايل بثواني أثناء ببجي والشحن، ويثبت بالمغناطيس.",
    specs: [
      { icon: "snow", value: "أشباه موصلات", label: "تقنية تبريد" },
      { icon: "magnet", value: "مغناطيسي", label: "تثبيت قوي" },
      { icon: "fan", value: "هادئ", label: "تبريد سريع" },
    ],
    image: "/products/cool-down-p70.webp",
  },
  {
    slug: "memo-cx07", name: "فريز ميمو ثلج", model: "MEMO CX07", brand: "MEMO",
    category: "gaming", price: 20000, word: "MEMO",
    summary: "مبرّد ميمو بتبريد سريع للجلسات الطويلة.",
    specs: [
      { icon: "snow", value: "تبريد سريع", label: "أشباه موصلات" },
      { icon: "fan", value: "هادئ", label: "مروحة" },
      { icon: "magnet", value: "مشبك", label: "تثبيت" },
    ],
    image: "/products/cool-down-p70.webp", imageIsReference: true,
  },
  {
    slug: "bluetooth-gamepad", name: "جوستك بلوتوث", model: "Bluetooth 5.0 Gamepad", brand: "GAMEPAD",
    category: "gaming", price: 27000, word: "GAME",
    summary: "يشتغل على البلي والموبايل واللابتوب بدون أسلاك.",
    specs: [
      { icon: "bluetooth", value: "5.0", label: "بلوتوث" },
      { icon: "gamepad", value: "3 أجهزة", label: "بلي، موبايل، لابتوب" },
      { icon: "battery", value: "قابل للشحن", label: "بطارية" },
    ],
  },
  {
    slug: "joker-stylus", name: "قلم جوكر", model: "JOKER Stylus", brand: "JOKER",
    category: "pens", price: 12000, word: "JOKER",
    summary: "للهاتف والآيباد وأي شاشة لمس. رسم وكتابة بدقة.",
    specs: [
      { icon: "pen", value: "كل الشاشات", label: "توافق" },
      { icon: "battery", value: "قابل للشحن", label: "بطارية" },
      { icon: "palm", value: "رأس دقيق", label: "كتابة ورسم" },
    ],
    image: "/products/stylus.webp", imageIsReference: true,
  },
  {
    slug: "remax-ap08", name: "قلم ريماكس", model: "REMAX Stylus AP08", brand: "REMAX",
    category: "pens", price: 23000, word: "REMAX", bestSeller: true,
    summary: "ترفع يدك على الشاشة وتكتب براحتك: يتجاهل راحة اليد ويلتقط أخف لمسة.",
    specs: [
      { icon: "palm", value: "رفض راحة اليد", label: "Palm rejection" },
      { icon: "pen", value: "حساسية عالية", label: "للآيباد" },
      { icon: "battery", value: "USB-C", label: "شحن" },
    ],
    image: "/products/stylus.webp",
  },
  {
    slug: "realme-watch-5", name: "ساعة ريلمي", model: "REALME WATCH 5", brand: "REALME",
    category: "watches", price: 80000, word: "REALME",
    summary: "شاشة 1.8 بوصة واضحة بالشمس، وبطارية عشرة أيام.",
    specs: [
      { icon: "watch", value: "1.8 بوصة", label: "الشاشة" },
      { icon: "battery", value: "10 أيام", label: "البطارية" },
      { icon: "drop", value: "5ATM", label: "مقاومة الماء" },
    ],
  },
  {
    slug: "water-flosser", name: "خيط مائي متعدد الرؤوس", model: "Portable Oral Irrigator", brand: "ORAL CARE",
    category: "care", price: 13000, word: "WATER FLOSSER", bestSeller: true,
    summary: "رذاذ ماء ينظف بين الأسنان واللثة أحسن من الخيط العادي. خزانه شفاف ويشحن USB.",
    specs: [
      { icon: "modes", value: "3 أوضاع", label: "قوة الرذاذ" },
      { icon: "water", value: "خزان شفاف", label: "تشوف كمية الماء" },
      { icon: "drop", value: "رؤوس متعددة", label: "للعائلة" },
    ],
    image: "/products/water-flosser.webp",
  },
  {
    slug: "hoco-hp38", name: "ماكنة شعر الأنف", model: "HOCO HP38", brand: "HOCO",
    category: "care", price: null, word: "HOCO",
    summary: "ماكنة صغيرة بالبطارية، آمنة وسهلة التنظيف.",
    specs: [
      { icon: "battery", value: "بالبطارية", label: "تشغيل" },
      { icon: "shield", value: "شفرة آمنة", label: "بدون جروح" },
      { icon: "water", value: "قابلة للغسل", label: "تنظيف" },
    ],
  },
  {
    slug: "mirror-phone-holder", name: "حامل هاتف على مرآة السيارة", model: "Mirror Phone Holder 360°", brand: "CAR",
    category: "car", price: 5000, word: "DRIVE",
    summary: "يثبت على المرآة الداخلية حتى تبقى الخريطة قدام عينك.",
    specs: [
      { icon: "rotate", value: "360°", label: "دوران كامل" },
      { icon: "link", value: "مفاصل متعددة", label: "زاوية مثالية" },
      { icon: "shield", value: "تثبيت قوي", label: "على الطرق" },
    ],
  },
  {
    slug: "aemax-rp-u195", name: "سيار كهربائي وشاحن 30W", model: "AEMAX RP-U195", brand: "AEMAX",
    category: "car", price: 23000, word: "AEMAX",
    summary: "سيار مع أربع منافذ USB-C، وسلك 1.5 متر، وحماية من ارتفاع التيار.",
    specs: [
      { icon: "bolt", value: "30W", label: "شحن سريع" },
      { icon: "ports", value: "4 منافذ", label: "USB-C" },
      { icon: "shield", value: "حماية", label: "من التيار" },
      { icon: "cable", value: "1.5م", label: "طول السلك" },
    ],
  },
];

export const WHATSAPP_INTL = "9647838133713";
export const WHATSAPP_LOCAL = "07838133713";
export const INSTAGRAM = "techfone.iq";

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const productsIn = (id: CategoryId) => PRODUCTS.filter((p) => p.category === id);
