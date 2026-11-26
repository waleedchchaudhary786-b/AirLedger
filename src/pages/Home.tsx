import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useClarityRange, useClarity } from '../clarity'
import { useLang, type Key } from '../i18n'
import { Reveal, RoundedNumber, SETTLE, WordReveal, useReduced, useSettle } from '../motion'
import { BANDS, Glyph, POSITIONS, Swatch, THRESHOLDS, bandOf, bandRange } from '../bands'
import { DAYS, LAST_DAY, LAST_HOURS, META, STATS, dayValue } from '../data/aq'
import { fmtDate } from '../data/sources'
import { Icon, SourceChip } from '../components/Bits'
import { LedgerChart } from '../components/LedgerChart'
import { Skyline } from '../components/Skyline'
import { DataStatus, Faq, HowTo } from './HomeExtras'

const ROW = 60

/* ------------------------------ HERO ------------------------------ */
/** A patch of haze that the mouse wipes clear. On touch it wanders by itself. */
function HazeLens({ opacity }: { opacity: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null)
  const { calm, reduced } = useClarity()
  useEffect(() => {
    if (reduced || calm || !matchMedia('(pointer: fine)').matches) return
    const el = ref.current!
    let x = innerWidth * 0.6
    let y = innerHeight * 0.4
    let tx = x
    let ty = y
    let used = false
    let raf = 0
    const move = (e: PointerEvent) => {
      used = true
      tx = e.clientX
      ty = e.clientY
    }
    window.addEventListener('pointermove', move)
    const loop = (t: number) => {
      if (!used) {
        tx = innerWidth * (0.52 + 0.26 * Math.sin(t / 2600))
        ty = innerHeight * (0.44 + 0.16 * Math.cos(t / 3100))
      }
      x += (tx - x) * 0.085
      y += (ty - y) * 0.085
      el.style.setProperty('--mx', `${x.toFixed(1)}px`)
      el.style.setProperty('--my', `${y.toFixed(1)}px`)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
    }
  }, [calm, reduced])
  if (reduced) return null
  return <motion.div ref={ref} className="haze-lens hidden [@media(pointer:fine)]:block" style={{ opacity }} aria-hidden="true" />
}

function Hero() {
  const { t } = useLang()
  const reduced = useReduced()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, -90])
  const op = useTransform(scrollYProgress, [0, 0.5, 0.85], [1, 1, 0])
  const sc = useTransform(scrollYProgress, [0, 1], [1, 0.94])

  return (
    <section ref={ref} className="hero">
      <div className="hero-stick">
        {/* ledger rules draw in, one after another */}
        {[14, 24, 34, 44, 54, 64, 74, 84].map((top, i) => (
          <motion.span
            key={top}
            className="hero-rule"
            style={{ top: `${top}%` }}
            initial={{ scaleX: reduced ? 1 : 0, opacity: reduced ? 0.6 : 1 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1.6, delay: 0.15 + i * 0.09, ease: SETTLE }}
          />
        ))}
        <Skyline progress={scrollYProgress} />
        <HazeLens opacity={op} />
        <motion.div className="wrap relative z-[1] pt-20" style={{ y: reduced ? 0 : y, opacity: reduced ? 1 : op, scale: reduced ? 1 : sc }}>
          <motion.p className="mono mb-5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.9, ease: SETTLE }}>
            {t('hero.eyebrow')}
          </motion.p>
          <h1 className="display max-w-[16ch] text-[clamp(2.7rem,9vw,7.2rem)] [html[lang=ur]_&]:max-w-[19ch] [html[lang=ur]_&]:text-[clamp(2.1rem,6.4vw,5.2rem)]">
            <WordReveal text={t('hero.title')} delay={0.35} onMount />
          </h1>
        </motion.div>
        <motion.div className="wrap relative z-[3] -mt-6 self-end pb-[16svh]" style={{ opacity: reduced ? 1 : op }}>
          <motion.p className="max-w-[44ch] text-[clamp(1.05rem,2.2vw,1.35rem)] font-medium" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 1, ease: SETTLE }}>
            {t('hero.sub')}
          </motion.p>
          <motion.div className="mt-7 flex flex-wrap items-center gap-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.75, duration: 1, ease: SETTLE }}>
            <a
              href="#today"
              className="btn"
              onPointerMove={(e) => e.currentTarget.style.setProperty('--bx', `${((e.clientX - e.currentTarget.getBoundingClientRect().left) / e.currentTarget.offsetWidth) * 100}%`)}
              onClick={(e) => {
                e.preventDefault()
                document.getElementById('today')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
              }}
            >
              <span>{t('hero.cta')}</span>
              <span className="arrow" aria-hidden="true">
                →
              </span>
            </a>
            <span className="scroll-cue mono flex items-center gap-3" aria-hidden="true">
              <i />
              {t('hero.cue')}
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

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
        <line x1="4" x2={W - 4} y1={Y(35.4)} y2={Y(35.4)} stroke="#1d2226" strokeOpacity=".25" strokeDasharray="2 4" />
        <motion.path key={W} d={d} fill="none" stroke="#1d2226" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
          initial={{ pathLength: reduced ? 1 : 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: SETTLE, delay: 0.4 }} />
        <circle cx={X(peak)} cy={Y(vals[peak])} r="4" fill="#e8a33d" stroke="#1d2226" strokeWidth="1.5" />
        {hi != null && LAST_HOURS[hi] != null && <g><line x1={X(hi)} x2={X(hi)} y1="4" y2={H - 14} stroke="#1d2226" /><circle cx={X(hi)} cy={Y(LAST_HOURS[hi] as number)} r="4.5" fill="#eef1ee" stroke="#1d2226" strokeWidth="2" /></g>}
        {[0, 6, 12, 18, 23].map((h) => <text key={h} x={X(h)} y={H - 2} fontSize="9.5" fontFamily="var(--font-mono)" fill="#1d2226" textAnchor={h === 0 ? 'start' : h === 23 ? 'end' : 'middle'}>{String(h + 1).padStart(2, '0')}:00</text>)}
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
    <div className="mt-6 rounded-[18px] border-[1.5px] border-[var(--color-ink)] p-4">
      <label className="mono block" htmlFor="dayfind">{l({ en: 'Look up any day, 22 May 2019 to 18 Feb 2025', ur: 'کوئی بھی دن دیکھیں، 22 مئی 2019 سے 18 فروری 2025 تک' })}</label>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input id="dayfind" type="date" className="field !bg-none !pe-3" min={META.first} max={META.last} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} />
        <button className="btn btn-ghost btn-sm" onClick={() => setDay(STATS.worst[0])}>{l({ en: 'Worst day', ur: 'بدترین دن' })}</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setDay(LAST_DAY)}>{l({ en: 'Last day', ur: 'آخری دن' })}</button>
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

function Today() {
  const { t, l, lang } = useLang()
  const [day, setDay] = useState(LAST_DAY)
  const target = dayValue(day) ?? 0
  const [v, ref] = useSettle(target, 2.4)
  const [idx, setIdx] = useState(0)
  useMotionValueEvent(v, 'change', (n) => setIdx(bandOf(n).i))
  const pos = useTransform(v, THRESHOLDS, POSITIONS)
  const markerY = useTransform(pos, (p) => p * ROW)
  const band = BANDS[idx]
  const gap = dayValue(day) == null

  return (
    <section id="today" className="wrap scroll-mt-24 py-[clamp(4rem,12vh,8rem)]" ref={ref as React.RefObject<HTMLElement>}>
      <Reveal>
        <p className="mono">{t('today.eyebrow')}</p>
        <h2 className="display mt-3 max-w-[18ch] text-[clamp(2rem,5.4vw,4.2rem)]">{t('today.title')}</h2>
        <p className="mt-4 max-w-[60ch] text-[1.05rem]">{l({ en: `The U.S. Consulate monitor stopped reporting to AirNow in February 2025, so its last complete day, ${fmtDate(LAST_DAY, 'en')}, is the newest real reading we can show. Pick any other day below.`, ur: `امریکی قونصل خانے کے مانیٹر نے فروری 2025 میں AirNow کو رپورٹ کرنا بند کر دیا، اس لیے اس کا آخری مکمل دن، ${fmtDate(LAST_DAY, 'ur')}، سب سے نئی اصل ریڈنگ ہے جو ہم دکھا سکتے ہیں۔ نیچے کوئی اور دن چنیں۔` })} <SourceChip id="nakai-repo" /></p>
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
              {gap ? <span className="num text-[clamp(5rem,16vw,10rem)] opacity-40">–</span> : <RoundedNumber value={v} className="num text-[clamp(6rem,19vw,12.5rem)]" />}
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

/* ------------------------------ LEDGER (scroll-drawn chart) ------------------------------ */
function LedgerSection() {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useTransform(scrollYProgress, [0.06, 0.94], [0, 1], { clamp: true })
  return (
    <section className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <p className="mono">{t('ledger.eyebrow')}</p>
        <h2 className="display mt-3 max-w-[18ch] text-[clamp(2rem,5.4vw,4.2rem)]">{t('ledger.title')}</h2>
        <p className="mt-5 max-w-[56ch] text-[1.08rem]">{t('ledger.body')}</p>
      </Reveal>
      <div ref={ref} className="mt-8" style={{ height: '230svh' }}>
        <div className="sticky top-[84px]">
          <div className="panel p-3 sm:p-6">
            <LedgerChart progress={p} />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ PORTALS ------------------------------ */
const PORTALS: { to: string; n: string; title: Key; desc: Key }[] = [
  { to: '/ledger', n: '02', title: 'portal.ledger.title', desc: 'portal.ledger.desc' },
  { to: '/ulez', n: '03', title: 'portal.ulez.title', desc: 'portal.ulez.desc' },
  { to: '/classroom', n: '04', title: 'portal.classroom.title', desc: 'portal.classroom.desc' },
]

function Portals() {
  const { t } = useLang()
  return (
    <section className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <p className="mono">{t('portals.eyebrow')}</p>
      </Reveal>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {PORTALS.map((p, i) => (
          <Reveal key={p.to} delay={i * 0.1}>
            <Link
              to={p.to}
              className="portal panel h-full"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.setProperty('--px', `${e.clientX - r.left}px`)
                e.currentTarget.style.setProperty('--py', `${e.clientY - r.top}px`)
              }}
            >
              <span className="mono">{t('portals.eyebrow').slice(0, 0)}0{PORTALS.indexOf(p) + 1} / 03</span>
              <h3 className="display text-[clamp(1.6rem,2.6vw,2.1rem)]">{t(p.title)}</h3>
              <p className="max-w-[34ch] text-[0.98rem]">{t(p.desc)}</p>
              <span className="mt-auto inline-flex items-center gap-2 font-semibold">
                {t('portal.open')}
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------ CLOSING ------------------------------ */
function Closing() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  return (
    <section ref={ref} className="relative mt-10 overflow-hidden pb-[clamp(14rem,34vh,24rem)] pt-[clamp(5rem,16vh,11rem)] text-center">
      <div className="wrap relative z-[1]">
        <h2 className="display mx-auto max-w-[20ch] text-[clamp(2.1rem,6vw,5rem)]">
          <WordReveal text={t('closing.title')} />
        </h2>
        <Reveal delay={0.2} className="mt-9">
          <Link to="/ledger" className="btn">
            <span>{t('portal.ledger.title')}</span>
            <span className="arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </Reveal>
      </div>
      <Skyline progress={scrollYProgress} />
    </section>
  )
}

export default function Home() {
  useClarityRange(0, 1)
  return (
    <>
      <Hero />
      <Today />
      <LedgerSection />
      <HowTo />
      <DataStatus />
      <Portals />
      <Faq />
      <Closing />
    </>
  )
}
