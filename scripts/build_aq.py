"""Build src/data/lahore-pm25.json from the processed US Consulate Lahore PM2.5 record.

Input: a clone of github.com/coolagegoon-hub/lahore-air-quality (CC BY 4.0 derived data,
built from preliminary EPA AirNow data of the U.S. Department of State monitor, AQS 586PK3010003).
Usage: python3 scripts/build_aq.py /path/to/lahore-air-quality <commit> <fetched-date>
Rules: a day counts only if it has at least 18 of 24 valid hours (the upstream rule).
A month is shown only if it has at least 15 such days, otherwise it is a gap.
Nothing is filled in or estimated.
"""
import csv, json, sys, statistics
from collections import defaultdict

root, commit, fetched = sys.argv[1], sys.argv[2], sys.argv[3]
P = root + '/data/processed/'
days = []
for r in csv.DictReader(open(P + 'airnow_586PK3010003_daily_18of24.csv')):
    v = round(float(r['pm25_daily_mean']), 1) if r['complete'] == 'True' else None
    days.append([r['date'], v])

by = defaultdict(list)
for d, v in days:
    if v is not None:
        by[d[:7]].append(v)
months = []
y0, m0 = map(int, days[0][0][:7].split('-'))
y1, m1 = map(int, days[-1][0][:7].split('-'))
y, m = y0, m0
while (y, m) <= (y1, m1):
    k = f'{y}-{m:02d}'
    vs = by.get(k, [])
    months.append({'m': k, 'mean': round(statistics.fmean(vs), 1) if len(vs) >= 15 else None, 'days': len(vs)})
    m += 1
    if m == 13:
        y, m = y + 1, 1

last = [d for d, v in days if v is not None][-1]
hours = []
for r in csv.DictReader(open(P + 'airnow_586PK3010003_hourly.csv')):
    ts = r['timestamp']
    # hour-ending PKT; hours 01:00..24:00 (00:00 next day) belong to the day
    if (ts[:10] == last and ts[11:13] != '00') or ts[:13] == f'{last[:8]}{int(last[8:])+1:02d} 00':
        hours.append(round(float(r['value_valid']), 1) if r['valid'] == 'True' else None)

out = {
    'meta': {
        'site': 'U.S. Consulate Lahore (AQS 586PK3010003)',
        'pollutant': 'PM2.5', 'unit': 'µg/m³',
        'status': 'preliminary',
        'first': days[0][0], 'last': days[-1][0], 'lastComplete': last,
        'upstream': 'https://github.com/coolagegoon-hub/lahore-air-quality', 'commit': commit,
        'fetched': fetched,
        'rules': {'dayHours': 18, 'monthDays': 15},
    },
    'days': days, 'months': months, 'lastDayHours': hours,
}
json.dump(out, open('src/data/lahore-pm25.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(days), sum(v is not None for _, v in days), len(months), sum(x['mean'] is not None for x in months), last, len(hours))
