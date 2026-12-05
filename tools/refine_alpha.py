"""Clears leftover background inside a cutout's outline: pixels that look like the
poster ground (unsaturated, close to its tone, smooth) and touch the transparent area
become transparent too.
usage: python3 -I tools/refine_alpha.py IN OUT tone tol grad [band]
band limits clearing to pixels within that many px of the existing edge."""
import sys
import numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
tone, tol, grad_t = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
im = Image.open(src).convert("RGBA")
a = np.asarray(im).astype(np.float32)
rgb, alpha = a[..., :3], a[..., 3]
lum = np.asarray(im.convert("RGB").filter(ImageFilter.GaussianBlur(1)).convert("L")).astype(np.float32)
sat = rgb.max(axis=2) - rgb.min(axis=2)
g = np.zeros_like(lum)
g[:, 1:] = np.abs(np.diff(lum, axis=1)); g[1:, :] = np.maximum(g[1:, :], np.abs(np.diff(lum, axis=0)))
cand = (sat < 12) & (np.abs(lum - tone) < tol) & (g < grad_t)
clear = alpha < 128
band = int(sys.argv[6]) if len(sys.argv) > 6 else 0
zone = np.ones_like(clear)
if band:
    zone = clear.copy()
    for _ in range(band):
        z = zone.copy(); z[1:, :] |= zone[:-1, :]; z[:-1, :] |= zone[1:, :]; z[:, 1:] |= zone[:, :-1]; z[:, :-1] |= zone[:, 1:]; zone = z
while True:
    grown = clear.copy()
    grown[1:, :] |= clear[:-1, :]; grown[:-1, :] |= clear[1:, :]
    grown[:, 1:] |= clear[:, :-1]; grown[:, :-1] |= clear[:, 1:]
    grown &= ((cand & zone) | clear)
    if (grown == clear).all(): break
    clear = grown
m = Image.fromarray(((~clear) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
new_alpha = np.minimum(alpha, np.asarray(m).astype(np.float32))
res = np.dstack([rgb, new_alpha]).astype(np.uint8)
Image.fromarray(res, "RGBA").save(out, "WEBP", quality=85, method=6)
print(out, f"cleared {(clear & (alpha >= 128)).sum()} px")
