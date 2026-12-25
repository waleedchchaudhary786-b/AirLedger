import { useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { useLang } from '../i18n'
import { Reveal, SETTLE, SmokeNumber, useReduced } from '../motion'
import { BANDS, Glyph, POSITIONS, Swatch, THRESHOLDS, bandOf, bandRange } from '../bands'
import { DAYS, LAST_DAY, LAST_HOURS, META, STATS, dayValue } from '../data/aq'
import { fmtDate } from '../data/sources'
import { Icon, SourceChip } from './Bits'
import { ShareDay } from './Extras'

const ROW = 60

/* ------------------------------ TODAY (real: last complete day) ------------------------------ */
function Sparkline() {
  const { l } = useLang()
  const reduced = useReduced()
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(240)
  const [hi, setHi] = useState<number | null>(null)
  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(([e]) => setW(Math.max(120, Math.round(e.contentRect.width))))
    ro.observe(el)
    setW(Math.max(120, el.clientWidth))
    return () => ro.disconnect()
  }, [])
  const H = 84
  const vals = LAST_HOURS.filter((v): v is number => v != null)
  const min = 0
  const max = Math.ceil(Math.max(...vals) / 50) * 50
  const X = (i: number) => (i / (LAST_HOURS.length - 1)) * (W - 8) + 4
  const Y = (v: number) => H - 14 - ((v - min) / (max - min)) * (H - 24)
  let d = ''
  LAST_HOURS.forEach((v, i) => {
    if (v == null) return
    d += `${d && LAST_HOURS[i - 1] != null ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`
  })
  const peak = vals.indexOf(Math.max(...vals))
  return (
    <div ref={box} dir="ltr" className="relative">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={l({ en: `Hourly PM2.5 on ${LAST_DAY}, from ${Math.min(...vals)} to ${Math.max(...vals)} µg/m³`, ur: `${LAST_DAY} کو گھنٹہ وار PM2.5، ${Math.min(...vals)} سے ${Math.max(...vals)} مائیکروگرام تک` })} style={{ display: 'block', touchAction: 'pan-y' }}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHi(Math.max(0, Math.min(23, Math.round(((e.clientX - r.left - 4) / (W - 8)) * 23)))) }} onPointerLeave={() => setHi(null)}>
        <line x1="4" x2={W - 4} y1={Y(35.4)} y2={Y(35.4)} stroke="#17352f" strokeOpacity=".25" strokeDasharray="2 4" />
        <motion.path key={W} d={d} fill="none" stroke="#17352f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: reduced ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: SETTLE, delay: 0.4 }} />
        <circle cx={X(peak)} cy={Y(vals[peak])} r="4" fill="#e9a06b" stroke="#17352f" strokeWidth="1.5" />
        {hi != null && LAST_HOURS[hi] != null && <g><line x1={X(hi)} x2={X(hi)} y1="4" y2={H - 14} stroke="#17352f" /><circle cx={X(hi)} cy={Y(LAST_HOURS[hi] as number)} r="4.5" fill="#fffaf0" stroke="#17352f" strokeWidth="2" /></g>}
        {[0, 6, 12, 18, 23].map((h) => <text key={h} x={X(h)} y={H - 2} fontSize="9.5" fontFamily="var(--font-mono)" fill="#17352f" textAnchor={h === 0 ? 'start' : h === 23 ? 'end' : 'middle'}>{String(h + 1).padStart(2, '0')}:00</text>)}
      </svg>
      <p className="mono mt-1 min-h-[1.4em] !normal-case !tracking-normal text-[0.78rem]">
        {hi != null && LAST_HOURS[hi] != null ? `${String(hi + 1).padStart(2, '0')}:00 · ${LAST_HOURS[hi]} µg/m³` : l({ en: `Peak ${vals[peak]} µg/m³ at ${String(peak + 1).padStart(2, '0')}:00 · dashed line 35.4`, ur: `بلند ترین ${vals[peak]} مائیکروگرام، ${String(peak + 1).padStart(2, '0')}:00 پر · ٹوٹی لکیر 35.4` })}
      </p>
    </div>
  )
}

function DayFinder({ day, setDay }: { day: string; setDay: (d: string) => void }) {
  const { l, t, lang } = useLang()
  const v = dayValue(day)
  return (
    <div className="mt-6 rounded-md border-[1.5px] border-[var(--color-ink)] p-4">
      <label className="mono block" htmlFor="dayfind">{l({ en: 'Look up any day, 22 May 2019 to 18 Feb 2025', ur: 'کوئی بھی دن دیکھیں، 22 مئی 2019 سے 18 فروری 2025 تک' })}</label>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input id="dayfind" type="date" className="field !bg-none !pe-3" min={META.first} max={META.last} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
        <button className="btn btn-ghost btn-sm" onClick={() => setDay(STATS.worst[0])}>{l({ en: 'Worst day', ur: 'بدترین دن' })}</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setDay(LAST_DAY)}>{l({ en: 'Last day', ur: 'آخری دن' })}</button>
        {v != null && <ShareDay day={day} value={v} />}
      </div>
      <p className="mt-3 text-[0.98rem]" aria-live="polite">
        {v == null
          ? l({ en: `No complete record for ${fmtDate(day, 'en')}. Fewer than 18 hours were valid, so we leave it as a gap.`, ur: `${fmtDate(day, 'ur')} کا مکمل ریکارڈ موجود نہیں۔ 18 سے کم گھنٹے درست تھے، اس لیے ہم اسے خلا ہی رہنے دیتے ہیں۔` })
          : <>{fmtDate(day, lang)} · <strong>{v} µg/m³</strong> · {t(BANDS[bandOf(v).i].nameKey)}</>}
      </p>
    </div>
  )
}

function BandShare() {
  const { t, l } = useLang()
  const reduced = useReduced()
  const counts = BANDS.map((b) => DAYS.filter(([, v]) => v != null && bandOf(v).i === b.i).length)
  const tot = counts.reduce((a, b) => a + b, 0)
  return (
    <div className="border-t border-[var(--color-line)] px-5 pb-6 pt-5">
      <p className="mono">{l({ en: 'How often · every complete day, 2019 to 2025', ur: 'کتنی بار · ہر مکمل دن، 2019 تا 2025' })}</p>
      <ul className="m-0 mt-3 grid list-none gap-2 p-0">
        {BANDS.map((b) => (
          <li key={b.i} className="grid grid-cols-[22px_1fr_auto] items-center gap-3 text-[0.85rem]">
            <Glyph i={b.i} size={18} />
            <span className="relative h-[14px] overflow-hidden rounded-full border border-[var(--color-line)]" aria-hidden="true">
              <motion.span className="absolute inset-y-0 start-0 block" style={{ background: `url(#band-${b.i})`, backgroundColor: b.color, width: `${(counts[b.i] / tot) * 100}%`, transformOrigin: 'left' }} initial={{ scaleX: reduced ? 1 : 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: b.i * 0.08, ease: SETTLE }} />
            </span>
            <span className="mono !normal-case !tracking-normal" dir="ltr">{Math.round((counts[b.i] / tot) * 100)}% · {counts[b.i]}</span>
            <span className="sr-only">{t(b.nameKey)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function LahoreDay() {
  const { t, l, lang } = useLang()
  const [day, setDay] = useState(LAST_DAY)
  const target = dayValue(day) ?? 0
  const v = useSpring(target, { stiffness: 60, damping: 17 })
  useEffect(() => v.set(target), [v, target])
  const idx = bandOf(target).i
  const pos = useTransform(v, THRESHOLDS, POSITIONS)
  const markerY = useTransform(pos, (p) => p * ROW)
  const band = BANDS[idx]
  const gap = dayValue(day) == null

  return (
    <section id="today" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
      <Reveal>
        <h2 className="display mt-3 max-w-[18ch] text-[clamp(2rem,5.4vw,4.2rem)]">{t('today.title')}</h2>
        <p className="mt-4 max-w-[60ch] text-[1.05rem]">{l({ en: `The U.S. Consulate monitor stopped reporting to AirNow in February 2025, so its last complete day, ${fmtDate(LAST_DAY, 'en')}, is the last one in this record. It is the longest single-monitor record we have for Lahore, so we keep it whole and separate from the Punjab map.`, ur: `امریکی قونصل خانے کے مانیٹر نے فروری 2025 میں AirNow کو رپورٹ کرنا بند کر دیا، اس لیے اس کا آخری مکمل دن، ${fmtDate(LAST_DAY, 'ur')}، اس ریکارڈ کا آخری دن ہے۔ یہ لاہور کا ایک ہی مانیٹر والا ہمارا سب سے طویل ریکارڈ ہے، اس لیے ہم اسے پنجاب کے نقشے سے الگ رکھتے ہیں۔` })} <SourceChip id="nakai-repo" /></p>
      </Reveal>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <Reveal delay={0.05}>
          <div className="panel sheet h-full overflow-hidden py-7 ps-[clamp(2.6rem,6vw,4.5rem)] pe-6 sm:pe-9">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip sourced !flex"><Icon name="check" size={13} />{t('today.sample')}</span>
              <SourceChip id="airnow-lahore" />
            </div>
            <p className="mono mt-5 !normal-case">{t('today.index')} · {fmtDate(day, lang)}</p>
            <div className="mt-1 flex items-end gap-3">
              {gap ? <span className="num text-[clamp(5rem,16vw,10rem)] opacity-40">–</span> : <SmokeNumber value={target} className="num text-[clamp(6rem,19vw,12.5rem)]" />}
              <span className="mono mb-6 !normal-case">µg/m³</span>
            </div>
            {!gap && (
              <>
                <div className="mt-3 flex items-center gap-3">
                  <span aria-hidden="true"><Glyph i={band.i} size={34} /></span>
                  <p className="display text-[clamp(1.5rem,3.4vw,2.2rem)]" aria-live="polite">{t(band.nameKey)}</p>
                </div>
                <p className="mt-3 max-w-[44ch] text-[1.02rem]">{t(band.sayKey)} <SourceChip id="noaa-aqi-msgs" /></p>
                <p className="mt-3 max-w-[44ch] text-[0.98rem]">{l({ en: `That is about ${Math.round(target / 15)} times the WHO 24-hour guideline of 15 µg/m³.`, ur: `یہ عالمی ادارۂ صحت کی 24 گھنٹے کی رہنما حد 15 مائیکروگرام کا تقریباً ${Math.round(target / 15)} گنا ہے۔` })} <SourceChip id="who-2021" /></p>
              </>
            )}
            {day === LAST_DAY && (
              <div className="mt-7">
                <p className="mono mb-1">{t('today.last24')}</p>
                <Sparkline />
              </div>
            )}
            <DayFinder day={day} setDay={setDay} />
            <p className="mono mt-4 !normal-case !tracking-normal text-[0.78rem]">{l({ en: 'AirNow data are preliminary: not fully verified or validated.', ur: 'AirNow کا ڈیٹا ابتدائی ہے: مکمل طور پر تصدیق شدہ نہیں۔' })} <SourceChip id="airnow-guidelines" /></p>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="panel h-full overflow-hidden p-0">
            <div className="flex items-baseline justify-between px-5 pb-3 pt-6">
              <h3 className="display text-[1.5rem]">{t('ladder.title')}</h3>
              <span className="mono !normal-case">{t('today.scale')}</span>
            </div>
            <div className="relative border-t border-[var(--color-line)]">
              <ol className="m-0 list-none p-0">
                {BANDS.map((b) => (
                  <li key={b.i} className="ladder-row" data-on={!gap && b.i === idx}>
                    <span aria-hidden="true"><Glyph i={b.i} size={24} /></span>
                    <Swatch i={b.i} size={28} />
                    <span className="min-w-0 text-[0.95rem] font-medium leading-[1.3]">{t(b.nameKey)}</span>
                    <span className="mono !tracking-normal" dir="ltr">{bandRange(b.i)}</span>
                  </li>
                ))}
              </ol>
              {!gap && (
                <motion.div className="pointer-events-none absolute inset-x-0 top-0 h-0" style={{ y: markerY }} aria-hidden="true">
                  <div className="absolute inset-x-0 h-[2px] bg-[var(--color-ink)]" />
                  <div className="absolute -top-[9px] h-[20px] w-[20px] rounded-full border-2 border-[var(--color-ink)] bg-[var(--color-sun)]" style={{ insetInlineEnd: 10 }} />
                </motion.div>
              )}
            </div>
            <p className="px-5 pt-4 text-[0.88rem]">{t('ladder.note')}</p>
            <div className="flex flex-wrap gap-2 px-5 pb-5 pt-3"><SourceChip id="epa-aqi-2024" /><SourceChip id="cfr-aqi" /></div>
            <BandShare />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

