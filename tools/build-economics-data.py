# Builds economics-data.js: Natural Earth 1:110m countries (public domain) and GDP per person
# and population from Our World in Data's CO2 dataset (CC BY 4.0), whose GDP is the
# Maddison Project Database 2023 (Bolt and van Zanden) in 2011 international dollars.
# Usage: python3 tools/build-economics-data.py ne_110m_admin_0_countries.geojson owid-co2-data.csv economics-data.js
import json,csv,sys
geo,co2,out=sys.argv[1:4]
YEARS=[1820,1870,1913]+list(range(1950,2023))
g=json.load(open(geo));countries=[]
for f in g['features']:
    p=f['properties'];iso=p['ISO_A3_EH'] if p['ISO_A3_EH']!='-99' else p['ADM0_A3']
    geom=f['geometry'];polys=geom['coordinates'] if geom['type']=='MultiPolygon' else [geom['coordinates']]
    rings=[[v for c in poly[0][:-1] for v in (round(c[0]*10),round(c[1]*10))] for poly in polys]
    countries.append([iso,p['NAME'],rings])
vals={};pops={}
for x in csv.DictReader(open(co2)):
    if len(x['iso_code'])!=3:continue
    y=int(x['year'])
    if y not in YEARS:continue
    if x['population']:pops.setdefault(x['iso_code'],{})[y]=round(float(x['population'])/1000)
    if x['gdp'] and x['population']:vals.setdefault(x['iso_code'],{})[y]=round(float(x['gdp'])/float(x['population']))
data={'years':YEARS,'countries':[[iso,name,rings,[vals.get(iso,{}).get(y,0) for y in YEARS],[pops.get(iso,{}).get(y,0) for y in YEARS]] for iso,name,rings in countries]}
s=json.dumps(data,separators=(',',':'),ensure_ascii=False)
open(out,'w').write('// Economics station data. Countries: Natural Earth 1:110m (public domain), coordinates in tenths of a degree.\n// GDP per person (2011 international dollars, adjusted for prices and living costs; 0 = no estimate) and population (thousands):\n// Our World in Data CO2 dataset (CC BY 4.0), GDP from the Maddison Project Database 2023 (Bolt and van Zanden).\nglobalThis.lullEconomicsData='+s+';\n')
print(len(s),sum(1 for c in data['countries'] if any(c[3])))
