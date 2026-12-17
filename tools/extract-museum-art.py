# Cuts the Museum & Atlas art used by LULL out of the concept mock-ups (Direction A).
# Usage: python3 tools/extract-museum-art.py <folder with the full-size Drive JPGs> assets/museum
# Run tools/extract-observatory-art.py first: the engraved globe is drawn from assets/observatory/globe.webp.
import sys
from PIL import Image
import numpy as np
src, out = sys.argv[1], sys.argv[2]
C = lambda n: Image.open(f'{src}/{n}').convert('RGB')
# Engraved globe: the Observatory globe turned into dark sepia ink on transparent parchment.
g = Image.open(f'{out}/../observatory/globe.webp').convert('RGBA')
a = np.asarray(g).astype(np.float32)
L = a[...,:3].mean(axis=2)
alpha0 = a[...,3]/255
bg = 22.0
ink = np.clip((L-70)/110,0,1)**0.8                  # gold lines, not the glow
body = np.clip((L-30)/30,0,1)*0.06                   # a faint wash on the globe body
alpha = np.clip(ink*1.15+body,0,1)*alpha0
col = np.array([70,48,32],np.float32)
rgba = np.dstack([np.broadcast_to(col,(a.shape[0],a.shape[1],3)), alpha*255]).astype(np.uint8)
Image.fromarray(rgba,'RGBA').save(f'{out}/globe.webp',quality=88,method=6)
# Figure: the skeleton plate from the Anatomy screen.
C('A-anatomy-phone.jpg').crop((486,399,1044,1174)).save(f'{out}/figure.webp',quality=86,method=6)
# Icons: engraved ink on parchment, kept in their own colours with alpha from how dark they are.
def icon(img, box, name):
    c = np.asarray(img.crop(box)).astype(np.float32)
    L = c.mean(axis=2); bgL = np.percentile(L,70)
    a = np.clip((bgL-L-6)/70,0,1)
    bgc = np.median(c.reshape(-1,3),axis=0)
    safe = np.maximum(a,1e-3)[...,None]
    rgb = np.clip((c - bgc*(1-a[...,None]))/safe,0,255)
    im = Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8),'RGBA')
    bb = im.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox()
    if bb: im = im.crop((max(bb[0]-3,0),max(bb[1]-3,0),min(bb[2]+3,im.width),min(bb[3]+3,im.height)))
    s=max(im.size); sq=Image.new('RGBA',(s,s),(0,0,0,0)); sq.paste(im,((s-im.width)//2,(s-im.height)//2))
    sq.resize((96,96),Image.LANCZOS).save(f'{out}/icons/{name}.png')
s = C('A-stations-phone.jpg')
rows = [('astronomy',668),('physics',773),('chemistry',878),('geology',983),('biology',1088),('anatomy',1193),
        ('mathematics',1402),('history',1612),('philosophy',1717),('economics',1822),('politics',1927),('religion',2031),
        ('poetry',2242),('idioms',2346),('languages',2452)]
for n,y in rows: icon(s,(110,y-2,180,y+68),n)
for n,x in (('nav-home',253),('nav-stations',765),('nav-profile',1275)): icon(s,(x-50,2556,x+50,2652),n)
