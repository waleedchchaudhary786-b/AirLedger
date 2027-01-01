import { before, jumpTo, useParts } from '../route'
import { useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { BRAND } from '../brand'
import { useClarity } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Reveal, SETTLE, useReduced } from '../motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { DAYS, META, MONTHS_LABEL, SEASON, YEARS } from '../data/aq'
import { fmtDate } from '../data/sources'
import { Icon, SourceChip } from './Bits'
import { Mark } from './Logo'
import { TONE, cutScene } from './cutPaper'
import { papers, worldOf } from './world'

const VAL = new Map(DAYS)

/* ------------------------------ contents ------------------------------ */
export function Contents({ items }: { items: { id: string; t: Bi }[] }) {
  const { l } = useLang()
  useParts(items)
  return (
    <nav className="tabs" aria-label={l({ en: 'On this page', ur: 'اس صفحے پر' })}>
      <ol className="contents-row">
        {items.map((it, i) => (
          <motion.li key={it.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.06, duration: 0.6, ease: SETTLE }}>
            <button onClick={() => jumpTo(it.id)}>
              <span>{l(it.t)}</span>
            </button>
          </motion.li>
        ))}
      </ol>
    </nav>
  )
}

/* ------------------------------ next page ------------------------------ */
export function NextPage({ to, title, kicker }: { to: string; title: Bi; kicker: Bi }) {
  const { l } = useLang()
  const { t } = useLang(), { pathname } = useLocation(), back = before(pathname)
  const ref = useRef<HTMLAnchorElement>(null), run = useInView(ref), w = worldOf(to)
  return (
    <section className="sheet onward" data-k="1" data-cut="1" style={{ ...papers(w), ['--sh' as string]: TONE[w][0] }}>
      <Link ref={ref} to={to} className="onward-a wrap">
        <span className="onward-say"><span className="mono">{l(kicker)}</span><span className="display">{l(title)}</span><span className="onward-go"><span className="arrow" aria-hidden="true">→</span></span></span>
        <span className="onward-art" aria-hidden="true" dir="ltr"><svg viewBox="80 0 440 260" preserveAspectRatio="xMidYMax slice" className="ks cut" data-run={run ? '1' : '0'} dangerouslySetInnerHTML={{ __html: cutScene(w) }} /></span>
      </Link>
      <div className="wrap onward-b">{back && <Link to={back.to} className="onward-p"><span className="arrow" aria-hidden="true">←</span><span>{l({ en: 'Back to', ur: 'واپس' })} <strong>{t(back.k)}</strong></span></Link>}</div>
    </section>
  )
}

/* ------------------------------ csv ------------------------------ */
export function DownloadCsv() {
  const { l } = useLang()
  const save = () => {
    const rows = [
      `# Daily mean PM2.5 (ug/m3), ${META.site}. Preliminary EPA AirNow data, not fully verified or validated.`,
      `# Quality-checked daily file: ${META.upstream} (CC BY 4.0), commit ${META.commit}. Fetched ${META.fetched}.`,
      '# Blank value = gap (fewer than 18 valid hours).',
      'date,pm25_ug_m3',
      ...DAYS.map(([d, v]) => `${d},${v ?? ''}`),
    ]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }))
    a.download = 'lahore-pm25-daily.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  return <button className="btn btn-ghost btn-sm" onClick={save}><Icon name="down" size={16} /><span>{l({ en: 'Download the data (CSV)', ur: 'ڈیٹا ڈاؤن لوڈ کریں (CSV)' })}</span></button>
}

/* ------------------------------ draw your guess ------------------------------ */
const GMAX = 350
export function DrawGuess() {
  const { l, lang } = useLang()
  const reduced = useReduced()
  const [g, setG] = useState<(number | null)[]>(() => Array(12).fill(null))
  const [cur, setCur] = useState(0)
  const [shown, setShown] = useState(false)
  const last = useRef<{ m: number; v: number } | null>(null)
  const [wide] = useState(() => innerWidth > 760)
  const W = wide ? 1060 : 400, H = wide ? 400 : 300, L = 44, R = 16, T = 16, B = 34
  const x = (m: number) => L + (m / 11) * (W - L - R)
  const y = (v: number) => T + (H - T - B) * (1 - v / GMAX)
  const full = g.every((v) => v != null)
  const put = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const py = ((e.clientY - r.top) / r.height) * H
    const m = Math.max(0, Math.min(11, Math.round(((px - L) / (W - L - R)) * 11)))
    const v = Math.max(0, Math.min(GMAX, Math.round((1 - (py - T) / (H - T - B)) * GMAX)))
    const p = last.current
    last.current = { m, v }
    setCur(m)
    setG((old) => {
      const n = [...old]
      n[m] = v
      if (p && Math.abs(p.m - m) > 1) {
        const s = Math.sign(m - p.m)
        for (let k = p.m + s; k !== m; k += s) n[k] = Math.round(p.v + ((v - p.v) * (k - p.m)) / (m - p.m))
      }
      return n
    })
  }
  const path = (vs: (number | null)[]) => {
    let d = '', pen = false
    vs.forEach((v, m) => { if (v == null) { pen = false; return } d += `${pen ? 'L' : 'M'}${x(m).toFixed(1)} ${y(v).toFixed(1)}`; pen = true })
    return d
  }
  const real = SEASON.map((s) => s.mean)
  const err = full ? Math.round(g.reduce((a: number, v, m) => a + Math.abs((v as number) - (real[m] ?? 0)), 0) / 12) : 0
  const top = (vs: (number | null)[]) => vs.reduce((b: number, v, i) => ((v ?? -1) > (vs[b] ?? -1) ? i : b), 0)
  const mine = top(g), theirs = top(real)
  const M = MONTHS_LABEL[lang]
  return (
    <div className="panel p-3 sm:p-6">
      <div className="mb-2 flex min-h-[2.4rem] flex-wrap items-center justify-between gap-2 px-1">
        <p className="mono !normal-case">{shown ? l({ en: 'Solid line: the record. Dotted: your guess.', ur: 'ٹھوس لکیر: ریکارڈ۔ نقطے دار: آپ کا اندازہ۔' }) : full ? l({ en: 'Ready. Reveal the record.', ur: 'تیار۔ ریکارڈ دیکھیں۔' }) : l({ en: 'Drag across the months to draw', ur: 'مہینوں پر انگلی یا ماؤس گھسیٹ کر لکیر بنائیں' })}</p>
        <p className="mono !normal-case" aria-live="polite">{g[cur] != null && !shown ? `${M[cur]} · ${g[cur]} µg/m³` : ''}</p>
      </div>
      <svg className="guess" viewBox={`0 0 ${W} ${H}`} width="100%" tabIndex={0} role="group" style={{ display: 'block', direction: 'ltr', touchAction: shown ? 'auto' : 'none', cursor: shown ? 'default' : 'crosshair' }}
        aria-label={l({ en: 'Draw your guess for each month. Left and right arrows choose a month, up and down change the value.', ur: 'ہر مہینے کا اندازہ بنائیں۔ دائیں بائیں تیر مہینہ چنتے ہیں، اوپر نیچے تیر مقدار بدلتے ہیں۔' })}
        onPointerDown={(e) => { if (shown) return; e.currentTarget.setPointerCapture(e.pointerId); last.current = null; put(e) }}
        onPointerMove={(e) => { if (!shown && e.buttons) put(e) }}
        onPointerUp={() => (last.current = null)}
        onKeyDown={(e) => {
          if (shown) return
          const k = e.key
          if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); setCur((c) => Math.max(0, Math.min(11, c + (k === 'ArrowRight' ? 1 : -1)))) }
          if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); setG((o) => o.map((v, m) => (m === cur ? Math.max(0, Math.min(GMAX, (v ?? 100) + (k === 'ArrowUp' ? 10 : -10))) : v))) }
        }}>
        {[0, 100, 200, 300].map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#17352f" strokeOpacity=".18" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fontFamily="var(--font-mono)" fill="#17352f">{v}</text></g>)}
        {MONTHS_LABEL.en.map((m, i) => <text key={m} x={x(i)} y={H - 10} textAnchor="middle" fontSize="12" fontFamily="var(--font-mono)" fill="#17352f" fontWeight={cur === i && !shown ? 700 : 400}>{wide ? m : m[0]}</text>)}
        {!shown && <line x1={x(cur)} x2={x(cur)} y1={T} y2={H - B} stroke="#17352f" strokeOpacity=".25" strokeDasharray="3 5" />}
        {!shown && g.every((v) => v == null) && !reduced && (
          <motion.circle r="9" fill="#e9a06b" stroke="#17352f" strokeWidth="2" initial={{ x: x(1), y: y(120) }} animate={{ x: [x(1), x(5), x(10)], y: [y(120), y(120), y(120)], opacity: [0, 1, 0] }} transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 0.6 }} />
        )}
        <path d={path(g)} fill="none" stroke={shown ? '#17352f' : '#b3701a'} strokeWidth={shown ? 2.5 : 4.5} strokeDasharray={shown ? '1 8' : undefined} strokeLinecap="round" strokeLinejoin="round" />
        {!shown && g.map((v, m) => v != null && <circle key={m} cx={x(m)} cy={y(v)} r="4.5" fill="#fffaf0" stroke="#b3701a" strokeWidth="2" />)}
        {shown && (
          <>
            <motion.path d={path(real)} fill="none" stroke="#17352f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduced ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }} />
            {real.map((v, m) => v != null && <motion.circle key={m} cx={x(m)} cy={y(v)} r="5.5" fill="#e9a06b" stroke="#17352f" strokeWidth="2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduced ? 0 : 0.15 + m * 0.15 }} />)}
          </>
        )}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
        <button className="btn btn-sm" disabled={!full || shown} onClick={() => setShown(true)}><Icon name="check" size={16} /><span>{l({ en: 'Reveal the record', ur: 'ریکارڈ دیکھیں' })}</span></button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setShown(false); setG(Array(12).fill(null)) }}><Icon name="reset" size={16} /><span>{l({ en: 'Start again', ur: 'دوبارہ شروع' })}</span></button>
        <SourceChip id="airnow-lahore" />
      </div>
      <AnimatePresence>
        {shown && (
          <motion.p className="mt-4 max-w-[62ch] px-1 text-[1.05rem]" aria-live="polite" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: reduced ? 0 : 1.7, duration: 0.6 }}>
            {l({
              en: `On average you were ${err} µg/m³ away each month. ${mine === theirs ? `You picked the right peak, ${MONTHS_LABEL.en[theirs]}.` : `You put the peak in ${MONTHS_LABEL.en[mine]}. In the record it is ${MONTHS_LABEL.en[theirs]}.`}`,
              ur: `اوسطاً آپ ہر مہینے ${err} مائیکروگرام دور تھے۔ ${mine === theirs ? `آپ نے درست عروج چنا، ${MONTHS_LABEL.ur[theirs]}۔` : `آپ نے عروج ${MONTHS_LABEL.ur[mine]} میں رکھا۔ ریکارڈ میں یہ ${MONTHS_LABEL.ur[theirs]} ہے۔`}`,
            })}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------ this date, every year ------------------------------ */
export function ThisDate() {
  const { l, lang, t } = useLang()
  const reduced = useReduced()
  const now = new Date()
  const [mo, setMo] = useState(now.getMonth())
  const [dy, setDy] = useState(now.getDate())
  const max = new Date(Date.UTC(2024, mo + 1, 0)).getUTCDate()
  const day = Math.min(dy, max)
  const key = `${String(mo + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  const rows = useMemo(() => YEARS.map((yr) => ({ yr, v: VAL.get(`${yr}-${key}`), inRec: VAL.has(`${yr}-${key}`) })), [key])
  const vals = rows.filter((r) => r.v != null).map((r) => r.v as number)
  const hi = Math.max(100, ...vals)
  const over = vals.filter((v) => v > 15).length
  return (
    <div className="panel p-4 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <Icon name="calendar" size={22} />
        <label className="sr-only" htmlFor="td-m">{l({ en: 'Month', ur: 'مہینہ' })}</label>
        <select id="td-m" className="field" value={mo} onChange={(e) => setMo(+e.target.value)}>{MONTHS_LABEL[lang].map((m, i) => <option key={i} value={i}>{m}</option>)}</select>
        <label className="sr-only" htmlFor="td-d">{l({ en: 'Day', ur: 'دن' })}</label>
        <select id="td-d" className="field" value={day} onChange={(e) => setDy(+e.target.value)}>{Array.from({ length: max }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
        <SourceChip id="airnow-lahore" />
      </div>
      <ol className="pillars" dir="ltr">
        {rows.map((r, i) => (
          <li key={r.yr}>
            <span className="num text-[clamp(1.1rem,2.6vw,1.9rem)]">{r.v == null ? '–' : Math.round(r.v)}</span>
            <span className="pillar">
              {r.v == null ? <span className="pillar-gap" /> : (
                <motion.span key={key} className="pillar-fill" style={{ height: `${Math.max(3, (r.v / hi) * 100)}%`, background: BANDS[bandOf(r.v).i].color }} initial={{ scaleY: reduced ? 1 : 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.9, ease: SETTLE }} />
              )}
            </span>
            <span className="flex h-6 items-center" title={r.v == null ? '' : t(BANDS[bandOf(r.v).i].nameKey)}>{r.v != null && <><Glyph i={bandOf(r.v).i} size={20} /><span className="sr-only">{t(BANDS[bandOf(r.v).i].nameKey)}</span></>}</span>
            <span className="mono">{r.yr}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 max-w-[62ch]" aria-live="polite">
        {vals.length === 0
          ? l({ en: 'No complete record for this date in any year.', ur: 'کسی بھی سال میں اس تاریخ کا مکمل ریکارڈ نہیں۔' })
          : l({ en: `This date has ${vals.length} complete ${vals.length === 1 ? 'reading' : 'readings'}. ${over} of ${vals.length} were above the WHO 24-hour guideline of 15 µg/m³. A dash means no complete record.`, ur: `اس تاریخ کی ${vals.length} مکمل ریڈنگز ہیں۔ ${vals.length} میں سے ${over} عالمی ادارۂ صحت کی 24 گھنٹے کی حد 15 مائیکروگرام سے اوپر تھیں۔ لکیر کا مطلب ہے مکمل ریکارڈ موجود نہیں۔` })}{' '}
        <SourceChip id="who-2021" />
      </p>
    </div>
  )
}

/* ------------------------------ before and after a policy ------------------------------ */
const addDays = (iso: string, n: number) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10)
/* ------------------------------ share card ------------------------------ */
export function ShareDay({ day, value }: { day: string; value: number }) {
  const { l, t, lang } = useLang()
  const [busy, setBusy] = useState(false)
  const make = async () => {
    setBusy(true)
    try {
      await document.fonts.ready
      const c = document.createElement('canvas')
      c.width = c.height = 1080
      const x = c.getContext('2d')!
      const css = getComputedStyle(document.documentElement)
      const disp = lang === 'ur' ? css.getPropertyValue('--font-ur-display') : css.getPropertyValue('--font-display')
      const body = lang === 'ur' ? css.getPropertyValue('--font-ur') : css.getPropertyValue('--font-sans')
      const b = bandOf(value)
      const g = x.createLinearGradient(0, 0, 0, 1080)
      g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#e9e2c8')
      x.fillStyle = g
      x.fillRect(0, 0, 1080, 1080)
      x.fillStyle = b.color
      x.fillRect(0, 0, 28, 1080)
      x.fillStyle = '#17352f'
      const rtl = lang === 'ur'
      x.direction = rtl ? 'rtl' : 'ltr'
      x.textAlign = rtl ? 'right' : 'left'
      const X = rtl ? 1000 : 90
      x.font = `500 38px ${body}`
      x.fillText(BRAND.name[lang], X, 130)
      x.font = `${lang === 'ur' ? 400 : 760} 54px ${disp}`
      x.fillText(fmtDate(day, lang), X, 290)
      x.font = `780 300px ${css.getPropertyValue('--font-display')}`
      x.fillText(String(Math.round(value)), X, 610)
      x.font = `500 36px ${body}`
      x.fillText(l({ en: 'µg/m³ of PM2.5, daily mean', ur: 'PM2.5 روزانہ اوسط، مائیکروگرام فی مکعب میٹر' }), X, 690)
      x.font = `${lang === 'ur' ? 400 : 760} 60px ${disp}`
      x.fillText(t(b.nameKey), X, 810)
      x.font = `400 26px ${body}`
      x.fillText(l({ en: 'U.S. Consulate Lahore monitor, via EPA AirNow. Preliminary data.', ur: 'امریکی قونصل خانہ لاہور کا مانیٹر، EPA AirNow کے ذریعے۔ ابتدائی ڈیٹا۔' }), X, 985)
      const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'))
      if (!blob) return
      const file = new File([blob], `lahore-air-${day}.png`, { type: 'image/png' })
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }).catch(() => {})
      else {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = file.name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      }
    } finally {
      setBusy(false)
    }
  }
  return <button className="btn btn-ghost btn-sm" disabled={busy} onClick={make}><Icon name="down" size={16} /><span>{l({ en: 'Save as image', ur: 'تصویر محفوظ کریں' })}</span></button>
}
