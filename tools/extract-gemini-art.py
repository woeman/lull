# Cuts the art for the Gemini themes (D Museum After Hours, E Deep Ocean, F Blueprint, G Old Atlas)
# out of the concept mock-ups in Drive (LULL > Concept art).
# Usage: python3 tools/extract-gemini-art.py <folder with the full-size Drive JPGs> assets
# Expected names: D-home-desktop.jpg, D-stations-phone.jpg, D-anatomy-phone.jpg, E-home-phone.jpg,
# E-stations-phone.jpg, E-anatomy-phone.jpg, F-home-phone.jpg, F-stations-phone.jpg, F-anatomy-phone.jpg,
# G-home-phone.jpg. Old Atlas has no anatomy or station screen yet, so it borrows assets/museum's.
import sys, os, shutil
from PIL import Image
import numpy as np
src, out = sys.argv[1], sys.argv[2]
C = lambda n: Image.open(f'{src}/{n}').convert('RGB')

def fade(im, inner, outer, aspect=True):
    w, h = im.size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((x - w/2)/(w/2))**2 + ((y - h/2)/(h/2))**2)
    a = np.clip((outer - r)/(outer - inner), 0, 1); a = a*a*(3 - 2*a)
    return Image.fromarray(np.dstack([np.asarray(im), (a*255).astype(np.uint8)]), 'RGBA')

def edge_fade(im, margin=0.12):
    w, h = im.size
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.minimum.reduce([x/w, (w-x)/w, y/h, (h-y)/h]) / margin
    a = np.clip(d, 0, 1); a = a*a*(3 - 2*a)
    return Image.fromarray(np.dstack([np.asarray(im), (a*255).astype(np.uint8)]), 'RGBA')

def icon(img, box, path, light=True):
    c = np.asarray(img.crop(box)).astype(np.float32)
    L = c.mean(axis=2)
    if light:
        bg = np.percentile(L, 35); a = np.clip((L - bg - 8)/(170 - bg), 0, 1)
    else:
        bg = np.percentile(L, 65); a = np.clip((bg - L - 8)/80, 0, 1)
    a = np.clip(a*1.3, 0, 1)
    bgc = np.median(c.reshape(-1, 3), axis=0)
    rgb = np.clip((c - bgc*(1 - a[..., None]))/np.maximum(a, 1e-3)[..., None], 0, 255)
    im = Image.fromarray(np.dstack([rgb, a*255]).astype(np.uint8), 'RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v > 50 else 0).getbbox()
    if bb: im = im.crop((max(bb[0]-3, 0), max(bb[1]-3, 0), min(bb[2]+3, im.width), min(bb[3]+3, im.height)))
    s = max(im.size); sq = Image.new('RGBA', (s, s), (0, 0, 0, 0)); sq.paste(im, ((s - im.width)//2, (s - im.height)//2))
    sq.resize((96, 96), Image.LANCZOS).save(path)

ORDER = [('astronomy', 'physics'), ('chemistry', 'geology'), ('biology', 'anatomy'), ('mathematics', None),
         ('history', 'philosophy'), ('economics', 'politics'), ('religion', None), ('poetry', 'idioms'), ('languages', None)]
def icons(theme, img, lx, rx, ys, half, nav_y, nav_x, nav_half, light=True):
    os.makedirs(f'{out}/{theme}/icons', exist_ok=True)
    for (l, r), y in zip(ORDER, ys):
        icon(img, (lx-half, y-half, lx+half, y+half), f'{out}/{theme}/icons/{l}.png', light)
        if r: icon(img, (rx-half, y-half, rx+half, y+half), f'{out}/{theme}/icons/{r}.png', light)
    for n, x in zip(('nav-home', 'nav-stations', 'nav-profile'), nav_x):
        icon(img, (x-nav_half, nav_y-nav_half, x+nav_half, nav_y+nav_half), f'{out}/{theme}/icons/{n}.png', light)

def save(im, path, q=84): im.save(path, quality=q, method=6)

# D · Museum After Hours: the painted gallery is the backdrop; the globe and figure keep their rooms.
os.makedirs(f'{out}/after-hours', exist_ok=True)
d = C('D-home-desktop.jpg')
save(fade(d.crop((290, 340, 1410, 1460)).resize((960, 960), Image.LANCZOS), .62, 1.0), f'{out}/after-hours/globe.webp')
save(d.crop((0, 130, 1650, 1530)).resize((1400, 1188), Image.LANCZOS), f'{out}/after-hours/backdrop.webp', 78)
save(edge_fade(C('D-anatomy-phone.jpg').crop((470, 300, 1060, 1380))), f'{out}/after-hours/figure.webp')
icons('after-hours', C('D-stations-phone.jpg'), 147, 860, [726, 891, 1056, 1342, 1625, 1790, 1957, 2240, 2405], 52, 2604, (152, 458, 1375), 34)

# E · Deep Ocean
os.makedirs(f'{out}/ocean', exist_ok=True)
save(fade(C('E-home-phone.jpg').crop((352, 510, 1192, 1350)).resize((840, 840), Image.LANCZOS), .70, 1.0), f'{out}/ocean/globe.webp')
save(fade(C('E-anatomy-phone.jpg').crop((317, 443, 1299, 1426)), .72, 1.0), f'{out}/ocean/figure.webp')
icons('ocean', C('E-stations-phone.jpg'), 330, 849, [718, 891, 1064, 1355, 1646, 1819, 1993, 2283, 2457], 48, 2638, (333, 548, 1196), 34)

# F · Blueprint
os.makedirs(f'{out}/blueprint', exist_ok=True)
save(fade(C('F-home-phone.jpg').crop((264, 360, 1264, 1360)).resize((960, 960), Image.LANCZOS), .74, 1.0), f'{out}/blueprint/globe.webp')
save(edge_fade(C('F-anatomy-phone.jpg').crop((300, 380, 1260, 1460)), .1), f'{out}/blueprint/figure.webp')
icons('blueprint', C('F-stations-phone.jpg'), 211, 851, [721, 882, 1042, 1336, 1637, 1795, 1956, 2254, 2415], 55, 2582, (193, 478, 1336), 36)

# G · Old Atlas: the hand-coloured globe; figure and icons borrowed from Museum & Atlas for now.
os.makedirs(f'{out}/old-atlas/icons', exist_ok=True)
save(fade(C('G-home-phone.jpg').crop((371, 580, 1131, 1340)), .66, 1.0), f'{out}/old-atlas/globe.webp')
shutil.copy(f'{out}/museum/figure.webp', f'{out}/old-atlas/figure.webp')
for f in os.listdir(f'{out}/museum/icons'): shutil.copy(f'{out}/museum/icons/{f}', f'{out}/old-atlas/icons/{f}')
