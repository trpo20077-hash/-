"""Like cutout_hull.py, but the product outline is a hand-traced polygon
(for white products on a white poster, where no colour rule separates them).
Tones are remapped so the poster's background level lands on #EFEFED while
whites stay brighter than the ground.

usage: python3 -I tools/cutout_poly.py SRC OUT x0 y0 x1 y1 BGLEVEL "x,y x,y ..." [size]
(polygon points are in crop coordinates)
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = map(int, sys.argv[3:7])
bg_level = float(sys.argv[7])
poly = [tuple(map(int, p.split(","))) for p in sys.argv[8].split()]
size = int(sys.argv[9]) if len(sys.argv) > 9 else 1200
BG = np.array([239, 239, 237], dtype=np.float32)

im = Image.open(src).convert("RGB").crop((x0, y0, x1, y1))
a = np.asarray(im).astype(np.float32)
hi = 239 + (a - bg_level) * ((255 - 239) / (255 - bg_level))
lo = a * (239 / bg_level)
mapped = np.where(a >= bg_level, hi, lo)

hm = Image.new("L", im.size, 0)
ImageDraw.Draw(hm).polygon(poly, fill=255)
hm = hm.filter(ImageFilter.GaussianBlur(2.5))
inside = (np.asarray(hm).astype(np.float32) / 255.0)[..., None]
res = mapped * inside + BG * (1 - inside)

alpha_out = os.environ.get("ALPHA_OUT")
if alpha_out:
    keep = Image.fromarray((inside[..., 0] * 255).astype(np.uint8))
    rgba = Image.fromarray(np.clip(mapped, 0, 255).astype(np.uint8)); rgba.putalpha(keep)
    rgba = rgba.crop(keep.getbbox())
    rgba.save(alpha_out, "WEBP", quality=85, method=6)
    print("alpha", alpha_out, rgba.size)
img = Image.fromarray(np.clip(res, 0, 255).astype(np.uint8))
w, h = img.size
side = max(w, h)
canvas = Image.new("RGB", (side, side), tuple(int(c) for c in BG))
canvas.paste(img, ((side - w) // 2, (side - h) // 2))
canvas.resize((size, size), Image.LANCZOS).save(out, "WEBP", quality=82, method=6)
print(out)
