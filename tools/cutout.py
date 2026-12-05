"""Replace a product photo's studio background (and faint watermark letters) with the
site background #EFEFED. Flood-fills from the crop border across smooth, unsaturated,
light pixels, so the product itself (bounded by edges) is kept.

usage: python3 -I tools/cutout.py SRC OUT x0 y0 x1 y1 [grad] [vmin] [size]
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = map(int, sys.argv[3:7])
grad_t = float(sys.argv[7]) if len(sys.argv) > 7 else 7
vmin = float(sys.argv[8]) if len(sys.argv) > 8 else 190
size = int(sys.argv[9]) if len(sys.argv) > 9 else 1200
BG = np.array([239, 239, 237], dtype=np.float32)

im = Image.open(src).convert("RGB").crop((x0, y0, x1, y1))
a = np.asarray(im).astype(np.float32)
blur = np.asarray(im.filter(ImageFilter.GaussianBlur(1))).astype(np.float32)
lum = blur.mean(axis=2)
sat = a.max(axis=2) - a.min(axis=2)

g = np.zeros_like(lum)
g[:, 1:] = np.maximum(g[:, 1:], np.abs(lum[:, 1:] - lum[:, :-1]))
g[:, :-1] = np.maximum(g[:, :-1], np.abs(lum[:, 1:] - lum[:, :-1]))
g[1:, :] = np.maximum(g[1:, :], np.abs(lum[1:, :] - lum[:-1, :]))
g[:-1, :] = np.maximum(g[:-1, :], np.abs(lum[1:, :] - lum[:-1, :]))

cand = (sat < 14) & (lum > vmin) & (g < grad_t)
mask = np.zeros_like(cand)
mask[0, :] = cand[0, :]; mask[-1, :] = cand[-1, :]; mask[:, 0] = cand[:, 0]; mask[:, -1] = cand[:, -1]
while True:
    grown = mask.copy()
    grown[1:, :] |= mask[:-1, :]; grown[:-1, :] |= mask[1:, :]
    grown[:, 1:] |= mask[:, :-1]; grown[:, :-1] |= mask[:, 1:]
    grown &= cand
    if (grown == mask).all():
        break
    mask = grown

# close pinholes, then feather the edge so the product sits softly on the new ground
m = Image.fromarray((mask * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
alpha = (np.asarray(m).astype(np.float32) / 255.0)[..., None]
res = a * (1 - alpha) + BG * alpha

alpha_out = os.environ.get("ALPHA_OUT")
if alpha_out:
    keep = Image.fromarray(((1 - alpha[..., 0]) * 255).astype(np.uint8))
    rgba = im.copy(); rgba.putalpha(keep)
    bb = keep.getbbox(); rgba = rgba.crop(bb)
    rgba.save(alpha_out, "WEBP", quality=85, method=6)
    print("alpha", alpha_out, rgba.size, "bbox", bb)
img = Image.fromarray(res.clip(0, 255).astype(np.uint8))

# pad to a square canvas on the site background
w, h = img.size
side = max(w, h)
canvas = Image.new("RGB", (side, side), tuple(int(c) for c in BG))
canvas.paste(img, ((side - w) // 2, (side - h) // 2))
canvas = canvas.resize((size, size), Image.LANCZOS)
canvas.save(out, "WEBP", quality=82, method=6)
print(out, canvas.size, f"bg {mask.mean():.0%}")
