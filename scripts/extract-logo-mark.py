"""Cuts the AB mark out of the 2026 logo artwork onto a transparent background.

The artwork is a flat square: the mark and ENTERTAINMENT on cream. The header
and footer show the mark at 40-48px, where the word would be unreadable and the
site name already sits beside it, so they use the mark alone.

Writes assets-source/ab-mark-2026-black.png and ab-mark-2026-white.png, which
scripts/optimise-images.mjs then sizes for the web. Run once after replacing
the artwork:  python3 scripts/extract-logo-mark.py
"""
import numpy as np
from PIL import Image

SRC = 'assets-source/ab-logo-2026-light.jpg'
BG = np.array([242.0, 241.0, 237.0])   # cream ground
INK = np.array([19.0, 19.0, 18.0])     # black of the letters
RED = np.array([179.0, 18.0, 30.0])    # the square after the B
WHITE = np.array([241.0, 240.0, 236.0])  # letter colour on the dark artwork
PAD = 24

img = np.asarray(Image.open(SRC).convert('RGB')).astype(float)

# How far each pixel is from the ground, as a share of the full ink strength.
# Both the black and the red sit about 222 levels from the cream in at least
# one channel, so one scale fits both and anti-aliased edges keep their weight.
alpha = np.clip((BG - img).max(axis=2) / (BG - INK).max(), 0, 1)

# Un-mix the ground from the edges to get the ink colour, then say how red it is.
safe = np.maximum(alpha, 1e-3)[..., None]
ink = np.clip((img - (1 - alpha[..., None]) * BG) / safe, 0, 255)
redness = np.clip((ink[..., 0] - ink[..., 1]) / (RED[0] - RED[1]), 0, 1)[..., None]

# The mark is everything above the gap that separates it from ENTERTAINMENT.
rows = np.where((alpha > 0.25).any(axis=1))[0]
gap = next(i for i in range(len(rows) - 1) if rows[i + 1] - rows[i] > 10)
top, bottom = rows[0], rows[gap]
cols = np.where((alpha[top:bottom + 1] > 0.25).any(axis=0))[0]
left, right = cols[0], cols[-1]
box = (slice(max(top - PAD, 0), bottom + PAD + 1), slice(max(left - PAD, 0), right + PAD + 1))

for name, base in (('black', INK), ('white', WHITE)):
    colour = base * (1 - redness) + RED * redness
    rgba = np.dstack([colour, alpha * 255])[box]
    out = f'assets-source/ab-mark-2026-{name}.png'
    Image.fromarray(rgba.round().astype(np.uint8), 'RGBA').save(out, optimize=True)
    print(out, rgba.shape[1], 'x', rgba.shape[0])
