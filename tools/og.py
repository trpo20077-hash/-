"""Builds public/og.png (1200x630): the share card for Instagram/WhatsApp links.
usage: python3 -I tools/og.py ARABIC_FONT.ttf"""
import sys
from PIL import Image, ImageDraw, ImageFont

ar = sys.argv[1]
INK, STONE, ORANGE, WHITE, MUTED = (10, 10, 10), (239, 239, 237), (255, 107, 26), (255, 255, 255), (138, 138, 138)
W, H = 1200, 630
img = Image.new("RGB", (W, H), INK)
d = ImageDraw.Draw(img)

# stone product stage on the left (RTL reading starts right, product sits left)
stage = Image.new("RGB", (480, 550), STONE)
sd = ImageDraw.Draw(stage)
giant = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", 128)
for i, word in enumerate(("WATER", "FLOSSER")):
    sd.text((240, 130 + i * 130), word, font=giant, fill=(226, 226, 224), anchor="ma")
mask = Image.new("L", stage.size, 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, 479, 549), radius=14, fill=255)
img.paste(stage, (40, 40), mask)
prod = Image.open("public/products/water-flosser-cut.webp").convert("RGBA")
ph = 500
prod = prod.resize((int(prod.width * ph / prod.height), ph), Image.LANCZOS)
img.paste(prod, (280 - prod.width // 2, 65), prod)

# logo
lat = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Bold.otf", 64)
x = W - 60
# "Tech" white, "Fone" orange with the O drawn as a power symbol
ne_w, f_w, t_w = d.textlength("ne", font=lat), d.textlength("F", font=lat), d.textlength("Tech", font=lat)
o_w = 42
d.text((x - ne_w, 70), "ne", font=lat, fill=ORANGE)
cx, cy, r = x - ne_w - o_w / 2 - 2, 70 + 46, 17
d.arc((cx - r, cy - r, cx + r, cy + r), start=-50, end=230, fill=ORANGE, width=7)
d.line((cx, cy - r - 5, cx, cy - 2), fill=ORANGE, width=7)
d.text((x - ne_w - o_w - 4 - f_w, 70), "F", font=lat, fill=ORANGE)
d.text((x - ne_w - o_w - 4 - f_w - t_w, 70), "Tech", font=lat, fill=WHITE)

h1 = ImageFont.truetype(ar, 54, layout_engine=ImageFont.Layout.RAQM)
body = ImageFont.truetype(ar, 30, layout_engine=ImageFont.Layout.RAQM)
lines = [("إكسسوارات موبايل أصلية", h1, WHITE, 230), ("جودة، فخامة، وأسعار مميزة", body, MUTED, 320), ("توصيل لكافة أنحاء العراق، الدفع عند الاستلام", body, MUTED, 370)]
for text, font, color, y in lines:
    d.text((x, y), text, font=font, fill=color, anchor="ra", direction="rtl", language="ar")
d.text((x, 520), "techfone.iq", font=ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-Medium.otf", 30), fill=ORANGE, anchor="ra")
img.save("public/og.png", optimize=True)
print("public/og.png", img.size)
