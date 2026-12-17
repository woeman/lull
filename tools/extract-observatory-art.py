# Cuts the Observatory art used by LULL out of the concept mock-ups.
# Usage: python3 tools/extract-observatory-art.py <folder with the full-size Drive JPGs> assets/observatory
# The JPG names it expects: B-home-desktop.jpg, B-anatomy-phone.jpg, B-stations-phone.jpg.
import sys
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
src, out = sys.argv[1], sys.argv[2]
C = lambda n: Image.open(f'{src}/{n}').convert('RGB')

def radial_alpha(im, inner=0.62, outer=0.98):
    w,h = im.size
    y,x = np.mgrid[0:h,0:w].astype(np.float32)
    r = np.sqrt(((x-w/2)/(w/2))**2+((y-h/2)/(h/2))**2)
    a = np.clip((outer-r)/(outer-inner),0,1)
    a = a*a*(3-2*a)
    rgba = np.dstack([np.asarray(im), (a*255).astype(np.uint8)])
    return Image.fromarray(rgba,'RGBA')

# Globe from the desktop home mock-up (square around the globe, rings faded out at the edge).
d = C('B-home-desktop.jpg')
g = d.crop((285,250,1385,1350)).resize((960,960), Image.LANCZOS)
radial_alpha(g,0.70,1.0).save(f'{out}/globe.webp', quality=86, method=6)
# Figure from the anatomy mock-up.
a = C('B-anatomy-phone.jpg')
a = a.copy(); a.paste(a.crop((330,650,490,686)),(330,686))
f = a.crop((395,345,1135,1265))
w,h=f.size
radial_alpha(f,0.86,1.08).save(f'{out}/figure.webp', quality=86, method=6)

# Line icons: gold strokes over the dark tile, turned into gold with alpha from brightness.
gold = np.array([212,175,106],np.float32)
def icon(img, box, name):
    c = np.asarray(img.crop(box)).astype(np.float32)
    L = c.mean(axis=2)
    bg = np.percentile(L, 30)
    a = np.clip((L-bg-6)/ (150-bg), 0, 1)
    a = np.clip(a*1.25,0,1)
    rgba = np.dstack([np.broadcast_to(gold,(c.shape[0],c.shape[1],3)), a*255]).astype(np.uint8)
    im = Image.fromarray(rgba,'RGBA')
    bb = im.getchannel('A').point(lambda v: 255 if v>40 else 0).getbbox()
    if bb:
        im = im.crop((max(bb[0]-4,0),max(bb[1]-4,0),min(bb[2]+4,im.width),min(bb[3]+4,im.height)))
    s = max(im.size); sq = Image.new('RGBA',(s,s),(0,0,0,0)); sq.paste(im,((s-im.width)//2,(s-im.height)//2))
    sq.resize((96,96),Image.LANCZOS).save(f'{out}/icons/{name}.png', optimize=False)
s = C('B-stations-phone.jpg')
L,R = (96,214),(808,926)
rows = {'astronomy':(L,550,668),'physics':(R,550,668),'chemistry':(L,740,856),'geology':(R,740,856),
 'biology':(L,928,1044),'anatomy':(R,928,1044),'mathematics':(L,1220,1336),
 'history':(L,1514,1628),'philosophy':(R,1514,1628),'economics':(L,1704,1816),'politics':(R,1704,1816),
 'religion':(L,1894,2006),'poetry':(L,2184,2296),'idioms':(R,2184,2296),'languages':(L,2374,2486)}
for n,((x0,x1),y0,y1) in rows.items(): icon(s,(x0,y0,x1,y1),n)
for n,x in (('nav-home',200),('nav-stations',712),('nav-profile',1222)): icon(s,(x,2546,x+110,2648),n)
