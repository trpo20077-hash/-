"""Put a product from a poster onto the site background #EFEFED.
The product is found as the convex hull of pixels that match a predicate
(bright: whites above a level; dark: dark or saturated pixels). Everything
outside the hull, including watermark letters and the floor shadow, becomes
background; inside the hull the old background is shifted to the new tone.

usage: python3 -I tools/cutout_hull.py SRC OUT x0 y0 x1 y1 MODE [size]
MODE: bright | dark
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = map(int, sys.argv[3:7])
mode = sys.argv[7]
size = int(sys.argv[8]) if len(sys.argv) > 8 else 1200
BG = np.array([239, 239, 237], dtype=np.float32)

im = Image.open(src).convert("RGB").crop((x0, y0, x1, y1))
a = np.asarray(im).astype(np.float32)
lum = a.mean(axis=2)
sat = a.max(axis=2) - a.min(axis=2)
pred = (lum > 246) if mode == "bright" else ((lum < 110) | (sat > 70))

# drop isolated specks: keep pixels whose 5x5 neighbourhood is mostly product
pm = Image.fromarray((pred * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
ys, xs = np.nonzero(np.asarray(pm) > 0)
pts = sorted(set(zip((xs // 2 * 2).tolist(), (ys // 2 * 2).tolist())))

def cross(o, p, q):
    return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
lower, upper = [], []
for p in pts:
    while len(lower) >= 2 and cross(lower[-2], lower[-1], p) <= 0:
        lower.pop()
    lower.append(p)
for p in reversed(pts):
    while len(upper) >= 2 and cross(upper[-2], upper[-1], p) <= 0:
        upper.pop()
    upper.append(p)
hull = lower[:-1] + upper[:-1]

hm = Image.new("L", im.size, 0)
ImageDraw.Draw(hm).polygon(hull, fill=255)
hm = hm.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3))
inside = (np.asarray(hm).astype(np.float32) / 255.0)[..., None]

corner = np.median(np.concatenate([a[:20, :20].reshape(-1, 3), a[:20, -20:].reshape(-1, 3)]), axis=0)
shifted = np.clip(a + (BG - corner), 0, 255)
res = shifted * inside + BG * (1 - inside)
alpha_out = os.environ.get("ALPHA_OUT")
if alpha_out:
    keep = Image.fromarray((inside[..., 0] * 255).astype(np.uint8))
    rgba = Image.fromarray(shifted.astype(np.uint8)); rgba.putalpha(keep)
    rgba.crop(keep.getbbox()).save(alpha_out, "WEBP", quality=85, method=6)
    print("alpha", alpha_out)
img = Image.fromarray(res.astype(np.uint8))

w, h = img.size
side = max(w, h)
canvas = Image.new("RGB", (side, side), tuple(int(c) for c in BG))
canvas.paste(img, ((side - w) // 2, (side - h) // 2))
canvas.resize((size, size), Image.LANCZOS).save(out, "WEBP", quality=82, method=6)
print(out, "hull points", len(hull))
