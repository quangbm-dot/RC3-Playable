#!/usr/bin/env python3
"""
Builds the layered Christmas CTA for ChristmasCtaButton from the design sample, so the tree and
the gift can move on their own:

  src/assets/seasonal/xmas-cta-base-yellow.png   button + snow cap + "CONTINUE READING" (tree/gift removed)
  src/assets/seasonal/xmas-cta-base-red.png      button + snow cap + "Continue"          (tree/gift removed)
  src/assets/seasonal/xmas-tree.png              pine tree cut out of the sample
  src/assets/seasonal/xmas-gift.png              gift box (separate image)

Usage: python automation/make-xmas-cta.py <buttton.png (2 buttons)> <gift.png>
Coordinates below are for the 1774x887 sample (yellow button on top, red one 462 px lower).
"""
import colorsys
import math
import os
import sys
from collections import deque

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(ROOT, "src", "assets", "seasonal")

SAMPLE, GIFT = sys.argv[1], sys.argv[2]
im = Image.open(SAMPLE).convert("RGBA")
px = im.load()

# Layout of the yellow button (sample coords). The red button is the same, DY lower.
CROP = (32, 29, 1740, 377)   # final box (same box as the earlier single-image CTA)
DY = 462
BODY_TOP, BODY_BOT = 150, 376   # button body rows (below the snow cap)
LEFT_END, RIGHT_END = 40, 1735  # body extents hidden under tree / gift
LEFT_CLEAN, RIGHT_CLEAN = 330, 1480  # first clean columns next to tree / gift
REF_COL = 1480                  # clean column used to repaint the hidden ends
CAP_LEFT, CAP_RIGHT = 205, 1640  # snow cap extents under tree / gift
TREE_BOX = (25, 20, 322, 366)
TREE_LINE = ((195, 60), (310, 320))  # right edge of the tree: cap pixels right of it are not tree
STAR_BOX = (120, 20, 200, 80)
SCALE = 760 / (CROP[2] - CROP[0])


def hsv(p):
    r, g, b, _ = p
    return colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)


def is_white(p):
    h, s, v = hsv(p)
    return p[3] > 20 and s < 0.22 and v > 0.6


def is_body(p, variant):
    h, s, v = hsv(p)
    if p[3] < 20:
        return False
    if variant == "yellow":
        return 0.03 <= h <= 0.18 and s > 0.4 and v > 0.35
    return (h <= 0.035 or h >= 0.95) and s > 0.45


GIFT_BOX = (1495, 92, 1748, 370)  # sample gift area (yellow coords)
MIRROR_LEFT, CAP_END_LEFT = 330, 120     # cap continues behind the tree, mirrored around x=330
MIRROR_RIGHT, CAP_END_RIGHT = 1440, 1690  # ... and behind the gift, mirrored around x=1440


def tree_mask():
    """Tree pixels (yellow-button coords), dilated by 3 px so no fringe is left on the base."""
    _, _, comp = build_tree(return_mask=True)
    m = set(comp)
    grown = set()
    for x, y in m:
        for dx in range(-3, 4):
            for dy_ in range(-3, 4):
                grown.add((x + dx, y + dy_))
    return grown


def build_base(variant, dy, tmask):
    """The sample button with the tree and the gift removed; the hidden body ends are repainted
    row by row with the nearest real body pixel, so the shading stays continuous."""
    rows = min(440, im.height - dy)
    base = im.crop((0, dy, im.width, dy + rows)).copy()
    b = base.load()
    ymid = (BODY_TOP + BODY_BOT) / 2
    r = (BODY_BOT - BODY_TOP) / 2

    def in_body(x, y):
        if not (BODY_TOP <= y <= BODY_BOT):
            return False
        if x < LEFT_END + r:
            return math.hypot(x - (LEFT_END + r), y - ymid) <= r
        if x > RIGHT_END - r:
            return math.hypot(x - (RIGHT_END - r), y - ymid) <= r
        return True

    # Body colour per row, from a clean column between the label and the gift.
    def ref_colour(y):
        for yy in list(range(y, BODY_BOT + 1)) + list(range(y, BODY_TOP - 1, -1)):
            q = b[REF_COL, yy]
            if is_body(q, variant):
                return q
        return (0, 0, 0, 0)

    row_ref = {y: ref_colour(y) for y in range(BODY_TOP, min(BODY_BOT + 1, rows))}
    removed = set(p for p in tmask if 0 <= p[1] < rows and 0 <= p[0] < im.width)
    gx0, gy0, gx1, gy1 = GIFT_BOX
    for y in range(gy0, min(gy1, rows)):
        for x in range(gx0, min(gx1, im.width)):
            removed.add((x, y))  # the old gift is replaced by its own layer
    for (x, y) in removed:
        b[x, y] = row_ref[y] if in_body(x, y) and y in row_ref else (0, 0, 0, 0)
    # Snow cap behind the tree and the gift: continue it by mirroring the real cap next to it
    # (keeps the texture and drips), then round the end off like a snow mound. Tree and gift sit
    # in front, so whatever shows when they move is snow, not a cut edge.
    cap_rows = min(BODY_TOP + 30, rows)

    def fill_mirror(x_from, x_to, axis):
        for x in range(x_from, x_to):
            sx = 2 * axis - x
            for y in range(cap_rows):
                src = px[sx, y + dy]
                if src[3] > 20 and not is_body(src, variant):  # snow incl. its grey shading
                    b[x, y] = src
                elif in_body(x, y) and y in row_ref:
                    b[x, y] = row_ref[y]
                else:
                    b[x, y] = (0, 0, 0, 0)

    def round_end(x_end, outward):
        """Round the cap end at x_end; outward = -1 for the left end, +1 for the right end."""
        # semi-ellipse end: radius RX horizontally, cap height vertically
        rx = 70
        cx = x_end - outward * rx
        top, bot = 40, BODY_TOP + 8
        cy, ry = (top + bot) / 2, (bot - top) / 2
        for x in range(min(cx, x_end), max(cx, x_end) + 1):
            for y in range(cap_rows):
                p = b[x, y]
                if not (p[3] > 20 and not is_body(p, variant)):
                    continue
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1:
                    b[x, y] = row_ref[y] if in_body(x, y) and y in row_ref else (0, 0, 0, 0)
        # and nothing past the end
        for x in range(x_end, x_end + outward * 400, outward):
            if not (0 <= x < im.width):
                break
            for y in range(cap_rows):
                p = b[x, y]
                if p[3] > 20 and not is_body(p, variant):
                    b[x, y] = row_ref[y] if in_body(x, y) and y in row_ref else (0, 0, 0, 0)

    # Repaint both body ends completely (under the tree / gift) so the pill outline is clean.
    for zone in ((0, 312), (1470, im.width)):  # stop before the "C" of CONTINUE (x~322)
        for x in range(*zone):
            for y in range(BODY_TOP, min(BODY_BOT + 1, rows)):
                b[x, y] = row_ref[y] if in_body(x, y) else (0, 0, 0, 0)

    fill_mirror(CAP_END_LEFT, MIRROR_LEFT, MIRROR_LEFT)
    fill_mirror(MIRROR_RIGHT, CAP_END_RIGHT + 1, MIRROR_RIGHT)
    round_end(CAP_END_LEFT, -1)
    round_end(CAP_END_RIGHT, 1)
    out = base.crop((CROP[0], CROP[1], CROP[2], CROP[3]))
    return out.resize((760, round(out.height * SCALE)), Image.LANCZOS)


def line_x(y):
    (x0, y0), (x1, y1) = TREE_LINE
    return x0 + (x1 - x0) * (y - y0) / (y1 - y0)


def build_tree(return_mask=False):
    x0, y0, x1, y1 = TREE_BOX
    keep = [[False] * (x1 - x0) for _ in range(y1 - y0)]
    for y in range(y0, y1):
        for x in range(x0, x1):
            p = px[x, y]
            if p[3] < 20:
                continue
            in_star = STAR_BOX[0] <= x <= STAR_BOX[2] and STAR_BOX[1] <= y <= STAR_BOX[3]
            if not in_star and is_body(p, "yellow"):
                continue
            if is_white(p) and x > line_x(y):
                continue
            keep[y - y0][x - x0] = True
    # largest 8-connected component = the tree
    seen = [[False] * (x1 - x0) for _ in range(y1 - y0)]
    best = []
    for sy in range(y1 - y0):
        for sx in range(x1 - x0):
            if keep[sy][sx] and not seen[sy][sx]:
                comp, q = [], deque([(sx, sy)])
                seen[sy][sx] = True
                while q:
                    cx, cy = q.popleft()
                    comp.append((cx, cy))
                    for dx in (-1, 0, 1):
                        for dyy in (-1, 0, 1):
                            nx, ny = cx + dx, cy + dyy
                            if 0 <= nx < x1 - x0 and 0 <= ny < y1 - y0 and keep[ny][nx] and not seen[ny][nx]:
                                seen[ny][nx] = True
                                q.append((nx, ny))
                if len(comp) > len(best):
                    best = comp
    if return_mask:
        return None, None, [(cx + x0, cy + y0) for cx, cy in best]
    tree = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0))
    t = tree.load()
    for cx, cy in best:
        t[cx, cy] = px[cx + x0, cy + y0]
    bbox = tree.getbbox()
    tree = tree.crop(bbox)
    # position in the final CTA box, as % (for CSS)
    left = (x0 + bbox[0] - CROP[0]) / (CROP[2] - CROP[0]) * 100
    top = (y0 + bbox[1] - CROP[1]) / (CROP[3] - CROP[1]) * 100
    w = tree.width / (CROP[2] - CROP[0]) * 100
    tree = tree.resize((round(tree.width * SCALE * 1.0), round(tree.height * SCALE * 1.0)), Image.LANCZOS)
    return tree, (left, top, w)


def save(img, name):
    path = os.path.join(OUT, name)
    img.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(path, optimize=True)
    print(f"  {name:28s} {img.size}  {os.path.getsize(path) // 1024} KB")


os.makedirs(OUT, exist_ok=True)
TMASK = tree_mask()
save(build_base("yellow", 0, TMASK), "xmas-cta-base-yellow.png")
save(build_base("red", DY, TMASK), "xmas-cta-base-red.png")
tree, pos = build_tree()
save(tree, "xmas-tree.png")
print("  tree position in CTA box (%%): left=%.2f top=%.2f width=%.2f" % pos)
gift = Image.open(GIFT).convert("RGBA")
gift = gift.crop(gift.getbbox())
gift = gift.resize((150, round(gift.height * 150 / gift.width)), Image.LANCZOS)
save(gift, "xmas-gift.png")
