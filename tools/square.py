"""Pads a transparent cutout into a square transparent WebP, product filling FILL of the box.
usage: python3 -I tools/square.py CUT OUT [size] [fill]"""
import sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 1200
fill = float(sys.argv[4]) if len(sys.argv) > 4 else 0.84
im = Image.open(src).convert("RGBA")
k = size * fill / max(im.size)
im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
canvas.paste(im, ((size - im.width) // 2, (size - im.height) // 2), im)
canvas.save(out, "WEBP", quality=84, method=6)
print(out)
