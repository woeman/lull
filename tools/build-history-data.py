# Builds history-data.js from historical-basemaps (A. Ourednik, GPL-3.0).
# Usage: python3 tools/build-history-data.py <folder of upstream world_*.geojson files> history-data.js
import json,sys,math
src=sys.argv[1];out=sys.argv[2]
YEARS=['bc2000','bc1000','bc500','bc323','bc200','bc1','200','400','600','800','1000','1200','1279','1400','1492','1530','1600','1700','1783','1815','1880','1914','1920','1938','1945','1960','1994','2010']
TOL=float(sys.argv[3]) if len(sys.argv)>3 else .15
def dp(pts,tol):
    if len(pts)<3:return pts
    keep=[False]*len(pts);keep[0]=keep[-1]=True;stack=[(0,len(pts)-1)]
    while stack:
        a,b=stack.pop();ax,ay=pts[a];bx,by=pts[b];dx,dy=bx-ax,by-ay;L=math.hypot(dx,dy) or 1e-12;best=-1;bi=-1
        for i in range(a+1,b):
            px,py=pts[i];d=abs(dy*px-dx*py+bx*ay-by*ax)/L if (dx or dy) else math.hypot(px-ax,py-ay)
            if d>best:best,bi=d,i
        if best>tol:keep[bi]=True;stack+=[(a,bi),(bi,b)]
    return [p for p,k in zip(pts,keep) if k]
def area(r):return abs(sum(r[i][0]*r[i-1][1]-r[i-1][0]*r[i][1] for i in range(len(r))))/2
years=[];names={}
def nid(n):
    if n not in names:names[n]=len(names)
    return names[n]
for y in YEARS:
    d=json.load(open(f'{src}/world_{y}.geojson'))
    polities={}
    for f in d['features']:
        p=f['properties'];g=f['geometry']
        if not g:continue
        name=(p.get('NAME') or '').strip();ruler=(p.get('SUBJECTO') or name).strip()
        if not name and not ruler:continue
        polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        rings=[]
        for poly in polys:
            for k,ring in enumerate(poly):
                r=dp([tuple(c[:2]) for c in ring],TOL)
                if len(r)<4 or area(r)<(.25 if k==0 else .5):continue
                flat=[]
                for x,yv in r[:-1]:flat+= [round(x*10),round(yv*10)]
                rings.append(flat)
        if not rings:continue
        key=(name,ruler,p.get('BORDERPRECISION') or 1)
        polities.setdefault(key,[]).extend(rings)
    years.append({'year':-int(y[2:]) if y.startswith('bc') else int(y),'p':[[nid(k[0]),nid(k[1]),k[2],v] for k,v in polities.items()]})
data={'names':list(names),'years':years}
s=json.dumps(data,separators=(',',':'),ensure_ascii=False)
open(out,'w').write('// History station data: world borders for 28 years from 2000 BC to AD 2010, simplified.\n// Source: historical-basemaps by Andre Ourednik and contributors (https://github.com/aourednik/historical-basemaps), GNU GPL v3.\n// Borders are approximate, especially before 1800; precision 1 = approximate, 2 = moderately precise, 3 = set by international law.\n// Coordinates are tenths of a degree. Built from the upstream GeoJSON by dropping tiny islands and simplifying lines.\nglobalThis.lullHistoryData='+s+';\n')
print(len(s),len(names))
