"""Builds assets/globe-relief.webp, the painted Earth on Home's Visualise tab.

It uses only what LULL already carries: the world elevation tiles (zoom 4) inside elevation.js,
turned from web Mercator into a plain latitude and longitude picture, coloured by height and lit
from the north-west. Colours show height and depth, not vegetation. Needs numpy and Pillow.
Run from the repository root: python3 tools/build-globe-relief.py
"""
import base64, gzip, json, re
import numpy as np
from PIL import Image

W, H, N = 1440, 720, 128
src = open('elevation.js', encoding='utf8').read()
tiles = json.loads(json.loads(re.search(r'installAtlasData\("application/json","depth-index",("(?:[^"\\]|\\.)*")', src).group(1)))
world = np.zeros((16 * N, 16 * N), np.float32)
for key, blob in tiles.items():
    z, x, y = map(int, key.split('/'))
    if z != 4: continue
    d = np.frombuffer(gzip.decompress(base64.b64decode(blob)), np.uint8).astype(np.int32)
    u = d[:N * N] + 256 * d[N * N:2 * N * N]
    v = np.where(u & 1, -((u + 1) >> 1), u >> 1).reshape(N, N)
    world[y * N:(y + 1) * N, x * N:(x + 1) * N] = np.cumsum(v, axis=1) * 5

lat = np.radians(np.clip(90 - (np.arange(H * 2) + .5) / (H * 2) * 180, -85, 85))
my = np.clip((.5 - np.log(np.tan(np.pi / 4 + lat / 2)) / (2 * np.pi)) * 16 * N - .5, 0, 16 * N - 2)
mx = (np.arange(W * 2) + .5) / (W * 2) * 16 * N - .5
y0, x0 = np.floor(my).astype(int), np.floor(mx).astype(int)
fy, fx = (my - y0)[:, None], (mx - x0)[None, :]
at = lambda yy, xx: world[np.clip(yy, 0, 16 * N - 1)[:, None], (xx % (16 * N))[None, :]]
e = (at(y0, x0) * (1 - fx) + at(y0, x0 + 1) * fx) * (1 - fy) + (at(y0 + 1, x0) * (1 - fx) + at(y0 + 1, x0 + 1) * fx) * fy

def ramp(v, stops):
    xs = [s[0] for s in stops]
    return np.stack([np.interp(v, xs, [s[1][i] for s in stops]) for i in range(3)], -1)

land = ramp(e, [(0, (92, 122, 98)), (200, (122, 142, 104)), (600, (166, 160, 112)), (1400, (184, 152, 106)), (2600, (164, 128, 104)), (4200, (206, 196, 188)), (6000, (246, 244, 240))])
sea = ramp(e, [(-9000, (6, 14, 38)), (-6000, (10, 24, 56)), (-4200, (16, 38, 78)), (-2500, (24, 58, 104)), (-600, (40, 92, 138)), (-120, (66, 132, 166)), (0, (98, 164, 186))])
deg = np.degrees(lat)[:, None]
ice = np.clip(np.maximum((-deg - 62) / 5, np.where(e > 1200, (deg - 60) / 8, (deg - 78) / 5)), 0, 1)[..., None]
land = land * (1 - ice) + np.array([232, 238, 244]) * ice
gx = np.roll(e, -1, 1) - np.roll(e, 1, 1)
gy = np.vstack([e[1:], e[-1:]]) - np.vstack([e[:1], e[:-1]])
shade = np.clip((-gx - gy) / 900, -1, 1)[..., None]
isl = (e > 0)[..., None]
rgb = np.where(isl, land * (1 + .34 * shade), sea * (1 + .22 * shade))
for rows in (np.abs(deg[:, 0]) > 83.8,):  # Mercator stops at 85 degrees: even out the last rows round each pole
    rgb[rows] = rgb[rows].mean(axis=1, keepdims=True)
img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)
img.save('assets/globe-relief.webp', quality=82, method=6)
