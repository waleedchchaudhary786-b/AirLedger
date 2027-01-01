import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BY_ID, DISTRICTS, I26, PMETA, pIso, stats26 } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang, type Bi } from '../i18n'
import { SETTLE, useReduced } from '../motion'
import { MonthLines } from './DistrictBits'

const mean = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length
const RANK = DISTRICTS.map((d, k) => ({ k, m: mean(d.v.slice(I26)) })).sort((a, b) => b.m - a.m).map((x) => x.k)
const facts = (k: number) => {
  const d = DISTRICTS[k], v = d.v.slice(I26), top = Math.max(...v)
  return { avg: Math.round(mean(v)), rank: RANK.indexOf(k) + 1, bad: v.filter((n) => n > 150).length, top, when: pIso(I26 + v.indexOf(top)), ...stats26(d) }
}
const months = (k: number) => Array.from({ length: 12 }, (_, i) => DISTRICTS[k].m[`2026-${String(i + 1).padStart(2, '0')}`] ?? null)
/** A months-long pair to open the quiz with. Falls back to nothing if the data ever drops one of them. */
export const OPENER = ['gujranwala', 'faisalabad'].map((id) => DISTRICTS.indexOf(BY_ID.get(id)!)).sort((a, b) => a - b)

/** After each answer in the quiz: the same two districts over the whole of 2026, from the daily values. */
export function DuelCompare({ a, b }: { a: number; b: number }) {
  const { l, lang } = useLang(), still = useReduced(), A = DISTRICTS[a], B = DISTRICTS[b]
  const [p, q] = useMemo(() => [facts(a), facts(b)], [a, b])
  const rows: { t: Bi; v: [number, number]; s?: [string, string] }[] = [
    { t: { en: 'Average PM2.5, µg/m³', ur: 'اوسط PM2.5، مائیکروگرام' }, v: [p.avg, q.avg] },
    { t: { en: 'Days over 150 µg/m³', ur: '150 مائیکروگرام سے اوپر دن' }, v: [p.bad, q.bad] },
    { t: { en: 'Days over Punjab’s limit of 35', ur: 'پنجاب کی حد 35 سے اوپر دن' }, v: [p.peqs, q.peqs] },
    { t: { en: 'Worst day, µg/m³', ur: 'بدترین دن، مائیکروگرام' }, v: [p.top, q.top], s: [fmtDate(p.when, lang), fmtDate(q.when, lang)] },
  ]
  const end = fmtDate(PMETA.last, lang)
  return (
    <motion.section className="vs" aria-label={l({ en: `${A.en} and ${B.en} compared`, ur: `${A.ur} اور ${B.ur} کا موازنہ` })} initial={still ? false : { opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: still ? 0 : 0.25, ease: SETTLE }}>
      <h3 className="display">{l({ en: 'The same two, all of 2026', ur: 'یہی دو، پورا 2026' })}</h3>
      <div className="vs-head">{[[A, p], [B, q]].map(([d, f], k) => { const D = d as typeof A, F = f as typeof p; return <p key={D.id} data-side={k ? 'b' : 'a'}><strong className="display">{l(D)}</strong><span>{l({ en: `${F.rank} of 36, 1 is dirtiest`, ur: `36 میں ${F.rank}واں، 1 سب سے آلودہ` })}</span></p> })}</div>
      <dl>{rows.map((r, i) => { const top = Math.max(...r.v, 1); return (
        <div key={i}><dt>{l(r.t)}</dt>{r.v.map((n, k) => <dd key={k} data-side={k ? 'b' : 'a'} data-top={n === top && r.v[0] !== r.v[1]}><span className="sr-only">{l(k ? B : A)}: </span><i aria-hidden="true"><motion.i initial={still ? false : { scaleX: 0 }} animate={{ scaleX: n / top }} transition={{ duration: still ? 0 : 0.9, delay: still ? 0 : 0.45 + i * 0.1, ease: SETTLE }} /></i><b dir="ltr">{n}</b>{r.s && <small>{r.s[k]}</small>}</dd>)}</div>) })}</dl>
      <MonthLines label={l({ en: `Monthly PM2.5 in 2026, ${A.en} and ${B.en}`, ur: `2026 میں ماہانہ PM2.5، ${A.ur} اور ${B.ur}` })} series={[{ name: `${l(A)} · 2026`, v: months(a) }, { name: `${l(B)} · 2026`, v: months(b), dash: '7 6', w: 2.4 }]} />
      <p className="vs-note">{l({ en: `1 January to ${end}, ${p.days} days. Measured by monitors on ${p.measured}% of days in ${A.en} and ${q.measured}% in ${B.en}. The rest are PAQI estimates.`, ur: `1 جنوری سے ${end} تک، ${p.days} دن۔ ${A.ur} میں ${p.measured}% اور ${B.ur} میں ${q.measured}% دن مانیٹر سے ناپے گئے۔ باقی PAQI کے تخمینے ہیں۔` })}</p>
    </motion.section>
  )
}
