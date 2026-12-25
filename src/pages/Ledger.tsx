import { useEffect, useMemo, useRef, useState } from 'react'
import { animate, motion, useInView, useScroll, useSpring } from 'framer-motion'
import { EventWindow } from '../components/EventWindow'
import { LahoreDay } from '../components/LahoreDay'
import { TwoRecords } from '../components/TwoRecords'
import { useClarityRange } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Later, Reveal, SETTLE, useReduced } from '../motion'
import { BANDS, Glyph, bandOf, bandRange } from '../bands'
import { DAYS, MONTHS_LABEL, MONTHS_S, SEASON, STATS, YEARS, YMAX, monthIndex, monthLabel } from '../data/aq'
import { EVENTS, TYPE_LABEL, type EventType } from '../data/events'
import { fmtDate } from '../data/sources'
import { FLAG_LETTER, FLAG_MONTHS } from '../components/LedgerChart'
import { Contents, DownloadCsv, DrawGuess, NextPage, ThisDate } from '../components/Extras'
import { FetchedNote, Icon, PageHead, SectionHead, SourceChip, type IconName } from '../components/Bits'

const TYPE_ICON: Record<EventType, IconName> = { school: 'school', lockdown: 'lock', traffic: 'truck', other: 'hammer' }
const RealChip = () => {
  const { l } = useLang()
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="chip sourced !flex"><Icon name="check" size={13} />{l({ en: 'Real · preliminary', ur: 'اصلی · ابتدائی' })}</span>
      <SourceChip id="airnow-lahore" />
    </span>
  )
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(340)
  useEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(el)
    setW(Math.max(260, el.clientWidth))
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/* ---------------------------- count-up stat ---------------------------- */
function Count({ to, dec = 0 }: { to: number; dec?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduced = useReduced()
  useEffect(() => {
    if (!inView || !ref.current) return
    if (reduced) { ref.current.textContent = to.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }); return }
    const a = animate(0, to, { duration: 2.2, ease: SETTLE, onUpdate: (v) => { if (ref.current) ref.current.textContent = v.toLocaleString('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec }) } })
    return () => a.stop()
  }, [inView, to, dec, reduced])
  return <span ref={ref} dir="ltr">0</span>
}

function Stats() {
  const { l, lang } = useLang()
  const pct = Math.round((STATS.aboveWho / STATS.complete) * 100)
  const items: { n: React.ReactNode; t: Bi; src: string[] }[] = [
    { n: <Count to={STATS.complete} />, t: { en: `complete days out of ${STATS.total.toLocaleString('en-GB')} in the record`, ur: `ریکارڈ کے ${STATS.total} دنوں میں سے مکمل دن` }, src: ['nakai-repo'] },
    { n: <><Count to={pct} />%</>, t: { en: 'of those days were above the WHO 24-hour guideline of 15 µg/m³', ur: 'ان دنوں میں سے جو عالمی ادارۂ صحت کی 24 گھنٹے کی حد 15 مائیکروگرام سے اوپر تھے' }, src: ['who-2021'] },
    { n: <Count to={STATS.worst[1]} dec={1} />, t: { en: `µg/m³ on the worst day, ${fmtDate(STATS.worst[0], 'en')}`, ur: `مائیکروگرام بدترین دن، ${fmtDate(STATS.worst[0], 'ur')}` }, src: ['airnow-lahore'] },
    { n: <Count to={STATS.mean} dec={1} />, t: { en: 'µg/m³, the average of every complete day', ur: 'مائیکروگرام، تمام مکمل دنوں کی اوسط' }, src: ['airnow-lahore'] },
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((it, i) => (
        <Reveal key={i} delay={i * 0.08}>
          <div className="panel h-full p-5">
            <p className="num text-[clamp(2.4rem,5vw,3.4rem)]">{it.n}</p>
            <p className="mt-1 text-[0.95rem]">{l(it.t)}</p>
            <div className="mt-3 flex flex-wrap gap-2">{it.src.map((s) => <SourceChip key={s} id={s} />)}</div>
          </div>
        </Reveal>
      ))}
      <p className="col-span-full text-[0.85rem]">{l({ en: 'Counts and averages are computed by us from the daily record. A day counts only if at least 18 of its 24 hours were valid.', ur: 'شمار اور اوسط ہم نے روزانہ ریکارڈ سے نکالے ہیں۔ کوئی دن تبھی گنا جاتا ہے جب اس کے 24 میں سے کم از کم 18 گھنٹے درست ہوں۔' })}{lang === 'ur' ? '' : ''}</p>
    </div>
  )
}

/* ---------------------------- explore chart ---------------------------- */
function ExploreChart() {
  const { l, lang, t } = useLang()
  const reduced = useReduced()
  const [ref, w] = useWidth()
  const [yr, setYr] = useState<number | null>(null)
  const [focus, setFocus] = useState<number | null>(null)
  const [flags, setFlags] = useState(true)
  const [cur, setCur] = useState<number | null>(null)
  const [run, setRun] = useState(0)

  const idx = MONTHS_S.map((m, i) => (yr == null || +m.m.slice(0, 4) === yr ? i : -1)).filter((i) => i >= 0)
  const lo = idx[0], hi = idx[idx.length - 1]
  const h = w < 560 ? 290 : 380
  const ml = 40, mr = 14, mt = 18, mb = 30
  const iw = w - ml - mr, ih = h - mt - mb
  const x = (i: number) => ml + (hi === lo ? 0.5 : (i - lo) / (hi - lo)) * iw
  const y = (v: number) => mt + ih * (1 - Math.min(v, YMAX) / YMAX)

  const segs: number[][] = []
  idx.forEach((i) => {
    if (MONTHS_S[i].mean == null) return
    const last = segs[segs.length - 1]
    if (last && last[last.length - 1] === i - 1) last.push(i)
    else segs.push([i])
  })
  const P = (i: number) => `${x(i).toFixed(1)} ${y(MONTHS_S[i].mean as number).toFixed(1)}`
  const path = segs.map((s) => (s.length === 1 ? `M${P(s[0])}h0.1` : 'M' + s.map(P).join('L'))).join('')
  const half = idx.length > 1 ? iw / (idx.length - 1) / 2 : 10

  const dayList = DAYS.filter(([d, v]) => v != null && (yr == null || +d.slice(0, 4) === yr))
  const counts = BANDS.map((b) => dayList.filter(([, v]) => bandOf(v as number).i === b.i).length)
  const total = dayList.length

  const move = (clientX: number, el: SVGSVGElement) => {
    const r = el.getBoundingClientRect()
    const p = (clientX - r.left - ml) / iw
    setCur(Math.round(lo + Math.max(0, Math.min(1, p)) * (hi - lo)))
  }
  const m = cur != null ? MONTHS_S[cur] : null
  const dir = lang === 'ur' ? -1 : 1
  const evs = m ? EVENTS.filter((e) => e.date.startsWith(m.m)) : []

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label={l({ en: 'Choose a year', ur: 'سال منتخب کریں' })}>
        <button className="chip tab" aria-pressed={yr == null} onClick={() => { setYr(null); setCur(null) }}>{l({ en: 'All years', ur: 'تمام برس' })}</button>
        {YEARS.map((y0) => <button key={y0} className="chip tab" aria-pressed={yr === y0} onClick={() => { setYr(y0); setCur(null) }}>{y0}</button>)}
      </div>
      <div ref={ref} className="panel p-3 sm:p-5">
        <div className="mb-2 flex min-h-[3.4rem] flex-wrap items-end justify-between gap-3 px-1">
          <RealChip />
          <div className="text-end" aria-live="polite">
            <p className="mono">{m ? monthLabel(m.m, lang) : l({ en: 'Hover, touch or use arrow keys', ur: 'ماؤس لے جائیں، چھوئیں یا تیر والے بٹن' })}</p>
            {m && (
              <p className="flex items-center justify-end gap-2">
                <span className="num text-[2rem]">{m.mean ?? '–'}</span>
                {m.mean != null ? <><Glyph i={bandOf(m.mean).i} size={20} /><span className="text-[0.9rem]">{t(BANDS[bandOf(m.mean).i].nameKey)}</span></> : <span className="text-[0.9rem]">{l({ en: 'Gap', ur: 'خلا' })}</span>}
                <span className="mono">· {m.days} {l({ en: 'days', ur: 'دن' })}</span>
              </p>
            )}
          </div>
        </div>
        <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} role="img" tabIndex={0}
          aria-label={l({ en: 'Monthly mean PM2.5 at the U.S. Consulate Lahore. Use left and right arrow keys to move through months.', ur: 'امریکی قونصل خانہ لاہور پر ماہانہ اوسط PM2.5۔ مہینوں میں چلنے کے لیے بائیں اور دائیں تیر استعمال کریں۔' })}
          onPointerMove={(e) => move(e.clientX, e.currentTarget)} onPointerDown={(e) => move(e.clientX, e.currentTarget)} onPointerLeave={(e) => e.pointerType === 'mouse' && setCur(null)}
          onKeyDown={(e) => {
            const s = e.key === 'ArrowRight' ? dir : e.key === 'ArrowLeft' ? -dir : 0
            if (s) { e.preventDefault(); setCur((c) => Math.max(lo, Math.min(hi, c == null ? lo : c + s))) }
          }} style={{ touchAction: 'pan-y', display: 'block', direction: 'ltr' }}>
          {BANDS.map((b) => {
            const top = y(Math.min(b.to, YMAX)), bot = y(b.from)
            const on = focus == null || focus === b.i
            return <rect key={b.i} x={ml} width={iw} y={top} height={bot - top} fill={`url(#band-${b.i})`} opacity={on ? 0.6 : 0.08} style={{ transition: 'opacity .5s' }} />
          })}
          {[0, 100, 200, 300, 400].filter((v) => v <= YMAX).map((v) => (
            <g key={v}><line x1={ml} x2={ml + iw} y1={y(v)} y2={y(v)} stroke="#17352f" strokeOpacity=".15" /><text x={ml - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fontFamily="var(--font-mono)" fill="#17352f">{v}</text></g>
          ))}
          <line x1={ml} x2={ml + iw} y1={y(15)} y2={y(15)} stroke="#17352f" strokeDasharray="5 4" strokeWidth="1.3" />
          <text x={ml + iw} y={y(15) - 4} textAnchor="end" fontSize="9.5" fontFamily="var(--font-mono)" fill="#17352f">WHO 24h · 15</text>
          {idx.filter((i) => (yr == null ? MONTHS_S[i].m.endsWith('-01') : true)).map((i) => (
            <text key={i} x={x(i)} y={h - 8} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="#17352f">{yr == null ? MONTHS_S[i].m.slice(0, 4) : MONTHS_LABEL.en[+MONTHS_S[i].m.slice(5) - 1].slice(0, w < 560 ? 1 : 3)}</text>
          ))}
          {idx.filter((i) => MONTHS_S[i].mean == null).map((i) => <rect key={i} x={x(i) - half} width={half * 2} y={mt} height={ih} fill="url(#gap-hatch)" />)}
          <motion.path key={`${yr}-${run}`} d={path} fill="none" stroke="#17352f" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduced ? 0 : 1.6, ease: SETTLE }} />
          {yr != null && idx.map((i) => MONTHS_S[i].mean != null && <circle key={i} cx={x(i)} cy={y(MONTHS_S[i].mean as number)} r="3.5" fill="#fffaf0" stroke="#17352f" strokeWidth="1.6" />)}
          {flags && FLAG_MONTHS.map((fm) => {
            const i = monthIndex(fm + '-01')
            if (i < lo || i > hi) return null
            return <g key={fm}><line x1={x(i)} x2={x(i)} y1={mt + 14} y2={mt + ih} stroke="#17352f" strokeDasharray="3 4" /><circle cx={x(i)} cy={mt + 10} r="10" fill="#17352f" /><text x={x(i)} y={mt + 14} textAnchor="middle" fontSize="11" fill="#fffaf0" fontFamily="var(--font-mono)">{FLAG_LETTER(fm)}</text></g>
          })}
          {cur != null && <g><line x1={x(cur)} x2={x(cur)} y1={mt} y2={mt + ih} stroke="#17352f" strokeWidth="1.5" />{m?.mean != null && <circle cx={x(cur)} cy={y(m.mean)} r="6" fill="#e9a06b" stroke="#17352f" strokeWidth="2" />}</g>}
        </svg>
        {evs.length > 0 && (
          <motion.ul className="m-0 mt-3 grid list-none gap-1 p-0 px-1" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            {evs.map((e) => <li key={e.id} className="flex flex-wrap items-center gap-2 text-[0.92rem]"><Icon name={TYPE_ICON[e.type]} size={16} /><span>{fmtDate(e.date, lang)} · {l(e.title)}</span><SourceChip id={e.source} /></li>)}
          </motion.ul>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button className="btn btn-ghost btn-sm" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={16} />{l({ en: 'Replay', ur: 'دوبارہ چلائیں' })}</button>
        <button className="btn btn-ghost btn-sm" aria-pressed={flags} onClick={() => setFlags(!flags)}><Icon name={flags ? 'check' : 'cross'} size={16} />{l({ en: 'Policy event markers', ur: 'پالیسی واقعات کے نشان' })}</button>
        <DownloadCsv />
        <SourceChip id="who-2021" />
      </div>
      <p className="mono mt-8">{l({ en: 'Days in each band', ur: 'ہر درجے میں دن' })} · {yr ?? l({ en: 'all years', ur: 'تمام برس' })}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {BANDS.map((b) => (
          <button key={b.i} className="opt !flex items-center gap-3 !py-3" aria-pressed={focus === b.i} onClick={() => setFocus(focus === b.i ? null : b.i)}>
            <Glyph i={b.i} size={24} />
            <span className="flex-1 text-[0.95rem]">{t(b.nameKey)}<span className="mono block opacity-75" dir="ltr">{bandRange(b.i)}</span></span>
            <span className="num text-[1.5rem]">{counts[b.i]}<span className="mono ms-1 opacity-70">/ {total}</span></span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="epa-aqi-2024" /></div>
    </div>
  )
}

/* ---------------------------- season clock ---------------------------- */
function SeasonClock() {
  const { l, lang, t } = useLang()
  const reduced = useReduced()
  const [sel, setSel] = useState<number | null>(10)
  const R0 = 70, R1 = 200, S = 460, C = S / 2
  const max = Math.max(...SEASON.map((s) => s.mean ?? 0))
  const r = (v: number) => R0 + (v / max) * (R1 - R0)
  const arc = (k: number, v: number) => {
    const a0 = ((k - 0.42) / 12) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 0.42) / 12) * 2 * Math.PI - Math.PI / 2
    const rr = r(v)
    const p = (a: number, rad: number) => `${(C + rad * Math.cos(a)).toFixed(1)} ${(C + rad * Math.sin(a)).toFixed(1)}`
    return `M${p(a0, R0)}L${p(a0, rr)}A${rr} ${rr} 0 0 1 ${p(a1, rr)}L${p(a1, R0)}A${R0} ${R0} 0 0 0 ${p(a0, R0)}Z`
  }
  const s = sel != null ? SEASON[sel] : null
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[1fr_0.9fr]">
      <div className="panel mx-auto w-full max-w-[520px] p-3">
        <svg viewBox={`0 0 ${S} ${S}`} width="100%" role="img" aria-label={l({ en: 'Average PM2.5 for each calendar month, drawn as a clock. November and December are the longest bars.', ur: 'ہر مہینے کا اوسط PM2.5، گھڑی کی شکل میں۔ نومبر اور دسمبر کی پٹیاں سب سے لمبی ہیں۔' })} style={{ display: 'block' }}>
          {[100, 200, 300].filter((v) => v < max).map((v) => <circle key={v} cx={C} cy={C} r={r(v)} fill="none" stroke="#17352f" strokeOpacity=".15" strokeDasharray="2 4" />)}
          {SEASON.map((m) => m.mean != null && (
            <motion.path key={m.k} d={arc(m.k, m.mean)} fill={`url(#band-${bandOf(m.mean).i})`} stroke="#17352f" strokeWidth={sel === m.k ? 2.6 : 1.2}
              style={{ transformOrigin: `${C}px ${C}px`, cursor: 'pointer' }} tabIndex={0} role="button" aria-label={`${MONTHS_LABEL[lang][m.k]} ${m.mean} µg/m³`}
              onPointerEnter={() => setSel(m.k)} onFocus={() => setSel(m.k)} onClick={() => setSel(m.k)}
              initial={{ scale: reduced ? 1 : 0.4, opacity: reduced ? 1 : 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: reduced ? 0 : m.k * 0.07, duration: 0.9, ease: SETTLE }} />
          ))}
          {SEASON.map((m) => {
            const a = (m.k / 12) * 2 * Math.PI - Math.PI / 2
            return <text key={m.k} x={C + (R1 + 18) * Math.cos(a)} y={C + (R1 + 18) * Math.sin(a) + 4} textAnchor="middle" fontSize="13" fontFamily={lang === 'ur' ? 'var(--font-ur)' : 'var(--font-mono)'} fill="#17352f">{lang === 'ur' ? MONTHS_LABEL.ur[m.k] : MONTHS_LABEL.en[m.k]}</text>
          })}
          <circle cx={C} cy={C} r={R0 - 6} fill="#fffaf0" stroke="#17352f" strokeWidth="1.5" />
          {s && s.mean != null && <><text x={C} y={C - 2} textAnchor="middle" fontSize="34" fontFamily="var(--font-display)" fill="#17352f">{Math.round(s.mean)}</text><text x={C} y={C + 20} textAnchor="middle" fontSize="11" fontFamily="var(--font-mono)" fill="#17352f">µg/m³</text></>}
        </svg>
      </div>
      <div>
        {s && s.mean != null && (
          <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: SETTLE }}>
            <p className="mono">{MONTHS_LABEL[lang][s.k]}</p>
            <p className="display mt-2 text-[clamp(2rem,4.5vw,3.2rem)]"><bdi dir="ltr">{s.mean} µg/m³</bdi></p>
            <p className="mt-2 flex items-center gap-2"><Glyph i={bandOf(s.mean).i} size={22} />{t(BANDS[bandOf(s.mean).i].nameKey)}</p>
            <p className="mt-3 text-[1rem]">{l({ en: `Average of ${s.years} monthly means for this month, one per year that had enough complete days.`, ur: `اس مہینے کے ${s.years} ماہانہ اوسط کی اوسط، ہر اس سال سے ایک جس میں کافی مکمل دن تھے۔` })}</p>
          </motion.div>
        )}
        <p className="mt-6 max-w-[52ch] text-[1rem]">{l({ en: 'Smog in Lahore is a season. The bars swell from October, peak in November and December, and shrink again by the monsoon. That is also when the policies on this page were used.', ur: 'لاہور میں سموگ ایک موسم ہے۔ پٹیاں اکتوبر سے بڑھتی ہیں، نومبر اور دسمبر میں عروج پر ہوتی ہیں، اور مون سون تک پھر سکڑ جاتی ہیں۔ اسی وقت اس صفحے کی پالیسیاں بھی استعمال ہوئیں۔' })}</p>
        <div className="mt-4"><RealChip /></div>
      </div>
    </div>
  )
}

/* ---------------------------- every day, one dot ---------------------------- */
function DotYear() {
  const { l, lang, t } = useLang()
  const reduced = useReduced()
  const [ref, w] = useWidth()
  const [yr, setYr] = useState(2024)
  const [hov, setHov] = useState<string | null>(null)
  const map = useMemo(() => new Map(DAYS), [])
  const lab = 38
  const cell = Math.min(35, (w - lab - 8) / 31)
  const H = cell * 12 + 6
  const hv = hov ? map.get(hov) : undefined
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label={l({ en: 'Choose a year', ur: 'سال منتخب کریں' })}>
        {YEARS.map((y0) => <button key={y0} className="chip tab" aria-pressed={yr === y0} onClick={() => setYr(y0)}>{y0}</button>)}
      </div>
      <div ref={ref} className="panel p-3 sm:p-5">
        <div className="mb-3 flex min-h-[2.6rem] flex-wrap items-center justify-between gap-2 px-1">
          <RealChip />
          <p className="mono !normal-case" aria-live="polite">{hov ? `${fmtDate(hov, lang)} · ${hv == null ? l({ en: 'gap', ur: 'خلا' }) : `${hv} µg/m³ · ${t(BANDS[bandOf(hv).i].nameKey)}`}` : l({ en: 'Hover or tap a dot', ur: 'کسی نقطے پر ماؤس لے جائیں یا چھوئیں' })}</p>
        </div>
        <svg key={yr} width="100%" viewBox={`0 0 ${w} ${H}`} role="img" aria-label={l({ en: `Every day of ${yr} as a dot. Bigger, darker dots mean dirtier air. Hollow rings are gaps.`, ur: `${yr} کا ہر دن ایک نقطہ۔ بڑے اور گہرے نقطے مطلب زیادہ آلودہ ہوا۔ خالی دائرے خلا ہیں۔` })} style={{ display: 'block', direction: 'ltr' }} onPointerLeave={() => setHov(null)}>
          {Array.from({ length: 12 }, (_, mo) => (
            <g key={mo}>
              <text x={0} y={mo * cell + cell / 2 + 4} fontSize="10" fontFamily="var(--font-mono)" fill="#17352f">{MONTHS_LABEL.en[mo]}</text>
              {Array.from({ length: new Date(Date.UTC(yr, mo + 1, 0)).getUTCDate() }, (_, d) => {
                const iso = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(d + 1).padStart(2, '0')}`
                const inRec = map.has(iso)
                const v = map.get(iso)
                const cx = lab + d * cell + cell / 2, cy = mo * cell + cell / 2
                if (!inRec) return <circle key={d} cx={cx} cy={cy} r={1} fill="#17352f" opacity=".2" />
                if (v == null) return <circle key={d} cx={cx} cy={cy} r={cell * 0.22} fill="none" stroke="#17352f" strokeOpacity=".5" onPointerEnter={() => setHov(iso)} onClick={() => setHov(iso)} />
                const b = bandOf(v)
                return (
                  <circle key={d} cx={cx} cy={cy} r={cell * (0.16 + b.i * 0.055)} fill={b.color} stroke="#17352f" strokeWidth={hov === iso ? 2 : 0.6}
                    className={reduced ? '' : 'dot-in'} style={{ animationDelay: `${(mo * 31 + d) * 3}ms` }} onPointerEnter={() => setHov(iso)} onClick={() => setHov(iso)} />
                )
              })}
            </g>
          ))}
        </svg>
        <ul className="m-0 mt-4 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 px-1">
          {BANDS.map((b) => (
            <li key={b.i} className="inline-flex items-center gap-1.5 text-[0.82rem]">
              <svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r={3 + b.i * 1.1} fill={b.color} stroke="#17352f" strokeWidth=".6" /></svg>{t(b.nameKey)}
            </li>
          ))}
          <li className="inline-flex items-center gap-1.5 text-[0.82rem]"><svg width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="4" fill="none" stroke="#17352f" /></svg>{l({ en: 'Gap', ur: 'خلا' })}</li>
        </ul>
      </div>
    </div>
  )
}

/* ---------------------------- compare years ---------------------------- */
function CompareYears() {
  const { l, lang } = useLang()
  const [ref, w] = useWidth()
  const [a, setA] = useState(2020)
  const [b, setB] = useState(2024)
  const h = 260, ml = 36, mr = 10, mt = 12, mb = 28
  const iw = w - ml - mr, ih = h - mt - mb
  const x = (m: number) => ml + (m / 11) * iw
  const y = (v: number) => mt + ih * (1 - Math.min(v, YMAX) / YMAX)
  const val = (yr: number, m: number) => MONTHS_S.find((s) => s.m === `${yr}-${String(m + 1).padStart(2, '0')}`)?.mean ?? null
  const line = (yr: number) => {
    let d = '', pen = false
    for (let m = 0; m < 12; m++) {
      const v = val(yr, m)
      if (v == null) { pen = false; continue }
      d += `${pen ? 'L' : 'M'}${x(m).toFixed(1)} ${y(v).toFixed(1)}`
      pen = true
    }
    return d
  }
  const peak = (yr: number) => {
    let best: [number, number] | null = null
    for (let m = 0; m < 12; m++) { const v = val(yr, m); if (v != null && (!best || v > best[1])) best = [m, v] }
    return best
  }
  const pa = peak(a), pb = peak(b)
  const Sel = ({ v, set, id, txt }: { v: number; set: (n: number) => void; id: string; txt: Bi }) => (
    <label className="flex items-center gap-2" htmlFor={id}><span className="mono">{l(txt)}</span>
      <select id={id} className="field" value={v} onChange={(e) => set(+e.target.value)}>{YEARS.map((y0) => <option key={y0} value={y0}>{y0}</option>)}</select></label>
  )
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-4"><Sel v={a} set={setA} id="ya" txt={{ en: 'A (solid)', ur: 'الف (ٹھوس)' }} /><Sel v={b} set={setB} id="yb" txt={{ en: 'B (dotted)', ur: 'ب (نقطے دار)' }} /></div>
      <div ref={ref} className="panel p-3 sm:p-5">
        <div className="mb-2 px-1"><RealChip /></div>
        <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={l({ en: `Monthly mean PM2.5 in ${a} and ${b}.`, ur: `${a} اور ${b} میں ماہانہ اوسط PM2.5۔` })} style={{ display: 'block' }}>
          {[0, 100, 200, 300, 400].filter((v) => v <= YMAX).map((v) => <g key={v}><line x1={ml} x2={ml + iw} y1={y(v)} y2={y(v)} stroke="#17352f" strokeOpacity=".15" /><text x={ml - 6} y={y(v) + 4} textAnchor="end" fontSize="10" fontFamily="var(--font-mono)" fill="#17352f">{v}</text></g>)}
          {MONTHS_LABEL.en.map((m, i) => (w > 520 || i % 2 === 0) && <text key={i} x={x(i)} y={h - 8} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="#17352f">{m}</text>)}
          <motion.path key={`a${a}`} d={line(a)} fill="none" stroke="#17352f" strokeWidth="2.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: SETTLE }} />
          <motion.path key={`b${b}`} d={line(b)} fill="none" stroke="#17352f" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="1 6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: SETTLE }} />
        </svg>
        <p className="mt-3 px-1 text-[0.98rem]">
          {pa && pb && l({ en: `The worst month in ${a} was ${MONTHS_LABEL.en[pa[0]]} at ${pa[1]} µg/m³. In ${b} it was ${MONTHS_LABEL.en[pb[0]]} at ${pb[1]} µg/m³. Breaks in a line are months with too few complete days.`, ur: `${a} کا بدترین مہینہ ${MONTHS_LABEL.ur[pa[0]]} تھا، ${pa[1]} مائیکروگرام کے ساتھ۔ ${b} میں یہ ${MONTHS_LABEL.ur[pb[0]]} تھا، ${pb[1]} مائیکروگرام کے ساتھ۔ لکیر میں وقفے وہ مہینے ہیں جن میں مکمل دن کم تھے۔` })}
        </p>
        <p className="mt-2 px-1 text-[0.85rem]">{lang === 'ur' ? '2019 مئی سے اور 2025 فروری تک ہے۔' : '2019 starts in May and 2025 ends in February.'}</p>
      </div>
    </div>
  )
}

/* ---------------------------- timeline ---------------------------- */
function Timeline() {
  const { l, lang } = useLang()
  const [f, setF] = useState<EventType | 'all'>('all')
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const sp = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  const types = useMemo(() => Array.from(new Set(EVENTS.map((e) => e.type))), [])
  const list = [...EVENTS].sort((a, b) => a.date.localeCompare(b.date)).filter((e) => f === 'all' || e.type === f)
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={l({ en: 'Filter by type', ur: 'قسم کے لحاظ سے چھانٹیں' })}>
        <button className="chip tab" aria-pressed={f === 'all'} onClick={() => setF('all')}>{l({ en: 'All', ur: 'سب' })} · {EVENTS.length}</button>
        {types.map((tp) => <button key={tp} className="chip tab" aria-pressed={f === tp} onClick={() => setF(tp)}><Icon name={TYPE_ICON[tp]} size={15} />{l(TYPE_LABEL[tp])} · {EVENTS.filter((e) => e.type === tp).length}</button>)}
      </div>
      <div ref={ref} className="tl">
        <div className="tl-rail" aria-hidden="true"><motion.i style={{ scaleY: sp }} /></div>
        <ol className="m-0 grid list-none gap-5 p-0">
          {list.map((e, i) => {
            const v = MONTHS_S[monthIndex(e.date)]?.mean
            return (
              <Reveal key={e.id} delay={Math.min(i, 3) * 0.05}>
                <li className="panel relative p-5 sm:p-6">
                  <span className="tl-dot" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-3">
                    <time className="mono" dateTime={e.date}>{fmtDate(e.date, lang)}</time>
                    <span className="type-tag"><Icon name={TYPE_ICON[e.type]} size={14} />{l(TYPE_LABEL[e.type])}</span>
                    {FLAG_MONTHS.includes(e.date.slice(0, 7)) && <span className="chip !py-0.5">{FLAG_LETTER(e.date.slice(0, 7))}</span>}
                  </div>
                  <h3 className="display mt-3 text-[clamp(1.3rem,2.6vw,1.75rem)]">{l(e.title)}</h3>
                  <p className="mt-2 max-w-[62ch] text-[1rem]">{l(e.body)}</p>
                  <EventWindow date={e.date} />
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <SourceChip id={e.source} />
                    {v != null && <span className="mono !normal-case !tracking-normal text-[0.8rem]">{l({ en: `That month's mean: ${v} µg/m³`, ur: `اس مہینے کی اوسط: ${v} مائیکروگرام` })}</span>}
                  </div>
                </li>
              </Reveal>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

export default function Ledger() {
  useClarityRange(0.45, 1)
  const { l } = useLang()
  const TIPS: Bi[] = [
    { en: 'The line is the monthly mean of PM2.5, tiny particles that reach deep into the lungs. Higher means dirtier air.', ur: 'لکیر PM2.5 کی ماہانہ اوسط ہے، وہ باریک ذرات جو پھیپھڑوں میں گہرائی تک جاتے ہیں۔ جتنی اونچی، اتنی گندی ہوا۔' },
    { en: 'Hatched stripes are the six bands. Each also has its own shape and name, so you never need colour.', ur: 'دھاری دار پٹیاں چھ درجے ہیں۔ ہر ایک کی اپنی شکل اور نام ہے، اس لیے رنگ کی ضرورت نہیں۔' },
    { en: 'A hatched grey column is a gap: too few complete days. We show gaps instead of filling them in.', ur: 'دھاری دار سرمئی کالم خلا ہے: بہت کم مکمل دن۔ ہم خلا کو بھرنے کے بجائے دکھاتے ہیں۔' },
  ]
  return (
    <>
      <PageHead kind="record" title={{ en: 'Lahore’s air, beside the rules.', ur: 'لاہور کی ہوا، قواعد کے ساتھ۔' }} desc={{ en: 'Real hourly measurements from the U.S. Consulate in Lahore, May 2019 to February 2025, next to the policies Punjab used. Every number links to where it came from.', ur: 'امریکی قونصل خانہ لاہور کی اصل گھنٹہ وار پیمائشیں، مئی 2019 سے فروری 2025 تک، پنجاب کی پالیسیوں کے ساتھ۔ ہر عدد اپنے ماخذ سے جڑا ہے۔' }} />
      <Contents items={[
        { id: 'today', t: { en: 'One day', ur: 'ایک دن' } },
        { id: 'chart', t: { en: 'Explore', ur: 'کھوجیں' } },
        { id: 'guess', t: { en: 'Draw your guess', ur: 'اپنا اندازہ' } },
        { id: 'season', t: { en: 'The season', ur: 'موسم' } },
        { id: 'thisdate', t: { en: 'This date', ur: 'یہ تاریخ' } },
        { id: 'days', t: { en: 'Every day', ur: 'ہر دن' } },
        { id: 'compare', t: { en: 'Compare', ur: 'موازنہ' } },
        { id: 'two', t: { en: 'Two monitors', ur: 'دو ریکارڈ' } },
        { id: 'timeline', t: { en: 'Policies', ur: 'پالیسیاں' } },
      ]} />
      <Later>
      <section className="wrap py-8">
        <div className="grid gap-3 md:grid-cols-3">{TIPS.map((tp, i) => <Reveal key={i} delay={i * 0.08}><p className="panel h-full p-5 text-[0.98rem]">{l(tp)}</p></Reveal>)}</div>
      </section>
      <section className="wrap py-[clamp(2rem,5vh,3.5rem)]"><Stats /></section>
      <LahoreDay />
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]" id="chart">
        <Reveal><SectionHead title={{ en: 'Move through the months.', ur: 'مہینوں میں چلیں۔' }} body={{ en: 'Pick a year, then hover or use the arrow keys. Lettered flags are months with sourced policy events.', ur: 'کوئی سال چنیں، پھر ماؤس یا تیر والے بٹن استعمال کریں۔ حرف والے جھنڈے وہ مہینے ہیں جن میں ماخذ والے پالیسی واقعات ہوئے۔' }} /></Reveal>
        <Reveal><ExploreChart /></Reveal>
      </section>
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]" id="guess">
        <Reveal><SectionHead title={{ en: 'Draw the year before you see it.', ur: 'دیکھنے سے پہلے سال کی لکیر خود بنائیں۔' }} body={{ en: 'How dirty is the air in each month, on average? Draw your guess from January to December, then reveal what the monitor recorded.', ur: 'ہر مہینے ہوا اوسطاً کتنی گندی ہوتی ہے؟ جنوری سے دسمبر تک اپنا اندازہ بنائیں، پھر دیکھیں مانیٹر نے کیا ریکارڈ کیا۔' }} /></Reveal>
        <Reveal><DrawGuess /></Reveal>
      </section>
      <section className="wrap cv py-[clamp(2.5rem,6vh,4.5rem)]" id="season">
        <Reveal><SectionHead title={{ en: 'A year, as a clock.', ur: 'ایک سال، گھڑی کی شکل میں۔' }} /></Reveal>
        <SeasonClock />
      </section>
      <section className="wrap cv py-[clamp(2.5rem,6vh,4.5rem)]" id="thisdate">
        <Reveal><SectionHead title={{ en: 'One date, every year.', ur: 'ایک تاریخ، ہر سال۔' }} body={{ en: 'It opens on today. Try a birthday, an exam or the first day of a school closure.', ur: 'یہ آج کی تاریخ پر کھلتا ہے۔ کوئی سالگرہ، امتحان یا اسکول بندش کا پہلا دن آزمائیں۔' }} /></Reveal>
        <Reveal><ThisDate /></Reveal>
      </section>
      <section className="wrap cv py-[clamp(2.5rem,6vh,4.5rem)]" id="days">
        <Reveal><SectionHead title={{ en: 'One dot for every day.', ur: 'ہر دن کے لیے ایک نقطہ۔' }} body={{ en: 'Rows are months and columns are days. The dirtier the air, the bigger and darker the dot.', ur: 'قطاریں مہینے ہیں اور کالم دن۔ ہوا جتنی گندی، نقطہ اتنا بڑا اور گہرا۔' }} /></Reveal>
        <Reveal><DotYear /></Reveal>
      </section>
      <section className="wrap cv py-[clamp(2.5rem,6vh,4.5rem)]" id="compare">
        <Reveal><SectionHead title={{ en: 'Put two years side by side.', ur: 'دو برسوں کو آمنے سامنے رکھیں۔' }} /></Reveal>
        <Reveal><CompareYears /></Reveal>
      </section>
      <section className="wrap cv scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]" id="two">
        <Reveal><SectionHead title={{ en: 'Why we never join the two records.', ur: 'ہم دونوں ریکارڈ کیوں نہیں جوڑتے۔' }} /></Reveal>
        <Reveal><TwoRecords /></Reveal>
      </section>
      <section className="wrap cv py-[clamp(2.5rem,6vh,4.5rem)]" id="timeline">
        <Reveal><SectionHead title={{ en: 'What was done, and when.', ur: 'کیا کیا گیا، اور کب۔' }} body={{ en: 'Each event links to the news report it came from. They run from 2023 to December 2026 and cover all of Punjab. The small charts show Lahore’s daily PM2.5 for a week on each side. They are context, not proof that a policy worked or failed, because weather moves smog too.', ur: 'ہر واقعہ اپنی خبری رپورٹ سے جڑا ہے۔ یہ 2023 سے دسمبر 2026 تک پورے پنجاب کے ہیں۔ چھوٹے چارٹ واقعے سے ایک ہفتہ پہلے اور بعد لاہور کا روزانہ PM2.5 دکھاتے ہیں۔ یہ سیاق و سباق ہیں، اس بات کا ثبوت نہیں کہ پالیسی کامیاب یا ناکام رہی، کیونکہ موسم بھی سموگ کو بدلتا ہے۔' }} /></Reveal>
        <Timeline />
        <div className="mt-8"><FetchedNote /></div>
      </section>
      <NextPage to="/causes" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'Where does the smoke come from?', ur: 'دھواں کہاں سے آتا ہے؟' }} />
      </Later>
    </>
  )
}
