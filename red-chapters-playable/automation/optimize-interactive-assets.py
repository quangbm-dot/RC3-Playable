#!/usr/bin/env python3
"""
Size-optimises the images used by the V81 interactive playable (target: whole playable <= ~5 MB).

Writes src/assets/interactive/optimized/:
  <slug>-cover.jpg   (900x1200  JPEG q80)  <- src/assets/cover/<slug>-cover.png
  <slug>-baner.jpg   (1600x400  JPEG q80)  <- src/assets/cover/<slug>-baner.png
  <slug>-custom.jpg  (1200x950  JPEG q78)  <- src/assets/cover/<slug>-custom.png
  endcard-icon.png   (logo, resized, 8-bit palette + alpha) <- src/assets/interactive/icon.png
                       (end-card headline/sub/button are live text now - see EndCard.tsx)
automation/prepare-interactive.cjs swaps data.ts imports to these files when they exist.

Usage:  python automation/optimize-interactive-assets.py [slug]
"""
import os
import sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
COVER = os.path.join(ROOT, "src", "assets", "cover")
INTER = os.path.join(ROOT, "src", "assets", "interactive")
OUT = os.path.join(INTER, "optimized")
slug = sys.argv[1] if len(sys.argv) > 1 else "the-cursed-blood"
os.makedirs(OUT, exist_ok=True)


def kb(p):
    return f"{os.path.getsize(p) // 1024} KB"


def to_jpeg(src, dst, size, q):
    im = Image.open(src).convert("RGB")
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(dst, "JPEG", quality=q, optimize=True, progressive=True)
    print(f"  {os.path.basename(src):36s} {kb(src):>8s} -> {os.path.basename(dst):28s} {kb(dst):>8s}")


def to_palette_png(src, dst, width):
    im = Image.open(src).convert("RGBA")
    h = round(im.height * width / im.width)
    im = im.resize((width, h), Image.LANCZOS)
    # quantise colour but keep the alpha channel (fast octree supports RGBA)
    q = im.quantize(colors=128, method=Image.FASTOCTREE, dither=Image.NONE)
    q.save(dst, "PNG", optimize=True)
    print(f"  {os.path.basename(src):36s} {kb(src):>8s} -> {os.path.basename(dst):28s} {kb(dst):>8s}  ({width}x{h})")


print("Story images:")
to_jpeg(os.path.join(COVER, f"{slug}-cover.png"), os.path.join(OUT, f"{slug}-cover.jpg"), None, 80)
to_jpeg(os.path.join(COVER, f"{slug}-baner.png"), os.path.join(OUT, f"{slug}-baner.jpg"), (1600, 400), 80)
custom = os.path.join(COVER, f"{slug}-custom.png")
if os.path.exists(custom):
    to_jpeg(custom, os.path.join(OUT, f"{slug}-custom.jpg"), None, 78)

header = os.path.join(COVER, f"{slug}-header.png")
if os.path.exists(header):
    print("Type L header banner:")
    to_jpeg(header, os.path.join(OUT, f"{slug}-header.jpg"), (1000, 406), 80)

print("End card:")
to_palette_png(os.path.join(INTER, "icon.png"), os.path.join(OUT, "endcard-icon.png"), 720)
