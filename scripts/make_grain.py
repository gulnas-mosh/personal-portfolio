"""
Generate a coarse pixel-dither grain image for project covers (the black and white bloom with big square grains).
  python scripts/make_grain.py out.png --w 2400 --h 1500 --cell 4 --bloom 0.78,0.35,0.55,1.0 --bloom 0.2,0.8,0.4,0.6
Each --bloom is cx,cy,radius,strength with cx,cy,radius as fractions of the image width/height. Needs numpy and Pillow.
"""
import argparse, numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("out"); ap.add_argument("--w", type=int, default=2400); ap.add_argument("--h", type=int, default=1500)
ap.add_argument("--cell", type=int, default=4, help="grain size in px")
ap.add_argument("--levels", type=int, default=5)
ap.add_argument("--base", type=float, default=0.03, help="background density")
ap.add_argument("--bloom", action="append", default=[])
ap.add_argument("--seed", type=int, default=7)
a = ap.parse_args()

rng = np.random.default_rng(a.seed)
gw, gh = a.w // a.cell, a.h // a.cell
yy, xx = np.mgrid[0:gh, 0:gw]
d = np.full((gh, gw), a.base, dtype=float)
for b in (a.bloom or ["0.75,0.4,0.5,1.0"]):
    cx, cy, r, s = (float(v) for v in b.split(","))
    dist = np.hypot((xx / gw - cx) * (gw / gh), yy / gh - cy)
    d += s * np.exp(-(dist / r) ** 2)
d = np.clip(d, 0, 1)
L = a.levels
v = d * (L - 1) + (rng.random((gh, gw)) - 0.5) * 0.9      # stochastic dither
q = np.clip(np.floor(v + rng.random((gh, gw))), 0, L - 1)
g = (q / (L - 1) * 255).astype(np.uint8)
img = Image.fromarray(g, "L").resize((gw * a.cell, gh * a.cell), Image.NEAREST)
img.save(a.out)
print("wrote", a.out, img.size)
