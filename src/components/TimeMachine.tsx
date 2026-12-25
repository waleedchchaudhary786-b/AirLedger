import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang } from '../i18n'
import { DrawRule, Reveal, SETTLE } from '../motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { DAYS, LAST_DAY, STATS } from '../data/aq'
import { EVENTS } from '../data/events'
import { fmtDate } from '../data/sources'
import { Icon, SourceChip } from './Bits'
import { SKYLINE } from './Skyline'
import { onFrame } from '../ticker'

/**
 * THE SKY MACHINE. Plays every day of the record. The number is the real daily mean.
 * The fog is an illustration: its thickness follows the number. It is not a photograph.
 * Each frame touches a handful of opacities, one transform and two text nodes, nothing else.
 */
const IDX = new Map(DAYS.map(([d], i) => [d, i]))
const LAST = IDX.get(LAST_DAY) ?? DAYS.length - 1
const START = IDX.get('2024-10-01') ?? 0
const EV = EVENTS.map((e) => ({ e, i: IDX.get(e.date) ?? -1 })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i)
const SPEEDS = [10, 30, 90]
const thick = (v: number) => 1 - Math.exp(-v / 170)

function drawBars(cv: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(2, devicePixelRatio || 1)
  cv.width = Math.round(w * dpr)
  cv.height = Math.round(h * dpr)
  const x = cv.getContext('2d')!
  x.scale(dpr, dpr)
  const n = DAYS.length
  const bw = w / n
  // When days are thinner than a pixel, draw the worst day in each pixel column.
  const step = Math.max(1, Math.ceil(1 / bw))
  for (let i = 0; i < n; i += step) {
    let v = -1
    for (let k = i; k < Math.min(n, i + step); k++) v = Math.max(v, DAYS[k][1] ?? -1)
    const px = i * bw
    if (v < 0) {
      x.fillStyle = 'rgba(23, 53, 47,.22)'
      x.fillRect(px, h - 3, Math.max(0.6, bw * step), 1.5)
      continue
    }
    const bh = Math.max(3, Math.min(1, v / 560) * (h - 4))
    x.fillStyle = BANDS[bandOf(v).i].color
    x.fillRect(px, h - bh, Math.max(0.8, bw * step * 0.92), bh)
  }
}

export function TimeMachine() {
  const { l, lang, t } = useLang()
  const { calm, reduced } = useClarity()
  const wrap = useRef<HTMLDivElement>(null)
  const inView = useInView(wrap, { margin: '0px 0px -30% 0px' })
  const cv = useRef<HTMLCanvasElement>(null)
  const v1 = useRef<HTMLDivElement>(null)
  const v2 = useRef<HTMLDivElement>(null)
  const v3 = useRef<HTMLDivElement>(null)
  const brown = useRef<HTMLDivElement>(null)
  const sun = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLDivElement>(null)
  const range = useRef<HTMLInputElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const date = useRef<HTMLParagraphElement>(null)
  const pos = useRef(START)
  const fog = useRef(thick(DAYS[START][1] ?? 60))
  const langRef = useRef(lang)
  langRef.current = lang
  const [band, setBand] = useState<number | null>(null)
  const [evIdx, setEv] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(0)
  const auto = useRef(false)

  const paintFog = useCallback(() => {
    const k = fog.current
    if (v1.current) v1.current.style.opacity = Math.pow(k, 0.75).toFixed(3)
    if (v2.current) v2.current.style.opacity = (k * 0.94).toFixed(3)
    if (v3.current) v3.current.style.opacity = (k * 0.8).toFixed(3)
    if (brown.current) brown.current.style.opacity = Math.max(0, (k - 0.72) * 1.5).toFixed(3)
    if (sun.current) sun.current.style.opacity = Math.max(0.12, 1 - k * 1.05).toFixed(3)
  }, [])

  const show = useCallback((i: number) => {
    const [d, v] = DAYS[i]
    if (num.current) num.current.textContent = v == null ? '–' : String(Math.round(v))
    if (date.current) date.current.textContent = fmtDate(d, langRef.current)
    if (range.current) {
      range.current.value = String(i)
      range.current.setAttribute('aria-valuetext', `${fmtDate(d, langRef.current)}, ${v == null ? 'no data' : v + ' µg/m³'}`)
    }
    if (head.current) head.current.style.transform = `translate3d(${(i / (DAYS.length - 1)) * 100}%,0,0)`
    setBand(v == null ? null : bandOf(v).i)
    let e = -1
    for (let k = 0; k < EV.length; k++) if (EV[k].i <= i && i - EV[k].i <= 9) e = k
    setEv(e)
  }, [])

  const jump = useCallback(
    (i: number) => {
      pos.current = i
      show(i)
      const v = DAYS[i][1]
      if (v != null) fog.current = thick(v)
      paintFog()
    },
    [show, paintFog],
  )

  useEffect(() => show(Math.floor(pos.current)), [lang, show])
  useEffect(paintFog, [paintFog])

  // Draw the barcode once per width.
  useEffect(() => {
    const c = cv.current!
    let last = 0
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width)
      if (w && w !== last) {
        last = w
        drawBars(c, w, 92)
      }
    })
    ro.observe(c.parentElement!)
    return () => ro.disconnect()
  }, [])

  // The first time it scrolls into view it plays the last smog season on record by itself.
  useEffect(() => {
    if (inView && !auto.current && !reduced && !calm) {
      auto.current = true
      setPlaying(true)
    }
  }, [inView, reduced, calm])

  useEffect(() => {
    if (!playing || !inView || calm) return
    let shown = Math.floor(pos.current)
    return onFrame(wrap.current!, (_, dt) => {
      pos.current = Math.min(LAST, pos.current + SPEEDS[speed] * dt)
      const i = Math.floor(pos.current)
      if (i !== shown) {
        shown = i
        show(i)
      }
      const v = DAYS[i][1]
      if (v != null) {
        fog.current += (thick(v) - fog.current) * Math.min(1, dt * 7)
        paintFog()
      }
      if (pos.current >= LAST) setPlaying(false)
    })
  }, [playing, inView, calm, speed, show, paintFog])

  const toggle = () => {
    auto.current = true
    if (!playing && pos.current >= LAST - 1) jump(0)
    setPlaying(!playing)
  }
  const stopAt = (iso: string) => {
    auto.current = true
    setPlaying(false)
    jump(IDX.get(iso) ?? 0)
  }

  const years = useMemo(() => DAYS.map(([d], i) => ({ d, i })).filter((x) => x.d.endsWith('-01-01')), [])
  const ev = evIdx >= 0 ? EV[evIdx].e : null

  return (
    <section id="machine" className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <DrawRule className="mb-5" />
        <h2 className="display mt-3 max-w-[18ch] text-[clamp(2rem,5.4vw,4.2rem)]">{l({ en: 'Play the record back.', ur: 'ریکارڈ کو دوبارہ چلائیں۔' })}</h2>
        <p className="mt-4 max-w-[60ch] text-[1.05rem]">{l({ en: 'Every bar is one real day. Press play and watch the smog seasons roll in, or drag to any date. Policies appear on the day they were reported.', ur: 'ہر پٹی ایک اصل دن ہے۔ چلائیں اور سموگ کے موسم آتے دیکھیں، یا کسی بھی تاریخ پر لے جائیں۔ پالیسیاں اسی دن ظاہر ہوتی ہیں جس دن ان کی خبر آئی۔' })}</p>
      </Reveal>

      <Reveal className="mt-8">
        <div ref={wrap} className="tm">
          <div className="tm-stage">
            <div ref={sun} className="tm-sun" />
            <svg viewBox="0 0 1440 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={SKYLINE.FAR} fill="#d9a48f" /></svg>
            <div ref={v1} className="tm-veil" />
            <svg viewBox="0 0 1440 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={SKYLINE.MID} fill="#b07062" /></svg>
            <div ref={v2} className="tm-veil" />
            <svg viewBox="0 0 1440 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d={SKYLINE.NEAR} fill="#17352f" /></svg>
            <div ref={v3} className="tm-veil" />
            <div ref={brown} className="tm-veil tm-brown" />

            <div className="tm-read">
              <p ref={date} className="mono" />
              <p className="flex items-end gap-2">
                <span ref={num} className="num tm-num" dir="ltr" />
                <span className="mono mb-1 !normal-case">µg/m³</span>
              </p>
              <p className="mt-2 flex min-h-[1.7rem] items-center gap-2 text-[0.95rem] font-semibold">
                {band == null ? l({ en: 'Gap in the record', ur: 'ریکارڈ میں خلا' }) : <><Glyph i={band} size={20} />{t(BANDS[band].nameKey)}</>}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {ev && (
                <motion.div key={ev.id} className="tm-event" initial={{ opacity: 0, y: reduced ? 0 : 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: SETTLE }}>
                  <p className="mono">{fmtDate(ev.date, lang)}</p>
                  <p className="mb-2 mt-1 font-semibold leading-snug">{l(ev.title)}</p>
                  <SourceChip id={ev.source} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="tm-bars" dir="ltr">
            <canvas ref={cv} aria-hidden="true" />
            <div ref={head} className="tm-head" aria-hidden="true"><i /></div>
            {EV.map(({ e, i }) => <span key={e.id} className="tm-tick" style={{ left: `${(i / (DAYS.length - 1)) * 100}%` }} aria-hidden="true" />)}
            <input ref={range} type="range" min={0} max={DAYS.length - 1} defaultValue={START} aria-label={l({ en: 'Day in the record', ur: 'ریکارڈ کا دن' })}
              onChange={(e) => { auto.current = true; setPlaying(false); jump(+e.target.value) }} />
          </div>
          <div className="tm-years mono" dir="ltr" aria-hidden="true">
            {years.map(({ d, i }) => <span key={d} style={{ left: `${(i / (DAYS.length - 1)) * 100}%` }}>{d.slice(0, 4)}</span>)}
          </div>

          <div className="flex flex-wrap items-center gap-2 px-4 pb-4 sm:px-6 sm:pb-5">
            <button className="btn btn-sm" onClick={toggle}>
              <Icon name={playing ? 'pause' : 'play'} size={17} />
              <span>{playing ? l({ en: 'Pause', ur: 'روکیں' }) : l({ en: 'Play', ur: 'چلائیں' })}</span>
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setSpeed((speed + 1) % SPEEDS.length)} aria-label={l({ en: `Speed, ${SPEEDS[speed]} days a second`, ur: `رفتار، ${SPEEDS[speed]} دن فی سیکنڈ` })}>
              <span className="tabular-nums" dir="ltr">{SPEEDS[speed]}</span> <span>{l({ en: 'days a second', ur: 'دن فی سیکنڈ' })}</span>
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => stopAt(STATS.worst[0])}>{l({ en: 'Dirtiest day', ur: 'سب سے گندا دن' })}</button>
            <button className="btn btn-ghost btn-sm" onClick={() => stopAt(STATS.best[0])}>{l({ en: 'Cleanest day', ur: 'سب سے صاف دن' })}</button>
          </div>
        </div>
      </Reveal>
      <p className="mt-4 flex flex-wrap items-center gap-2 text-[0.88rem]">
        {l({ en: 'Numbers are real daily means, preliminary. The fog is an illustration that thickens with the number.', ur: 'اعداد اصل روزانہ اوسط ہیں، ابتدائی۔ دھند ایک تصویری خاکہ ہے جو عدد کے ساتھ گہری ہوتی ہے۔' })}
        <SourceChip id="airnow-lahore" />
      </p>
    </section>
  )
}
