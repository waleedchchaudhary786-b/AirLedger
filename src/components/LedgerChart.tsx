import { useEffect, useRef, useState } from 'react'
import { motion, useTransform, type MotionValue } from 'framer-motion'
import { BANDS, Glyph } from '../bands'
import { useLang } from '../i18n'
import { MONTHS_S, N, YMAX, monthIndex, monthLabel } from '../data/aq'
import { EVENTS } from '../data/events'
import { SourceChip } from './Bits'

/**
 * REAL chart. Monthly mean PM2.5 at the U.S. Consulate Lahore monitor (preliminary AirNow data).
 * The line draws as you scroll. Months with fewer than 15 complete days are hatched gaps.
 * Flags mark months with sourced policy events.
 */
export const FLAG_MONTHS = Array.from(new Set(EVENTS.map((e) => e.date.slice(0, 7)).filter((m) => monthIndex(m + '-01') >= 0))).sort()
export const FLAG_LETTER = (m: string) => String.fromCharCode(65 + FLAG_MONTHS.indexOf(m))

function Flag({ x, top, bottom, label, at, progress }: { x: number; top: number; bottom: number; label: string; at: number; progress: MotionValue<number> }) {
  const o = useTransform(progress, [at - 0.025, at + 0.01], [0, 1])
  return (
    <motion.g style={{ opacity: o }}>
      <line x1={x} x2={x} y1={top + 14} y2={bottom} stroke="#17352f" strokeWidth="1.2" strokeDasharray="3 4" />
      <circle cx={x} cy={top + 10} r="10" fill="#17352f" />
      <text x={x} y={top + 14} textAnchor="middle" fontSize="11" fontWeight="600" fill="#fffaf0" fontFamily="var(--font-mono)">{label}</text>
    </motion.g>
  )
}

export function LedgerChart({ progress }: { progress: MotionValue<number> }) {
  const { t, l, lang } = useLang()
  const wrap = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(340)
  useEffect(() => {
    const el = wrap.current!
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(el)
    setW(Math.max(260, el.clientWidth))
    return () => ro.disconnect()
  }, [])

  const narrow = w < 560
  const h = narrow ? 290 : 390
  const ml = narrow ? 34 : 216
  const mr = narrow ? 10 : 18
  const mt = 14
  const mb = 32
  const iw = w - ml - mr
  const ih = h - mt - mb
  const x = (i: number) => ml + (i / (N - 1)) * iw
  const y = (v: number) => mt + ih * (1 - Math.min(v, YMAX) / YMAX)

  const g = useRef({ ml, iw, mt, ih })
  g.current = { ml, iw, mt, ih }
  const idxOf = (p: number) => Math.round(Math.min(1, Math.max(0, p)) * (N - 1))
  const cx = useTransform(progress, (p) => g.current.ml + Math.min(1, Math.max(0, p)) * g.current.iw)
  const cy = useTransform(progress, (p) => {
    const v = MONTHS_S[idxOf(p)].mean
    return v == null ? -60 : g.current.mt + g.current.ih * (1 - Math.min(v, YMAX) / YMAX)
  })
  const out = useTransform(progress, (p) => `${(Math.min(1, Math.max(0, p)) - 1) * 100}%`)
  const back = useTransform(progress, (p) => `${(1 - Math.min(1, Math.max(0, p))) * 100}%`)
  const lRef = useRef(l)
  lRef.current = l
  const langRef = useRef(lang)
  langRef.current = lang
  const readout = useTransform(progress, (p) => {
    const m = MONTHS_S[idxOf(p)]
    return m.mean == null ? lRef.current({ en: 'No data', ur: 'ڈیٹا موجود نہیں' }) : String(Math.round(m.mean))
  })
  const when = useTransform(progress, (p) => monthLabel(MONTHS_S[idxOf(p)].m, langRef.current))

  const runs: number[][] = []
  MONTHS_S.forEach((m, i) => {
    if (m.mean == null) return
    const last = runs[runs.length - 1]
    if (last && last[last.length - 1] === i - 1) last.push(i)
    else runs.push([i])
  })
  const pt = (i: number) => `${x(i).toFixed(1)} ${y(MONTHS_S[i].mean as number).toFixed(1)}`
  const line = runs.map((r) => (r.length === 1 ? `M${pt(r[0])}h0.1` : 'M' + r.map(pt).join('L'))).join('')
  const area = runs.map((r) => `M${x(r[0]).toFixed(1)} ${y(0)}L` + r.map(pt).join('L') + `L${x(r[r.length - 1]).toFixed(1)} ${y(0)}Z`).join('')
  const gaps = MONTHS_S.map((m, i) => (m.mean == null ? i : -1)).filter((i) => i >= 0)
  const half = iw / (N - 1) / 2
  const years = MONTHS_S.map((m, i) => (m.m.endsWith('-01') ? i : -1)).filter((i) => i >= 0)

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip sourced">{l({ en: 'Real · preliminary', ur: 'اصلی · ابتدائی' })}</span>
          <SourceChip id="airnow-lahore" />
        </div>
        <p className="mono flex items-baseline gap-2">
          <motion.span>{when}</motion.span>
          <motion.span className="num text-[1.9rem] normal-case tracking-normal" style={{ letterSpacing: '-0.03em', fontFamily: 'var(--font-display)' }}>{readout}</motion.span>
          <span className="!normal-case">µg/m³</span>
        </p>
      </div>

      <div ref={wrap} dir="ltr" className="relative w-full overflow-hidden">
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={l({ en: 'Monthly mean PM2.5 at the U.S. Consulate Lahore, May 2019 to February 2025, with policy events marked.', ur: 'امریکی قونصل خانہ لاہور پر ماہانہ اوسط PM2.5، مئی 2019 سے فروری 2025، پالیسی واقعات کے نشانات کے ساتھ۔' })} style={{ display: 'block', overflow: 'visible' }}>
          {BANDS.map((b) => {
            const top = y(Math.min(b.to, YMAX))
            const bottom = y(b.from)
            const mid = (top + bottom) / 2
            const room = bottom - top
            return (
              <g key={b.i}>
                <rect x={ml} y={top} width={iw} height={room} fill={`url(#band-${b.i})`} />
                <line x1={ml} x2={ml + iw} y1={top} y2={top} stroke="#17352f" strokeOpacity="0.22" />
                {room >= 16 && <g transform={`translate(${narrow ? ml - 28 : ml - 206},${mid - 9})`} color="#17352f"><Glyph i={b.i} size={18} /></g>}
                {!narrow && room >= 16 && (
                  <text x={ml - 180} y={mid + 4} fontSize={lang === 'ur' ? 12 : 11.5} fill="#17352f" fontFamily={lang === 'ur' ? 'var(--font-ur)' : 'var(--font-sans)'} fontWeight="500">
                    {t(b.nameKey)}
                  </text>
                )}
              </g>
            )
          })}
          {[100, 200, 300, 400].filter((v) => v <= YMAX).map((v) => (
            <text key={v} x={ml + 4} y={y(v) - 3} fontSize="9.5" fontFamily="var(--font-mono)" fill="#17352f" opacity=".7">{v}</text>
          ))}
          {FLAG_MONTHS.map((m) => {
            const i = monthIndex(m + '-01')
            return i < 0 ? null : <Flag key={m} x={x(i)} top={mt} bottom={mt + ih} label={FLAG_LETTER(m)} at={i / (N - 1)} progress={progress} />
          })}
          <line x1={ml} x2={ml + iw} y1={mt + ih} y2={mt + ih} stroke="#17352f" strokeWidth="1.5" />
          {years.map((i) => (
            <g key={i}>
              <line x1={x(i)} x2={x(i)} y1={mt + ih} y2={mt + ih + 5} stroke="#17352f" />
              <text x={i > N - 6 ? ml + iw : x(i) + 3} textAnchor={i > N - 6 ? 'end' : 'start'} y={h - 8} fontSize="11" fill="#17352f" fontFamily="var(--font-mono)">{narrow ? `'${MONTHS_S[i].m.slice(2, 4)}` : MONTHS_S[i].m.slice(0, 4)}</text>
            </g>
          ))}
        </svg>
        {/* The line is one still picture behind a sliding curtain, so drawing it only moves two layers. */}
        <motion.div className="curtain" style={{ left: ml, width: iw, height: h, x: out }} aria-hidden="true">
          <motion.div style={{ x: back, width: iw, height: h }}>
            <svg width={iw} height={h} viewBox={`${ml} 0 ${iw} ${h}`} style={{ display: 'block' }}>
              <defs>
                <linearGradient id="area-fade" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#17352f" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#17352f" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {gaps.map((i) => <rect key={i} x={x(i) - half} y={mt} width={half * 2} height={ih} fill="url(#gap-hatch)" />)}
              <path d={area} fill="url(#area-fade)" />
              <path d={line} fill="none" stroke="#17352f" strokeWidth={narrow ? 2 : 2.4} strokeLinejoin="round" strokeLinecap="round" />
            </svg>
          </motion.div>
        </motion.div>
        <motion.span className="chart-sun" style={{ x: cx, y: cy }} aria-hidden="true" />
      </div>

      <ul className="mt-4 grid gap-2 px-1 text-[0.9rem] sm:grid-cols-2">
        {FLAG_MONTHS.map((m) => (
          <li key={m} className="flex items-center gap-2">
            <span className="inline-grid h-5 min-w-[1.6rem] shrink-0 place-items-center rounded-full bg-[var(--color-ink)] px-1.5 text-[0.65rem] font-semibold leading-none text-[var(--color-pearl)]">{FLAG_LETTER(m)}</span>
            {monthLabel(m, lang)} · {EVENTS.filter((e) => e.date.startsWith(m)).length} {l({ en: 'sourced policy events', ur: 'ماخذ والے پالیسی واقعات' })}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <svg width="20" height="20" aria-hidden="true"><rect width="20" height="20" rx="4" fill="url(#gap-hatch)" stroke="#17352f" strokeOpacity=".5" /></svg>
          <span>{l({ en: 'Gap: fewer than 15 complete days that month. We never fill it in.', ur: 'خلا: اس مہینے 15 سے کم مکمل دن۔ ہم اسے کبھی نہیں بھرتے۔' })}</span>
        </li>
        <li className="col-span-full mt-1 flex flex-wrap gap-x-4 gap-y-1">
          {BANDS.map((b) => (
            <span key={b.i} className="inline-flex items-center gap-1.5 text-[0.82rem]"><Glyph i={b.i} size={16} />{t(b.nameKey)}</span>
          ))}
        </li>
      </ul>
      <p className="mt-3 px-1 text-[0.85rem]">{l({ en: 'Bands are defined for 24-hour values. A monthly mean is set against them only as a guide.', ur: 'درجے 24 گھنٹے کی اقدار کے لیے بنے ہیں۔ ماہانہ اوسط کو ان کے سامنے صرف رہنمائی کے لیے رکھا گیا ہے۔' })}</p>
    </div>
  )
}
