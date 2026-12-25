import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInView } from 'framer-motion'
import { OPEN, BRAND } from '../brand'
import { BANDS, Glyph, bandOf } from '../bands'
import { useClarity } from '../clarity'
import { DISTRICTS, I26, PMETA, PN, saveDistrict, savedDistrict } from '../data/punjab'
import { MONTHS_FULL, MONTHS_LABEL } from '../data/months'
import { fmtDate } from '../data/sources'
import { useLang } from '../i18n'
import { SmokeNumber, WordReveal } from '../motion'
import { drawKite, heightOf } from '../paint'
import { paintOn } from '../painter'
import { onFrame } from '../ticker'
import { giveFile, poster } from '../paintData'
import { Icon, SourceChip } from './Bits'
import { DistrictSelect } from './DistrictBits'

const FRESH = (() => { try { return !sessionStorage.getItem('lal-smoke') } catch { return false } })()
export const openCount = (sel: number, year: number) => {
  const d = DISTRICTS[sel], a = year === 2025 ? 0 : I26, b = year === 2025 ? I26 : PN
  let n = 0, m = 0
  for (let i = a; i < b; i++) { if (d.v[i] <= OPEN) n++; if (d.basis[i] === 'm') m++ }
  return { n, days: b - a, measured: m }
}
type K = { x: number; y: number; to: number; v: number | null; g?: number; gv?: number }
type Gust = { x: number; y: number; d: number; t: number; L: number }

/** Twelve kites, one for each month. The cleaner the month's average, the higher it flies. */
function KiteSky({ sel, year, pick, setPick }: { sel: number; year: number; pick: number; setPick: (i: number) => void }) {
  const { l, t, lang } = useLang()
  const { reduced, calm, veil } = useClarity()
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), roof = useRef<HTMLCanvasElement>(null), tag = useRef<HTMLDivElement>(null)
  const ks = useRef<K[]>([]), geo = useRef({ W: 0, H: 0, s: 20, L: 0, R: 0 }), pickR = useRef(pick), draw = useRef<(t: number) => void>(() => {}), gusts = useRef<Gust[]>([]), wind = useRef({ x: 0, t: 0 })
  const [xs, setXs] = useState<number[]>([])
  pickR.current = pick
  const vals = useMemo(() => Array.from({ length: 12 }, (_, m) => DISTRICTS[sel].m[`${year}-${String(m + 1).padStart(2, '0')}`] ?? null), [sel, year])

  const aim = useCallback(() => {
    const { H, W } = geo.current, top = W < 860 ? 318 : 128, bot = H - (W < 860 ? 214 : 226)
    ks.current.forEach((k, m) => { k.v = vals[m]; k.to = vals[m] == null ? H : top + (bot - top) * heightOf(vals[m]!) })
  }, [vals])

  useLayoutEffect(() => {
    let w = 0
    const size = () => {
      if (!box.current) return
      const W = box.current.clientWidth, H = box.current.clientHeight
      if (W === w) return
      w = W
      const D = Math.min(1.75, devicePixelRatio || 1), nar = W < 860, rtl = document.documentElement.dir === 'rtl'
      paintOn(roof.current!, { kind: 'roofs', w: W, h: 330, far: 142, near: 104 }).then(() => roof.current?.classList.add('in'))
      const a = nar ? 24 : rtl ? Math.max(46, W / 2 - 590) : Math.max(560, W / 2 - 20), b = nar ? W - 24 : rtl ? Math.min(W - 560, W / 2 + 20) : Math.min(W - 70, W / 2 + 560)
      // the canvas covers only the part of the sky the kites use
      const L = nar ? 0 : Math.max(0, Math.floor(a - 120)), Rr = nar ? W : Math.min(W, Math.ceil(b + 120)), k = cv.current!
      k.width = (Rr - L) * D; k.height = (H - 90) * D; k.style.left = `${L}px`; k.style.width = `${Rr - L}px`; k.style.height = `${H - 90}px`; k.getContext('2d')!.setTransform(D, 0, 0, D, -L * D, 0)
      geo.current = { W, H, s: nar ? Math.min(17, W / 24) : 27, L, R: Rr }
      const old = ks.current
      ks.current = Array.from({ length: 12 }, (_, m) => ({ x: a + ((b - a) * m) / 11, y: old[m]?.y ?? H - 150, to: H, v: null }))
      aim(); setXs(ks.current.map((k) => k.x))
      if (old.length || reduced) ks.current.forEach((k) => (k.y = k.to))
      draw.current(performance.now())
    }
    const ro = new ResizeObserver(size); ro.observe(box.current!); size()
    return () => ro.disconnect()
  }, [aim, reduced, lang])

  useEffect(() => {
    aim()
    const x = cv.current!.getContext('2d')!, still = reduced || calm
    draw.current = (now) => {
      const { W, H, s, L: x0, R: x1 } = geo.current
      x.clearRect(x0, 0, x1 - x0, H)
      // wind you can see: long pale strokes that cross and thin out
      gusts.current.forEach((q) => {
        const p = (now - q.t) / 1500; if (p < 0 || p > 1) return
        const X = q.x + q.d * p * (x1 - x0) * 0.62, e = Math.sin(p * Math.PI), L = q.L * e * q.d
        x.strokeStyle = `rgba(255,250,236,${(0.75 * e).toFixed(3)})`; x.lineCap = 'round'
        for (let i = 0; i < 3; i++) { x.lineWidth = 3.4 - i; x.beginPath(); const y = q.y + (i - 1) * 13; x.moveTo(X - L * (1 - i * 0.2), y); x.bezierCurveTo(X - L * 0.6, y - 12, X - L * 0.3, y + 12, X, y - 3); x.stroke() }
      })
      ks.current.forEach((k, m) => {
        if (k.v == null && k.y > H - 60) return
        const on = m === pickR.current, sw = still ? 0 : Math.sin(now / 900 + m * 1.7), g = still ? 0 : k.g ?? 0, kx = k.x + sw * s * 0.28 + g, ky = k.y + (still ? 0 : Math.cos(now / 1100 + m) * 4), b = k.x + (m % 2 ? 12 : -12)
        x.strokeStyle = `rgba(23,53,47,${on ? 0.95 : 0.55})`; x.lineWidth = on ? 1.8 : 1.1
        x.beginPath(); x.moveTo(kx, ky + s * 0.2); x.quadraticCurveTo(kx + (b - kx) * 0.2 + sw * 12, (ky + H) / 2 - 10, b, H - 96); x.stroke()
        drawKite(x, kx, ky, on ? s * 1.22 : s, m, 0.16 * sw + (m % 2 ? 0.1 : -0.12) + g * 0.012)
        if (on && tag.current) { const hw = tag.current.offsetWidth / 2 + 8; tag.current.style.transform = `translate3d(${Math.min(W - hw, Math.max(hw, kx))}px,${W < 860 ? H - 196 : ky + s * 1.75}px,0) translateX(-50%)` }
      })
    }
    if (still) { ks.current.forEach((k) => (k.y = k.to)); draw.current(0); return }
    let auto = performance.now() + 3800
    const t0 = performance.now() + (FRESH && performance.now() < 4000 ? 900 : 100)
    return onFrame(cv.current!, (now, q) => {
      ks.current.forEach((k, m) => {
        if (now > t0 + m * 70) k.y += (k.to - k.y) * (1 - Math.pow(0.9965, q * 1000))
        // gusts only push sideways: the height is the data
        k.gv = (k.gv ?? 0) + (-(k.g ?? 0) * 34 - (k.gv ?? 0) * 3.2) * q; k.g = Math.max(-46, Math.min(46, (k.g ?? 0) + k.gv * q))
      })
      if (now > auto) { auto = now + 6500 + Math.random() * 4000; blow(Math.random() < 0.5 ? 1 : -1, geo.current.H * (0.2 + Math.random() * 0.4), 0.7) }
      draw.current(now)
    })
  }, [aim, reduced, calm])
  useEffect(() => { if (reduced || calm) draw.current(0) }, [pick, reduced, calm])

  const blow = (d: number, y: number, f = 1) => {
    const { W, L: x0, R: x1 } = geo.current, now = performance.now()
    gusts.current = [...gusts.current.filter((q) => now - q.t < 1600).slice(-5), { x: d > 0 ? x0 + 130 : x1 - 130, y, d, t: now, L: 120 }]
    ks.current.forEach((k) => { const p = d > 0 ? k.x / W : 1 - k.x / W; setTimeout(() => { k.gv = (k.gv ?? 0) + d * 170 * f }, 200 + p * 700) })
  }
  const stir = (e: React.PointerEvent) => {
    if (reduced || calm || e.pointerType !== 'mouse') return
    const r = cv.current!.getBoundingClientRect(), X = e.clientX - r.left + geo.current.L, Y = e.clientY - r.top, w = wind.current, dt = Math.max(8, e.timeStamp - w.t), v = Math.max(-2.2, Math.min(2.2, (X - w.x) / dt)); w.x = X; w.t = e.timeStamp
    if (dt < 120) ks.current.forEach((k) => { const q = Math.hypot(k.x - X, k.y - Y); if (q < 190) k.gv = (k.gv ?? 0) + v * 26 * (1 - q / 190) })
  }
  const near = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(), X = e.clientX - r.left + geo.current.L, Y = e.clientY - r.top; let b = -1, d = 70; ks.current.forEach((k, m) => { const q = Math.hypot(k.x - X, (k.y - Y) * 0.7); if (k.v != null && q < d) { d = q; b = m } }); if (b >= 0 && b !== pick) setPick(b) }
  const v = vals[pick]
  const near0 = useInView(cv, { amount: 0.35 })
  useEffect(() => { veil.set(near0 && v != null ? 0.86 * Math.pow(heightOf(v), 1.5) : 0) }, [near0, v, veil])
  useEffect(() => () => veil.set(0), [veil])
  return (
    <div ref={box} className="kh-sky">
      <canvas ref={roof} className="kh-roof" aria-hidden="true" />
      <canvas ref={cv} className="kh-kites" role="img" aria-label={l({ en: `Kites for each month of ${year} in ${DISTRICTS[sel].en}. ${vals.map((q, m) => (q == null ? '' : `${MONTHS_LABEL.en[m]} ${Math.round(q)}`)).filter(Boolean).join(', ')} µg/m³.`, ur: `${DISTRICTS[sel].ur} میں ${year} کے ہر مہینے کی پتنگ۔` })} onPointerMove={(e) => { stir(e); near(e) }} onPointerDown={(e) => { near(e); if (!reduced && !calm) { const r = e.currentTarget.getBoundingClientRect(), X = e.clientX - r.left; blow(X < r.width / 2 ? 1 : -1, e.clientY - r.top) } }} />
      {v != null && <div ref={tag} className="kh-tag" aria-live="polite"><b dir="ltr">{Math.round(v)}</b><span>{l({ en: `${MONTHS_FULL[pick]} average, µg/m³`, ur: `${MONTHS_LABEL.ur[pick]} کا اوسط` })}<i><Glyph i={bandOf(v).i} size={15} />{t(BANDS[bandOf(v).i].nameKey)}</i></span></div>}
      <div className="kh-m" dir="ltr">{xs.map((x, m) => <button key={m} style={{ left: x }} disabled={vals[m] == null} aria-pressed={m === pick} onClick={() => setPick(m)} aria-label={MONTHS_LABEL[lang][m]}><span className="lo">{MONTHS_LABEL[lang][m]}</span><span className="sh">{lang === 'ur' ? m + 1 : MONTHS_LABEL.en[m][0]}</span></button>)}</div>
    </div>
  )
}

export default function Hero() {
  const { l, lang } = useLang()
  const [sel, setS] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict()))
  const [year, setYear] = useState(2026)
  const D = DISTRICTS[sel]
  const months = useMemo(() => Array.from({ length: 12 }, (_, m) => ({ m, v: D.m[`${year}-${String(m + 1).padStart(2, '0')}`] })).filter((q) => q.v != null).sort((a, b) => a.v - b.v), [D, year])
  const best = months[0], worst = months[months.length - 1]
  const [pick, setPick] = useState(worst.m)
  const [busy, setBusy] = useState(false)
  useEffect(() => setPick(worst.m), [worst.m, sel, year])
  const c = useMemo(() => openCount(sel, year), [sel, year])
  const choose = (i: number) => { setS(i); saveDistrict(DISTRICTS[i].id) }
  const save = async () => {
    setBusy(true)
    try { await giveFile(await poster(D, year, lang, [l({ en: `${year}: ${c.n} open-sky ${c.n === 1 ? 'day' : 'days'} out of ${c.days}`, ur: `${year}: ${c.days} میں سے ${c.n} دن کھلا آسمان` }), l({ en: 'The higher the kite, the cleaner the month', ur: 'جتنی اونچی پتنگ، اتنا صاف مہینہ' })], l({ en: `Monthly average PM2.5, µg/m³. Data: PAQI, ${c.measured} of ${c.days} days measured.`, ur: `ماہانہ اوسط PM2.5، مائیکروگرام۔ ڈیٹا: PAQI، ${c.days} میں سے ${c.measured} دن ناپے گئے۔` })), `khula-aasman-${D.id}-${year}.jpg`) } finally { setBusy(false) }
  }
  return (
    <section className="kh">
      <KiteSky sel={sel} year={year} pick={pick} setPick={setPick} />
      <div className="kh-say wrap"><div>
        <h1 className="display"><WordReveal text={l({ en: 'The higher the kite, the cleaner the month.', ur: 'جتنی اونچی پتنگ، اتنا صاف مہینہ۔' })} onMount delay={FRESH ? 0.9 : 0.1} /></h1>
        <p>{l({ en: `${D.en}, ${year}. ${MONTHS_FULL[best.m]} flew highest at ${Math.round(best.v)} µg/m³. ${MONTHS_FULL[worst.m]} hung lowest at ${Math.round(worst.v)}.`, ur: `${D.ur}، ${year}۔ سب سے اونچی پتنگ ${MONTHS_LABEL.ur[best.m]} کی، ${Math.round(best.v)}۔ سب سے نیچی ${MONTHS_LABEL.ur[worst.m]} کی، ${Math.round(worst.v)}۔` })}</p>
      </div></div>
      <div className="kh-band painted" id="count">
        <div className="wrap">
          <div>
            <p className="kh-n" aria-live="polite"><span className="num" dir="ltr"><SmokeNumber value={c.n} /></span><span className="display">{l({ en: `open-sky ${c.n === 1 ? 'day' : 'days'} in ${D.en}, out of ${c.days}`, ur: `کھلے آسمان کے دن، ${D.ur} میں، ${c.days} میں سے` })}</span></p>
            <p>{l({ en: 'An open-sky day is a day the air was clean enough: PM2.5 at 15 µg/m³ or less, the World Health Organization’s daily guideline. It is about the air, not the clouds.', ur: 'کھلے آسمان کا دن وہ ہے جب ہوا کافی صاف تھی: PM2.5 پندرہ مائیکروگرام یا کم، یعنی عالمی ادارۂ صحت کی روزانہ حد۔ یہ ہوا کی بات ہے، بادلوں کی نہیں۔' })}</p>
          </div>
          <div>
            <div className="kh-ctl"><DistrictSelect id="hero-d" sel={sel} onSel={choose} label={{ en: 'Your district', ur: 'آپ کا ضلع' }} /><div className="seg2" role="group" aria-label={l({ en: 'Year', ur: 'سال' })}>{[2025, 2026].map((y) => <button key={y} aria-pressed={y === year} onClick={() => setYear(y)}>{y}</button>)}</div></div>
            <div className="mt-4 flex flex-wrap gap-2"><Link to="/my-air" className="btn">{l({ en: 'See what you breathed', ur: 'دیکھیں آپ نے کیا سانس لیا' })}</Link><Link to="/fly" className="btn btn-glaze">{l({ en: 'Fly over this year', ur: 'اس سال کے اوپر اڑائیں' })}</Link><button className="btn btn-glaze" onClick={save} disabled={busy}><Icon name="down" size={18} /><span>{l({ en: 'Save as a poster', ur: 'پوسٹر محفوظ کریں' })}</span></button></div>
          </div>
          <p className="kh-note">{l({ en: `${c.measured} of these ${c.days} days were measured by monitors. The rest are PAQI estimates, which can miss a clean day. Data to ${fmtDate(PMETA.last, 'en')}. The sky thickens with the month you touch. That is a picture, not a photograph.`, ur: `ان ${c.days} دنوں میں سے ${c.measured} مانیٹروں سے ناپے گئے۔ باقی PAQI کے تخمینے ہیں جن سے کوئی صاف دن چھوٹ سکتا ہے۔ ڈیٹا ${fmtDate(PMETA.last, 'ur')} تک۔ جس مہینے کو چھوئیں آسمان اتنا ہی گدلا ہو جاتا ہے۔ یہ خاکہ ہے، تصویر نہیں۔` })} <SourceChip id="paqi-data" /> <SourceChip id="who-2021" /><span className="sr-only">{BRAND.name[lang]}</span></p>
        </div>
      </div>
    </section>
  )
}
