"""Build src/data/punjab.json.

Inputs
  1. A clone of github.com/zulfkicar/smog-replay: daily PM2.5 for Pakistan's districts.
     Values: Pakistan Air Quality Initiative (PAQI / Hawanama), CC BY 4.0. Basis codes: m = monitor
     average (at least 18 of 24 hours), e = PAQI's daily estimate map, l = low-cost sensor,
     f = forecast map (never used here).
  2. A clone of github.com/AhmadAmmar/shared-geodata: WFP 2022 district boundaries.
Usage: python3 scripts/build_punjab.py <smog-replay> <shared-geodata> <commit> <fetched-date>
Nothing is filled in. To add another province later, pass its name to `province`.
"""
import json, sys, datetime as D
from shapely.geometry import shape
from shapely import coverage_simplify
from shapely.ops import unary_union

SR, GEO, commit, fetched = sys.argv[1:5]
province = 'Punjab'
INFO = {  # name: (Urdu, division)
 'Attock':('اٹک','Rawalpindi'),'Bahawalnagar':('بہاولنگر','Bahawalpur'),'Bahawalpur':('بہاولپور','Bahawalpur'),
 'Bhakkar':('بھکر','Sargodha'),'Chakwal':('چکوال','Rawalpindi'),'Chiniot':('چنیوٹ','Faisalabad'),
 'Dera Ghazi Khan':('ڈیرہ غازی خان','Dera Ghazi Khan'),'Faisalabad':('فیصل آباد','Faisalabad'),
 'Gujranwala':('گوجرانوالہ','Gujranwala'),'Gujrat':('گجرات','Gujrat'),'Hafizabad':('حافظ آباد','Gujrat'),
 'Jhang':('جھنگ','Faisalabad'),'Jhelum':('جہلم','Rawalpindi'),'Kasur':('قصور','Lahore'),'Khanewal':('خانیوال','Multan'),
 'Khushab':('خوشاب','Sargodha'),'Lahore':('لاہور','Lahore'),'Layyah':('لیہ','Dera Ghazi Khan'),'Lodhran':('لودھراں','Multan'),
 'Mandi Bahauddin':('منڈی بہاؤالدین','Gujrat'),'Mianwali':('میانوالی','Sargodha'),'Multan':('ملتان','Multan'),
 'Muzaffargarh':('مظفرگڑھ','Dera Ghazi Khan'),'Nankana Sahib':('ننکانہ صاحب','Lahore'),'Narowal':('نارووال','Gujranwala'),
 'Okara':('اوکاڑہ','Sahiwal'),'Pakpattan':('پاکپتن','Sahiwal'),'Rahim Yar Khan':('رحیم یار خان','Bahawalpur'),
 'Rajanpur':('راجن پور','Dera Ghazi Khan'),'Rawalpindi':('راولپنڈی','Rawalpindi'),'Sahiwal':('ساہیوال','Sahiwal'),
 'Sargodha':('سرگودھا','Sargodha'),'Sheikhupura':('شیخوپورہ','Lahore'),'Sialkot':('سیالکوٹ','Gujranwala'),
 'Toba Tek Singh':('ٹوبہ ٹیک سنگھ','Faisalabad'),'Vehari':('وہاڑی','Multan')}
norm = lambda s: ''.join(c for c in s.lower() if c.isalpha()).replace('dgkhan','deraghazikhan').replace('layyah','leiah').replace('mandibahauddin','mbdin')
places = [p for p in json.load(open(f'{SR}/public/places.json')) if p['province'] == province]
A = {y: json.load(open(f'{SR}/public/full/archive-{y}.json')) for y in range(2019, 2027)}
start, end = D.date(2025, 1, 1), D.date.fromisoformat(json.load(open(f'{SR}/public/full/archive.json'))['last'])
# The archive's newest days use PAQI's *forecast* map (basis f). A forecast is not a record, so stop before the first one.
while any((A[end.year]['districts'][p['id']]['b'] + '')[(end - D.date(end.year, 1, 1)).days - A[end.year]['districts'][p['id']]['o']] == 'f' for p in places):
    end -= D.timedelta(1)
n = (end - start).days + 1

def series(pid, a, b):
    """[(date, value, basis)] for one district."""
    out = {}
    for y, ar in A.items():
        s = ar['districts'].get(pid)
        if not s: continue
        d0 = D.date(y, 1, 1) + D.timedelta(s['o'])
        for i, v in enumerate(s['v']):
            if v is not None: out[d0 + D.timedelta(i)] = (v, s['b'][i])
    return [(a + D.timedelta(i), *out.get(a + D.timedelta(i), (None, '-'))) for i in range((b - a).days + 1)]

g = json.load(open(f'{GEO}/data/pakistan/wfp_2022/pakistan_adm2_districts_wfp_2022.geojson'))
feats = {f['properties']['ADM2_EN']: f for f in g['features'] if f['properties']['ADM1_EN'] == province}
byn = {norm(k): k for k in feats}
names = [p['name'] for p in places]
geoms = []
for nm in names:
    k = byn.get(norm(nm))
    assert k, (nm, sorted(byn))
    geoms.append(shape(feats[k]['geometry']))
geoms = list(coverage_simplify(geoms, 0.018))
u = unary_union(geoms); x0, y0, x1, y1 = u.bounds
import math
kx = math.cos(math.radians((y0 + y1) / 2)); W = 1000; sc = W / ((x1 - x0) * kx); H = round((y1 - y0) * sc)
P = lambda x, y: (round((x - x0) * kx * sc, 1), round((y1 - y) * sc, 1))
def path(gm):
    polys = gm.geoms if gm.geom_type == 'MultiPolygon' else [gm]
    d = ''
    for p in polys:
        if p.area < 0.002: continue
        for r in [p.exterior, *p.interiors]:
            c = [P(*q[:2]) for q in r.coords[:-1]]
            d += 'M' + 'L'.join(f'{a:g} {b:g}' for a, b in c) + 'Z'
    return d
out = []
for p, gm in zip(places, geoms):
    s = series(p['id'], start, end); assert len(s) == n
    c = gm.representative_point(); cc = gm.centroid; c = cc if gm.contains(cc) else c
    X, Y = P(c.x, c.y)
    mon = {}
    for d, v, b in s:
        if v is not None: mon.setdefault(d.isoformat()[:7], []).append(v)
    runs = []
    for _, _, b in s:
        if runs and runs[-1][0] == b: runs[-1][1] += 1
        else: runs.append([b, 1])
    ur, div = INFO[p['name']]
    out.append({'id': p['name'].lower().replace(' ', '-'), 'en': p['name'], 'ur': ur, 'div': div,
        'lat': round(c.y, 3), 'lon': round(c.x, 3), 'x': X, 'y': Y, 'd': path(gm),
        'v': [None if v is None else round(v) for _, v, _ in s], 'b': ''.join(f'{k}{m}' for k, m in runs),
        'm': {k: round(sum(a) / len(a), 1) for k, a in mon.items() if len(a) >= 15}})
DIV_UR = {'Lahore':'لاہور','Rawalpindi':'راولپنڈی','Faisalabad':'فیصل آباد','Multan':'ملتان','Gujranwala':'گوجرانوالہ','Gujrat':'گجرات','Sargodha':'سرگودھا','Sahiwal':'ساہیوال','Bahawalpur':'بہاولپور','Dera Ghazi Khan':'ڈیرہ غازی خان'}
json.dump({'meta': {'province': province, 'start': start.isoformat(), 'last': end.isoformat(), 'n': n, 'w': W, 'h': H, 'x0': round(x0, 5), 'y1': round(y1, 5), 'kx': round(kx * sc, 5), 'ky': round(sc, 5),
    'upstream': 'https://github.com/zulfkicar/smog-replay', 'commit': commit, 'fetched': fetched}, 'divisions': DIV_UR, 'districts': out},
    open('src/data/punjab.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), n, W, H)
import re, collections
allb = ''.join(''.join(k * int(m) for k, m in re.findall(r'([a-z-])(\d+)', o['b'])) for o in out)
print(end, collections.Counter(allb), round(100 * allb.count('m') / len(allb), 1), len(allb))
