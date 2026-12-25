import raw from './punjab.json'

/**
 * REAL data. Daily PM2.5 (µg/m³) for Punjab's 36 districts from the Pakistan Air Quality
 * Initiative (PAQI), CC BY 4.0, through the open smog-replay archive.
 * basis m = average of monitors with a full day, e = PAQI's modelled estimate for that day.
 * It is never joined to the U.S. Consulate record: the two read Lahore very differently.
 */
export type District = { id: string; en: string; ur: string; div: string; lat: number; lon: number; x: number; y: number; d: string; v: number[]; basis: string; m: Record<string, number> }
type Raw = { meta: { province: string; start: string; last: string; n: number; w: number; h: number; x0: number; y1: number; kx: number; ky: number; upstream: string; commit: string; fetched: string }; divisions: Record<string, string>; districts: (Omit<District, 'basis'> & { b: string })[] }
const R = raw as unknown as Raw

export const PMETA = R.meta
export const DIVISIONS = R.divisions
export const DISTRICTS: District[] = R.districts.map(({ b, ...d }) => ({ ...d, basis: b.replace(/([a-z-])(\d+)/g, (_, k: string, n: string) => k.repeat(+n)) }))
export const BY_ID = new Map(DISTRICTS.map((d) => [d.id, d]))
export const PN = PMETA.n
const T0 = Date.parse(PMETA.start + 'T00:00:00Z')
export const pIso = (i: number) => new Date(T0 + i * 864e5).toISOString().slice(0, 10)
export const pIndex = (iso: string) => Math.round((Date.parse(iso + 'T00:00:00Z') - T0) / 864e5)
export const PMONTHS = Object.keys(DISTRICTS[0].m).sort()
const avg = (a: number[]) => a.reduce((s, n) => s + n, 0) / a.length
/** Plain average of the 36 district values. Not weighted by people or area. */
export const PROV = Array.from({ length: PN }, (_, i) => avg(DISTRICTS.map((d) => d.v[i])))
export const PROV_M = PMONTHS.map((m) => avg(DISTRICTS.map((d) => d.m[m])))
export const project = (lat: number, lon: number) => ({ x: (lon - PMETA.x0) * PMETA.kx, y: (PMETA.y1 - lat) * PMETA.ky })
export const I26 = pIndex('2026-01-01')

const over = (d: District, lim: number) => d.v.slice(I26).filter((v) => v > lim).length
export const stats26 = (d: District) => ({ days: PN - I26, who: over(d, 15), peqs: over(d, 35), smog: over(d, 75), measured: Math.round((d.basis.slice(I26).split('m').length - 1) / (PN - I26) * 100) })

/** Province facts, all worked out here from the daily values. */
export const FACTS = (() => {
  const idx = Array.from({ length: PN - I26 }, (_, k) => I26 + k)
  let worst = { v: 0, d: DISTRICTS[0], i: 0 }
  DISTRICTS.forEach((d) => d.v.forEach((v, i) => { if (v > worst.v) worst = { v, d, i } }))
  const hi = PROV.indexOf(Math.max(...PROV)), lo = PROV.indexOf(Math.min(...PROV))
  const measured = DISTRICTS.reduce((s, d) => s + d.basis.split('m').length - 1, 0)
  return {
    days: idx.length,
    allWho: idx.filter((i) => DISTRICTS.every((d) => d.v[i] > 15)).length,
    allPeqs: idx.filter((i) => DISTRICTS.every((d) => d.v[i] > 35)).length,
    worst, hi, lo, measuredPct: Math.round((measured / (PN * DISTRICTS.length)) * 100),
    total: PN * DISTRICTS.length,
  }
})()

const KEY = 'lal-district'
export const savedDistrict = () => { try { const k = localStorage.getItem(KEY); return k && BY_ID.has(k) ? k : 'lahore' } catch { return 'lahore' } }
export const saveDistrict = (id: string) => { try { localStorage.setItem(KEY, id) } catch { /* private mode */ } }

export function districtCsv(d: District) {
  return [
    `# Daily PM2.5 (ug/m3), ${d.en} district, Punjab. Pakistan Air Quality Initiative (PAQI), CC BY 4.0.`,
    `# Taken from ${PMETA.upstream} commit ${PMETA.commit}. Fetched ${PMETA.fetched}. Rounded to whole numbers.`,
    '# basis: measured = monitor average for a full day, estimate = PAQI modelled map.',
    'date,pm25_ug_m3,basis',
    ...d.v.map((v, i) => `${pIso(i)},${v},${d.basis[i] === 'm' ? 'measured' : 'estimate'}`),
  ].join('\n')
}
