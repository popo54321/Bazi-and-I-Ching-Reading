# Draws the Destiny Atlas app icons (the compass in public/favicon.svg) as PNGs.
# Run: python3 scripts/make-icons.py public/icons
import sys
from math import cos, sin, pi
from PIL import Image, ImageDraw
out = sys.argv[1]
PAPER, INK, RED, GOLD = '#f1e2bf', '#6b3a1c', '#a8281e', '#a87a1f'
def compass(size, scale_frac, bg):
    S = size * 4
    img = Image.new('RGBA', (S, S), bg)
    d = ImageDraw.Draw(img)
    k = S * scale_frac / 64  # svg units to pixels
    off = (S - 64 * k) / 2
    P = lambda x, y: (off + x * k, off + y * k)
    def circ(cx, cy, r, **kw):
        (x0, y0), (x1, y1) = P(cx - r, cy - r), P(cx + r, cy + r)
        d.ellipse([x0, y0, x1, y1], **kw)
    circ(32, 32, 29, fill=PAPER, outline=INK, width=round(3 * k))
    # dashed inner ring: dash 2, gap 3 along circumference
    r = 22; circum = 2 * pi * r; n = int(circum / 5)
    for i in range(n):
        a0 = i * 5 / r; a1 = (i * 5 + 2) / r
        d.line([P(32 + r * cos(a0), 32 + r * sin(a0)), P(32 + r * cos(a1), 32 + r * sin(a1))], fill=INK, width=max(1, round(1.5 * k)))
    d.polygon([P(32, 6), P(37, 32), P(32, 58), P(27, 32)], fill=INK)
    d.polygon([P(32, 6), P(37, 32), P(27, 32)], fill=RED)
    d.polygon([P(6, 32), P(32, 27), P(58, 32), P(32, 37)], fill=GOLD)
    circ(32, 32, 3.5, fill=PAPER, outline=INK, width=round(1.5 * k))
    return img.resize((size, size), Image.LANCZOS)
compass(192, 1.0, (0, 0, 0, 0)).save(f'{out}/icon-192.png')
compass(512, 1.0, (0, 0, 0, 0)).save(f'{out}/icon-512.png')
compass(512, 0.72, PAPER).save(f'{out}/maskable-512.png')
compass(180, 0.86, PAPER).convert('RGB').save(f'{out}/apple-touch-icon.png')
