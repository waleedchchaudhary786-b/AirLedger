import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { MONTHS_LABEL } from '../data/months'
import { fmtDate } from '../data/sources'
import { DISTRICTS, DIVISIONS, PMETA, PN, I26, districtCsv, pIso, stats26, type District } from '../data/punjab'
import { useLang, type Bi } from '../i18n'
import { SETTLE, useReduced } from '../motion'
import { Icon } from './Bits'
import { openSmoke } from './SmokeScreen'

/* ------------------------------ choose a district ------------------------------ */
export const DistrictSelect = memo(function DistrictSelect({ sel, onSel, id, label }: { sel: number; onSel: (i: number) => void; id: string; label: Bi }) {
  const { l, lang } = useLang()
  const groups = useMemo(() => Object.keys(DIVISIONS).map((k) => ({ k, items: DISTRICTS.map((d, i) => ({ d, i })).filter((x) => x.d.div === k) })), [])
  return (
    <label className="block min-w-0" htmlFor={id}>
      <span className="mono mb-1 block">{l(label)}</span>
      <select id={id} className="field w-full" value={sel} onChange={(e) => onSel(+e.target.value)}>
        {groups.map((g) => <optgroup key={g.k} label={lang === 'ur' ? `${DIVISIONS[g.k]} ڈویژن` : `${g.k} division`}>{g.items.map(({ d, i }) => <option key={d.id} value={i}>{l(d)}</option>)}</optgroup>)}
      </select>
    </label>
  )
}, (a, b) => a.sel === b.sel && a.id === b.id && a.label.en === b.label.en && a.onSel === b.onSel)

/* ------------------------------ the race ------------------------------ */
const RH = 40
export const Race = memo(function Race({ values, est, sel, onSel, all }: { values: number[]; est: boolean[]; sel: number; onSel: (i: number) => void; all: boolean }) {
  const { l } = useLang()
  const order = values.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v || a.i - b.i)
  const rank: number[] = []
  order.forEach((o, r) => (rank[o.i] = r))
  const hi = Math.max(80, order[0].v)
  const show = all ? 36 : 10
  return (
    <ol className="race" style={{ height: show * RH }}>
      {DISTRICTS.map((d, i) => {
        const r = rank[i], b = bandOf(values[i]).i
        return (
          <li key={d.id} style={{ transform: `translate3d(0,${r * RH}px,0)`, opacity: r < show ? 1 : 0, visibility: r < show ? 'visible' : 'hidden' }} data-on={i === sel}>
            <button onClick={() => onSel(i)} tabIndex={r < show ? 0 : -1}>
              <span className="mono w-6 shrink-0 !tracking-normal">{r + 1}</span>
              <span className="race-n">{l(d)}</span>
              <span className="race-b" aria-hidden="true"><i style={{ transform: `scaleX(${values[i] / hi})`, background: BANDS[b].color }} /></span>
              <Glyph i={b} size={16} />
              <span className="num w-[3.4ch] text-end text-[1.15rem]" dir="ltr">{est[i] ? <small>≈</small> : ''}{Math.round(values[i])}</span>
            </button>
          </li>
        )
      })}
    </ol>
  )
})

/* ------------------------------ two years of months ------------------------------ */
export function MonthLines({ series, label }: { series: { name: string; v: (number | null)[]; dash?: string; w?: number }[]; label: string }) {
  const { lang } = useLang()
  const reduced = useReduced()
  const ref = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(320)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))))
    ro.observe(ref.current!)
    return () => ro.disconnect()
  }, [])
  const n = series[0].v.length, H = 190, L = 30, B = 24, T = 12
  const hi = Math.ceil(Math.max(100, ...series.flatMap((s) => s.v.map((v) => v ?? 0))) / 50) * 50
  const X = (i: number) => L + (i / (n - 1)) * (W - L - 12), Y = (v: number) => T + (1 - v / hi) * (H - T - B)
  const path = (v: (number | null)[]) => v.reduce<string>((a, y, i) => (y == null ? a : a + `${a && v[i - 1] != null ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(y).toFixed(1)}`), '')
  const step = W < 420 ? 2 : 1
  return (
    <div ref={ref} dir="ltr">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} style={{ display: 'block' }}>
        {[0, hi / 2, hi].map((v) => <g key={v}><line x1={L} x2={W - 12} y1={Y(v)} y2={Y(v)} stroke="#17352f" strokeOpacity={v ? 0.16 : 0.8} /><text x={L - 6} y={Y(v) + 4} textAnchor="end" fontSize="10.5" fontFamily="var(--font-mono)">{v}</text></g>)}
        {Array.from({ length: n }, (_, i) => i).filter((i) => i % step === 0).map((i) => <text key={i} x={X(i)} y={H - 7} textAnchor="middle" fontSize={lang === 'ur' ? 9.5 : 10.5} fontFamily={lang === 'ur' ? 'var(--font-ur)' : 'var(--font-mono)'}>{lang === 'ur' ? MONTHS_LABEL.ur[i % 12] : MONTHS_LABEL.en[i % 12].slice(0, W < 520 ? 1 : 3)}</text>)}
        {series.map((s) => <motion.g key={s.name + s.v.join()} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: SETTLE }}><path d={path(s.v)} fill="none" stroke="#17352f" strokeWidth={s.w ?? 2.6} strokeDasharray={s.dash} strokeLinejoin="round" strokeLinecap="round" />{!s.dash && s.v.map((v, i) => v != null && <circle key={i} cx={X(i)} cy={Y(v)} r="4" fill={BANDS[bandOf(v).i].color} stroke="#17352f" strokeWidth="1.4" />)}</motion.g>)}
      </svg>
      <ul className="m-0 mt-1 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[0.9rem]" dir={lang === 'ur' ? 'rtl' : 'ltr'}>{series.map((s) => <li key={s.name} className="flex items-center gap-2"><svg width="30" height="8" aria-hidden="true"><line x1="1" x2="29" y1="4" y2="4" stroke="#17352f" strokeWidth={s.w ?? 2.6} strokeDasharray={s.dash} strokeLinecap="round" /></svg>{s.name}</li>)}</ul>
    </div>
  )
}
export const monthsOf = (d: District, y: number) => Array.from({ length: 12 }, (_, k) => d.m[`${y}-${String(k + 1).padStart(2, '0')}`] ?? null)

/* ------------------------------ barcode: every day as one stripe ------------------------------ */
function Barcode({ d, i, onPick }: { d: District; i: number; onPick: (i: number) => void }) {
  const { l } = useLang()
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!
    d.v.forEach((v, k) => { const h = 22 + Math.min(1, v / 350) * 78; x.fillStyle = '#e4e7e1'; x.fillRect(k, 0, 1, 100); x.fillStyle = BANDS[bandOf(v).i].color; x.fillRect(k, 100 - h, 1, h) })
  }, [d])
  return (
    <div className="barcode" dir="ltr">
      <canvas ref={cv} width={PN} height={100} aria-label={l({ en: 'Every day since 1 January 2025 as one stripe, taller for higher PM2.5. Tap to jump to a day.', ur: '1 جنوری 2025 سے ہر دن ایک پٹی، زیادہ PM2.5 کے لیے اونچی۔ کسی دن پر جانے کے لیے دبائیں۔' })} role="img" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onPick(Math.min(PN - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * PN)))) }} />
      <b style={{ left: `${((i + 0.5) / PN) * 100}%` }} aria-hidden="true" />
      <span className="mono" style={{ left: 0 }}>2025</span><span className="mono" style={{ left: `${(I26 / PN) * 100}%` }}>2026</span>
    </div>
  )
}

/* ------------------------------ one district ------------------------------ */
export const DistrictPanel = memo(function DistrictPanel({ sel, i, value, est, rank, when, onPick }: { sel: number; i: number; value: number; est: boolean; rank: number; when: string; onPick: (i: number) => void }) {
  const { l, t, lang } = useLang()
  const d = DISTRICTS[sel]
  const s = useMemo(() => stats26(d), [d])
  const b = bandOf(value)
  const save = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([districtCsv(d)], { type: 'text/csv' }))
    a.download = `${d.id}-pm25-daily.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  const lims: { n: number; k: number; t: Bi }[] = [
    { n: s.who, k: 15, t: { en: 'above the WHO daily guideline', ur: 'عالمی ادارۂ صحت کی روزانہ حد سے اوپر' } },
    { n: s.peqs, k: 35, t: { en: 'above Punjab’s own daily limit', ur: 'پنجاب کی اپنی روزانہ حد سے اوپر' } },
    { n: s.smog, k: 75, t: { en: 'more than double Punjab’s limit', ur: 'پنجاب کی حد کے دو گنا سے زیادہ' } },
  ]
  return (
    <div className="dpanel">
      <p className="mono !normal-case">{lang === 'ur' ? `${DIVISIONS[d.div]} ڈویژن` : `${d.div} division`} · {when}</p>
      <h3 className="display mt-1 text-[clamp(2rem,5vw,3rem)]">{l(d)}</h3>
      <div className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-1">
        <span className="num text-[clamp(4.4rem,13vw,7rem)]" dir="ltr">{est && <small className="text-[.45em]">≈</small>}{Math.round(value)}</span>
        <span className="mb-3 leading-snug"><span className="flex items-center gap-2 font-semibold"><Glyph i={b.i} size={22} />{t(b.nameKey)}</span><span className="text-[0.92rem]">{l({ en: `Rank ${rank} of 36, 1 is dirtiest`, ur: `36 میں درجہ ${rank}، 1 سب سے آلودہ` })}</span></span>
      </div>
      <p className="mt-2 text-[0.95rem]">{est ? l({ en: 'PAQI’s modelled estimate. No monitor here had a full day.', ur: 'PAQI کا ماڈل تخمینہ۔ یہاں کسی مانیٹر کا دن مکمل نہیں تھا۔' }) : l({ en: 'Measured by monitors on the ground.', ur: 'زمین پر لگے مانیٹروں سے ناپا گیا۔' })}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-sm" onClick={() => openSmoke({ mode: 'hold', value, title: { en: d.en, ur: d.ur }, sub: { en: when, ur: when } })}><Icon name="smoke" size={18} /><span>{l({ en: 'Stand in this smoke', ur: 'اس دھوئیں میں کھڑے ہوں' })}</span></button>
        <button className="btn btn-ghost btn-sm" onClick={save}><Icon name="down" size={16} /><span>CSV</span></button>
      </div>
      <Barcode d={d} i={i} onPick={onPick} />
      <p className="mono mt-7">{l({ en: `2026 so far, out of ${s.days} days`, ur: `2026 اب تک، ${s.days} دنوں میں سے` })}</p>
      <ul className="lims">
        {lims.map((x) => <li key={x.k}><span className="num" dir="ltr">{x.n}</span><span className="lim-bar" aria-hidden="true"><motion.i key={d.id} initial={{ scaleX: 0 }} animate={{ scaleX: x.n / s.days }} transition={{ duration: 0.9, ease: SETTLE }} /></span><span className="text-[0.92rem]">{l({ en: 'days', ur: 'دن' })} {l(x.t)} <bdi dir="ltr" className="opacity-75">({x.k})</bdi></span></li>)}
      </ul>
      <p className="mono mb-2 mt-6 !normal-case">{l({ en: 'Monthly average, µg/m³', ur: 'ماہانہ اوسط، مائیکروگرام' })}</p>
      <MonthLines label={l({ en: `Monthly PM2.5 in ${d.en}, 2025 and 2026`, ur: `${d.ur} میں ماہانہ PM2.5، 2025 اور 2026` })} series={[{ name: '2026', v: monthsOf(d, 2026) }, { name: '2025', v: monthsOf(d, 2025), dash: '2 6', w: 2.2 }]} />
      <p className="mt-3 text-[0.88rem]">{l({ en: `${s.measured >= 100 ? 'In 2026 every day here, or nearly every day, was measured.' : `In 2026, ${s.measured}% of this district’s days were measured and the rest estimated.`} New monitors were added between the years, so do not read a gap between the two lines as proof of change.`, ur: `${s.measured >= 100 ? '2026 میں یہاں تقریباً ہر دن ناپا گیا۔' : `2026 میں اس ضلع کے ${s.measured}% دن ناپے گئے، باقی تخمینہ ہیں۔`} دونوں برسوں کے درمیان نئے مانیٹر لگے، اس لیے دونوں لکیروں کے فرق کو تبدیلی کا ثبوت نہ سمجھیں۔` })}</p>
    </div>
  )
})
export const lastDayText = (lang: 'en' | 'ur') => fmtDate(PMETA.last, lang)
export { pIso }
