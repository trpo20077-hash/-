// قائمة المنتجات. لإضافة منتج انسخ سطراً وغيّر قيمه.
// id: معرّف فريد بالإنجليزية (حروف وأرقام وشرطة)
// category: phones | audio | watches | computers | gaming | power
// image: (اختياري) مسار صورة داخل مجلد images مثل "images/earbuds.jpg"
// stock: true متوفر، false نفد
window.STORE_PRODUCTS = Object.freeze([
  { id: "earbuds-anc", name: "سماعات لاسلكية بعزل الضوضاء", category: "audio", price: 49, specs: "بلوتوث 5.3، بطارية 30 ساعة مع العلبة", stock: true, badge: "الأكثر طلباً" },
  { id: "headphones-pro", name: "سماعة رأس استوديو", category: "audio", price: 89, specs: "عزل نشط، قابلة للطي، 40 ساعة", stock: true },
  { id: "speaker-mini", name: "سماعة محمولة مقاومة للماء", category: "audio", price: 35, specs: "IPX7، صوت 360°، 12 ساعة", stock: true },
  { id: "phone-a5", name: "هاتف ذكي 128 جيجا", category: "phones", price: 219, specs: "شاشة 6.6 بوصة، كاميرا 50 ميغابكسل", stock: true, badge: "جديد" },
  { id: "phone-case", name: "غطاء حماية شفاف مع مغناطيس", category: "phones", price: 12, specs: "يدعم الشحن اللاسلكي، حواف مقوّاة", stock: true },
  { id: "watch-fit", name: "ساعة ذكية رياضية", category: "watches", price: 59, specs: "نبض وأكسجين ونوم، 10 أيام بطارية", stock: true },
  { id: "watch-kids", name: "ساعة أطفال بتحديد الموقع", category: "watches", price: 45, specs: "اتصال وتتبع، زر طوارئ", stock: false },
  { id: "laptop-stand", name: "حامل لابتوب ألمنيوم", category: "computers", price: 25, specs: "6 ارتفاعات، يناسب حتى 17 بوصة", stock: true },
  { id: "keyboard-mech", name: "لوحة مفاتيح ميكانيكية عربي/إنجليزي", category: "computers", price: 55, specs: "إضاءة خلفية، مفاتيح قابلة للتبديل", stock: true },
  { id: "mouse-silent", name: "فأرة لاسلكية صامتة", category: "computers", price: 15, specs: "نقر صامت، شحن USB-C", stock: true },
  { id: "controller", name: "يد تحكم لاسلكية للألعاب", category: "gaming", price: 39, specs: "للجوال والكمبيوتر، اهتزاز مزدوج", stock: true },
  { id: "charger-65", name: "شاحن سريع 65 واط", category: "power", price: 29, specs: "3 منافذ، GaN، يشحن اللابتوب", stock: true, badge: "الأكثر طلباً" },
  { id: "powerbank-20k", name: "باور بانك 20000 ملي أمبير", category: "power", price: 32, specs: "شحن سريع 22.5 واط، منفذين", stock: true },
  { id: "cable-braided", name: "كابل USB-C مضفّر مترين", category: "power", price: 8, specs: "100 واط، نقل بيانات سريع", stock: true },
]);
