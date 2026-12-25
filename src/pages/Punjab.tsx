import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useClarity, useClarityRange } from '../clarity'
import { useLang } from '../i18n'
import { Later, SmokeNumber, Reveal, Hoist } from '../motion'
import { BANDS, bandOf } from '../bands'
import { DISTRICTS, FACTS, PMETA, PMONTHS, PN, PROV, PROV_M, pIndex, pIso, project, saveDistrict, savedDistrict } from '../data/punjab'
import { monthLabel } from '../data/months'
import { fmtDate } from '../data/sources'
import { Accordion, Icon, PageHead, SectionHead, SourceChip } from '../components/Bits'
import { Contents, NextPage } from '../components/Extras'
import { MapLegend, PunjabMap, type MapApi } from '../components/PunjabMap'
import { DistrictPanel, DistrictSelect, MonthLines, Race } from '../components/DistrictBits'
import { SkyLeague } from '../components/SkyLeague'
import { Live } from '../components/Live'

type Mode = 'day' | 'month'
const NONE = DISTRICTS.map(() => false)
const JUMPS = [
  { d: '2025-11-01', en: 'Smog season 2025', ur: 'سموگ کا موسم 2025' },
  { d: '2026-07-20', en: 'Monsoon 2026', ur: 'مون سون 2026' },
  { d: '2026-11-01', en: 'November 2026', ur: 'نومبر 2026' },
]

function Explorer({ sel, setSel }: { sel: number; setSel: (i: number) => void }) {
  const { l, t, lang } = useLang()
  const { reduced } = useClarity()
  const api = useRef<MapApi>(null)
  const [mode, setMode] = useState<Mode>('day')
  const [i, setI] = useState(PN - 1)
  const [mi, setMi] = useState(PMONTHS.length - 1)
  const [play, setPlay] = useState(false)
  const [fast, setFast] = useState(false)
  const [smoke, setSmoke] = useState(true)
  const [all, setAll] = useState(false)
  const [geo, setGeo] = useState<'' | 'wait' | 'out' | 'no'>('')
  const strip = useRef<HTMLCanvasElement>(null)
  const day = mode === 'day'
  const n = day ? PN : PMONTHS.length
  const pos = day ? i : mi
  const setPos = day ? setI : setMi

  const values = useMemo(() => DISTRICTS.map((d) => (day ? d.v[i] : d.m[PMONTHS[mi]])), [day, i, mi])
  const est = useMemo(() => (day ? DISTRICTS.map((d) => d.basis[i] !== 'm') : NONE), [day, i])
  useEffect(() => api.current?.set(values, est), [values, est])

  useEffect(() => {
    if (!play) return
    const id = setInterval(() => setPos((p) => { if (p >= n - 1) { setPlay(false); return p } return p + 1 }), day ? (fast ? 60 : 160) : fast ? 350 : 800)
    return () => clearInterval(id)
  }, [play, fast, n, day, setPos])

  // the strip under the map: the province's plain average
  useEffect(() => {
    const c = strip.current!
    const src = day ? PROV : PROV_M
    c.width = src.length * (day ? 2 : 24); c.height = 92
    const x = c.getContext('2d')!, w = c.width / src.length, hi = Math.max(...PROV)
    src.forEach((v, k) => { const h = Math.max(3, (v / hi) * 88); x.fillStyle = BANDS[bandOf(v).i].color; x.fillRect(k * w, 92 - h, day ? w + 0.4 : w - 3, h) })
  }, [day])

  const when = day ? fmtDate(pIso(i), lang) : monthLabel(PMONTHS[mi], lang)
  const rank = useMemo(() => values.filter((v) => v > values[sel]).length + 1, [values, sel])
  const nEst = est.filter(Boolean).length
  const pick = useCallback((k: number) => { setPlay(false); setMode('day'); setI(k) }, [])

  const find = () => {
    if (!navigator.geolocation) return setGeo('no')
    setGeo('wait')
    navigator.geolocation.getCurrentPosition(
      (p) => { const q = project(p.coords.latitude, p.coords.longitude); const k = api.current?.hit(q.x, q.y) ?? -1; if (k < 0) setGeo('out'); else { setSel(k); setGeo('') } },
      () => setGeo('no'), { timeout: 10000, maximumAge: 6e5 })
  }

  return (
    <section id="map" className="wrap scroll-mt-24 py-[clamp(1.5rem,4vh,3rem)]">
      <div className="px-grid">
        <div className="panel px-main">
          <div className="px-tools">
            <DistrictSelect id="px-d" sel={sel} onSel={setSel} label={{ en: 'District', ur: 'ضلع' }} />
            <button className="btn btn-ghost btn-sm self-end" onClick={find} disabled={geo === 'wait'}><Icon name="pin" size={17} /><span>{geo === 'wait' ? l({ en: 'Looking', ur: 'تلاش جاری' }) : l({ en: 'Find mine', ur: 'میرا ضلع' })}</span></button>
          </div>
          {geo === 'out' && <p className="mt-2 text-[0.92rem]" role="status">{l({ en: 'You seem to be outside Punjab. Other provinces come next.', ur: 'لگتا ہے آپ پنجاب سے باہر ہیں۔ دوسرے صوبے اگلے مرحلے میں آئیں گے۔' })}</p>}
          {geo === 'no' && <p className="mt-2 text-[0.92rem]" role="status">{l({ en: 'Location is off or not allowed here. Choose your district from the list.', ur: 'مقام بند ہے یا یہاں اجازت نہیں۔ فہرست سے اپنا ضلع چنیں۔' })}</p>}
          <div className="px-when">
            <p className="display text-[clamp(1.7rem,5vw,2.8rem)]">{when}</p>
            <div className="seg2" role="group" aria-label={l({ en: 'View', ur: 'منظر' })}>
              <button aria-pressed={day} onClick={() => { setPlay(false); setMode('day') }}>{l({ en: 'Days', ur: 'دن' })}</button>
              <button aria-pressed={!day} onClick={() => { setPlay(false); setMode('month') }}>{l({ en: 'Months', ur: 'مہینے' })}</button>
            </div>
          </div>
          <PunjabMap api={api} sel={sel} onSel={setSel} smoke={smoke} />
          <div className="tm-bars px-bars" dir="ltr">
            <canvas ref={strip} aria-hidden="true" />
            <div className="tm-head" style={{ transform: `translate3d(${((pos + 0.5) / n) * 100}%,0,0)` }} aria-hidden="true"><i /></div>
            <input type="range" min={0} max={n - 1} value={pos} onChange={(e) => { setPlay(false); setPos(+e.target.value) }} aria-label={l({ en: 'Move through time', ur: 'وقت میں چلیں' })} aria-valuetext={when} />
          </div>
          <div className="mono mt-3 flex justify-between !normal-case !tracking-normal" dir="ltr"><span>{fmtDate(PMETA.start, lang)}</span><span>{fmtDate(day ? PMETA.last : '2026-11-30', lang)}</span></div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button className="btn" onClick={() => { if (!play && pos >= n - 1) setPos(day ? pIndex('2026-10-01') : 0); setPlay(!play) }}><Icon name={play ? 'pause' : 'play'} size={18} /><span>{play ? l({ en: 'Pause', ur: 'روکیں' }) : l({ en: 'Play', ur: 'چلائیں' })}</span></button>
            <button className="btn btn-ghost btn-sm" aria-pressed={fast} onClick={() => setFast(!fast)}>{fast ? l({ en: 'Fast', ur: 'تیز' }) : l({ en: 'Slow', ur: 'آہستہ' })}</button>
            {!reduced && <button className="btn btn-ghost btn-sm" aria-pressed={smoke} onClick={() => setSmoke(!smoke)}><Icon name="smoke" size={16} /><span>{smoke ? l({ en: 'Smoke on', ur: 'دھواں آن' }) : l({ en: 'Smoke off', ur: 'دھواں آف' })}</span></button>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">{JUMPS.map((j) => <button key={j.d} className="pick" onClick={() => { setMode('day'); setI(pIndex(j.d)); setPlay(!reduced) }}>{l(j)}</button>)}</div>
          <MapLegend />
          <p className="mt-3 text-[0.88rem]">{day ? l({ en: `On this day ${36 - nEst} districts were measured and ${nEst} estimated. `, ur: `اس دن ${36 - nEst} اضلاع ناپے گئے اور ${nEst} کا تخمینہ ہے۔ ` }) : l({ en: 'Bands are made for 24-hour values, so read a month against them only as a guide. ', ur: 'درجے 24 گھنٹے کی اقدار کے لیے ہیں، مہینے کے لیے صرف رہنمائی سمجھیں۔ ' })}{l({ en: 'The drifting smoke is decoration. It shows thickness, not wind.', ur: 'بہتا دھواں سجاوٹ ہے۔ یہ گاڑھا پن دکھاتا ہے، ہوا کا رخ نہیں۔' })}</p>
          <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="paqi-data" /><SourceChip id="smog-replay" /><SourceChip id="wfp-bounds" /></div>
        </div>
        <div className="px-side">
          <div className="panel p-5 sm:p-7"><DistrictPanel sel={sel} i={i} value={values[sel]} est={est[sel]} rank={rank} when={when} onPick={pick} /></div>
        </div>
        <div className="panel px-race" id="race">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><h2 className="display text-[clamp(1.6rem,4vw,2.4rem)]">{l({ en: 'The race nobody wants to win', ur: 'وہ دوڑ جو کوئی جیتنا نہیں چاہتا' })}</h2><p className="mono !normal-case">{when} · µg/m³</p></div>
          <Race values={values} est={est} sel={sel} onSel={setSel} all={all} />
          <button className="btn btn-ghost btn-sm mt-4" aria-expanded={all} onClick={() => setAll(!all)}>{all ? l({ en: 'Show the top 10', ur: 'صرف پہلے 10' }) : l({ en: 'Show all 36 districts', ur: 'تمام 36 اضلاع' })}</button>
          <span className="sr-only" aria-live="polite">{!play ? `${l(DISTRICTS[sel])}, ${Math.round(values[sel])}, ${t(BANDS[bandOf(values[sel]).i].nameKey)}` : ''}</span>
        </div>
      </div>
    </section>
  )
}

function Fact({ n, k, suffix, children }: { n: number; k: number; suffix?: string; children: React.ReactNode }) {
  return <Hoist i={k} className="grid"><div className="pfact h-full"><p className="num" dir="ltr"><SmokeNumber value={n} />{suffix && <small>{suffix}</small>}</p><p>{children}</p></div></Hoist>
}

function Facts() {
  const { l, lang } = useLang()
  const F = FACTS
  return (
    <section id="facts" className="wrap scroll-mt-24 py-[clamp(3rem,8vh,6rem)]">
      <Reveal><SectionHead title={{ en: 'A Punjab problem, not a Lahore problem.', ur: 'یہ پنجاب کا مسئلہ ہے، صرف لاہور کا نہیں۔' }} body={{ en: `Worked out from the daily values on this page, 1 January to ${fmtDate(PMETA.last, 'en')}.`, ur: `اس صفحے کی روزانہ اقدار سے نکالا گیا، 1 جنوری سے ${fmtDate(PMETA.last, 'ur')} تک۔` }} /></Reveal>
      <div className="pfacts">
        <Fact n={F.allWho} k={0} suffix={` / ${F.days}`}>{l({ en: 'days in 2026 when not one of the 36 districts met the WHO daily guideline of 15 µg/m³.', ur: '2026 کے وہ دن جب 36 میں سے ایک ضلع بھی عالمی ادارۂ صحت کی روزانہ حد 15 مائیکروگرام پر پورا نہ اترا۔' })}</Fact>
        <Fact n={F.allPeqs} k={1} suffix={` / ${F.days}`}>{l({ en: 'days in 2026 when every district was over Punjab’s own daily limit of 35 µg/m³.', ur: '2026 کے وہ دن جب ہر ضلع پنجاب کی اپنی روزانہ حد 35 مائیکروگرام سے اوپر تھا۔' })}</Fact>
        <Fact n={F.worst.v} k={2}>{l({ en: `µg/m³ in ${F.worst.d.en} on ${fmtDate(pIso(F.worst.i), 'en')}, the highest district day since January 2025. It was measured, not estimated.`, ur: `مائیکروگرام، ${F.worst.d.ur}، ${fmtDate(pIso(F.worst.i), 'ur')}۔ جنوری 2025 سے کسی ضلع کا سب سے زیادہ دن۔ یہ ناپا گیا، تخمینہ نہیں۔` })}</Fact>
        <Fact n={PROV[F.hi]} k={3}>{l({ en: `µg/m³, the average of all 36 districts on ${fmtDate(pIso(F.hi), 'en')}, the worst day for the whole province. The best was ${Math.round(PROV[F.lo])} on ${fmtDate(pIso(F.lo), 'en')}.`, ur: `مائیکروگرام، ${fmtDate(pIso(F.hi), 'ur')} کو تمام 36 اضلاع کا اوسط، پورے صوبے کا بدترین دن۔ بہترین دن ${fmtDate(pIso(F.lo), 'ur')} کو ${Math.round(PROV[F.lo])} تھا۔` })}</Fact>
      </div>
      <div className="mt-5 flex flex-wrap gap-2"><SourceChip id="paqi-data" /><SourceChip id="who-2021" /><SourceChip id="crea-punjab" /></div>
      <p className="mt-3 max-w-[70ch] text-[0.92rem]">{lang === 'en' ? `Over both years ${F.measuredPct}% of the ${F.total.toLocaleString('en-GB')} district days were measured. The rest are PAQI estimates.` : `دونوں برسوں کے ${F.total.toLocaleString('en-GB')} ضلعی دنوں میں سے ${F.measuredPct}% ناپے گئے۔ باقی PAQI کے تخمینے ہیں۔`}</p>
    </section>
  )
}

function Compare({ sel }: { sel: number }) {
  const { l } = useLang()
  const [a, setA] = useState(sel)
  const [b, setB] = useState(DISTRICTS.findIndex((d) => d.id === 'rawalpindi'))
  useEffect(() => setA(sel), [sel])
  const A = DISTRICTS[a], B = DISTRICTS[b]
  const m26 = PMONTHS.filter((m) => m.startsWith('2026'))
  const vals = (d: typeof A) => Array.from({ length: 12 }, (_, k) => d.m[`2026-${String(k + 1).padStart(2, '0')}`] ?? null)
  const wins = m26.filter((m) => A.m[m] > B.m[m]).length
  return (
    <section id="compare" className="wrap scroll-mt-24 py-[clamp(3rem,8vh,6rem)]">
      <Reveal><SectionHead title={{ en: 'Put two districts next to each other.', ur: 'دو اضلاع کو ساتھ رکھیں۔' }} /></Reveal>
      <Reveal>
        <div className="panel p-5 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2"><DistrictSelect id="cmp-a" sel={a} onSel={setA} label={{ en: 'First district', ur: 'پہلا ضلع' }} /><DistrictSelect id="cmp-b" sel={b} onSel={setB} label={{ en: 'Second district', ur: 'دوسرا ضلع' }} /></div>
          <div className="mt-6"><MonthLines label={l({ en: `Monthly PM2.5 in 2026, ${A.en} and ${B.en}`, ur: `2026 میں ماہانہ PM2.5، ${A.ur} اور ${B.ur}` })} series={a === b ? [{ name: `${l(A)} · 2026`, v: vals(A) }] : [{ name: `${l(A)} · 2026`, v: vals(A) }, { name: `${l(B)} · 2026`, v: vals(B), dash: '7 6', w: 2.4 }]} /></div>
          {a !== b && <p className="mt-4 text-[1.05rem]" aria-live="polite">{l({ en: `${A.en} had the higher monthly average in ${wins} of ${m26.length} months of 2026.`, ur: `2026 کے ${m26.length} مہینوں میں سے ${wins} میں ${A.ur} کا ماہانہ اوسط زیادہ تھا۔` })}</p>}
          <div className="mt-4"><SourceChip id="paqi-data" /></div>
        </div>
      </Reveal>
    </section>
  )
}

/** The province: 36 paper pieces blow in and join up. The colours are only paper, not readings. */
const PAPER = ['#b8323a', '#e9a06b', '#fff6e4', '#7c2f55', '#2f8f83']
function MapArt() {
  const s = 150 / Math.max(PMETA.w, PMETA.h)
  return <g transform={`scale(${s}) translate(${-PMETA.w / 2} ${-PMETA.h / 2})`} stroke="#17352f" strokeWidth="7" strokeLinejoin="round">{DISTRICTS.map((d, i) => <path key={d.id} d={d.d} fill={PAPER[(i * 3) % 5]} className="mappiece" style={{ ['--x' as string]: `${((i * 137) % 900) - 1100}px`, ['--y' as string]: `${((i * 211) % 1300) - 500}px`, ['--r' as string]: `${((i * 77) % 240) - 120}deg`, animationDelay: `${0.5 + ((i * 7) % 36) * 0.035}s` }} />)}</g>
}

export default function Punjab() {
  useClarityRange(0.3, 1)
  const { l } = useLang()
  const [sel, setS] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict()))
  const setSel = useCallback((i: number) => { setS(i); saveDistrict(DISTRICTS[i].id) }, [])
  return (
    <>
      <PageHead kind="punjab" art={<MapArt />} title={{ en: 'Thirty-six districts, one sky.', ur: 'چھتیس اضلاع، ایک آسمان۔' }} desc={{ en: `Every district of Punjab, every day from 1 January 2025 to ${fmtDate(PMETA.last, 'en')}. Press play and watch the smog arrive.`, ur: `پنجاب کا ہر ضلع، 1 جنوری 2025 سے ${fmtDate(PMETA.last, 'ur')} تک ہر دن۔ چلائیں اور سموگ کو آتا دیکھیں۔` }} />
      <Contents items={[{ id: 'map', t: { en: 'Map', ur: 'نقشہ' } }, { id: 'race', t: { en: 'Ranking', ur: 'درجہ بندی' } }, { id: 'live', t: { en: 'Now and next', ur: 'ابھی اور آگے' } }, { id: 'facts', t: { en: 'In numbers', ur: 'اعداد میں' } }, { id: 'open', t: { en: 'Open-sky days', ur: 'کھلے آسمان کے دن' } }, { id: 'compare', t: { en: 'Compare', ur: 'موازنہ' } }, { id: 'method', t: { en: 'Method', ur: 'طریقہ' } }]} />
      <Later>
      <Explorer sel={sel} setSel={setSel} />
      <section id="live" className="wrap scroll-mt-24 py-[clamp(3rem,8vh,6rem)]">
        <Reveal><SectionHead title={{ en: 'What the model expects.', ur: 'ماڈل کیا توقع رکھتا ہے۔' }} /></Reveal>
        <div className="mb-4 max-w-sm"><DistrictSelect id="live-d" sel={sel} onSel={setSel} label={{ en: 'District', ur: 'ضلع' }} /></div>
        <Live sel={sel} onSel={setSel} />
      </section>
      <Facts />
      <section id="open" className="wrap scroll-mt-24 py-[clamp(3rem,8vh,6rem)]">
        <Reveal><SectionHead title={{ en: 'Who saw an open sky in 2026?', ur: '2026 میں کھلا آسمان کسے ملا؟' }} body={{ en: 'One sun is one day at or under 15 µg/m³, the WHO daily guideline. Tap a district to load it on the map.', ur: 'ایک سورج ایک دن ہے جب ہوا 15 مائیکروگرام یا کم رہی، یعنی عالمی ادارۂ صحت کی روزانہ حد میں۔ نقشے پر لانے کے لیے ضلع دبائیں۔' }} /></Reveal>
        <SkyLeague onSel={(i) => { setSel(i); document.getElementById('map')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }} />
      </section>
      <Compare sel={sel} />
      <section id="method" className="wrap scroll-mt-24 py-[clamp(3rem,8vh,6rem)]">
        <Reveal><SectionHead title={{ en: 'How far to trust this map.', ur: 'اس نقشے پر کتنا بھروسا کریں۔' }} /></Reveal>
        <Accordion items={[
          { q: { en: 'Who measured this?', ur: 'یہ کس نے ناپا؟' }, a: { en: 'The Pakistan Air Quality Initiative, an independent research and advocacy group with its own monitors. Its data are open under CC BY 4.0. We read them through an open archive called smog-replay and fixed the exact version we used, so anyone can check our numbers.', ur: 'پاکستان ایئر کوالٹی انیشی ایٹو نے، جو اپنے مانیٹروں والا ایک آزاد تحقیقی اور عوامی آگاہی ادارہ ہے۔ اس کا ڈیٹا CC BY 4.0 کے تحت کھلا ہے۔ ہم نے اسے smog-replay نامی کھلے آرکائیو سے لیا اور استعمال شدہ ورژن محفوظ کر دیا، تاکہ کوئی بھی ہمارے اعداد جانچ سکے۔' } },
          { q: { en: 'What is an estimate?', ur: 'تخمینہ کیا ہے؟' }, a: { en: 'When a district had no monitor with a full day, the archive uses PAQI’s modelled map for that day. In 2026 that map missed real monitors by about 19 µg/m³ on average, and it reads low in smog season. We mark every estimate with ≈ and stripes. The archive’s days after 3 December 2026 use a forecast, so we leave them out.', ur: 'جب کسی ضلعے میں کسی مانیٹر کا دن مکمل نہ ہو تو آرکائیو اس دن کے لیے PAQI کا ماڈل نقشہ استعمال کرتا ہے۔ 2026 میں یہ نقشہ اصل مانیٹروں سے اوسطاً تقریباً 19 مائیکروگرام ہٹا ہوا تھا، اور سموگ کے موسم میں کم بتاتا ہے۔ ہم ہر تخمینے پر ≈ اور دھاریاں لگاتے ہیں۔ آرکائیو میں 3 دسمبر 2026 کے بعد کے دن پیش گوئی پر ہیں، اس لیے ہم انہیں شامل نہیں کرتے۔' } },
          { q: { en: 'Can I compare 2025 with 2026?', ur: 'کیا میں 2025 کا 2026 سے موازنہ کر سکتا ہوں؟' }, a: { en: 'With care. Monitors were added between the years, and the 2025 estimates used an earlier model. A lower number could mean cleaner air or just a different set of monitors.', ur: 'احتیاط سے۔ دونوں برسوں کے درمیان مانیٹر بڑھے، اور 2025 کے تخمینے پرانے ماڈل سے ہیں۔ کم عدد کا مطلب صاف ہوا بھی ہو سکتا ہے اور صرف مختلف مانیٹر بھی۔' } },
          { q: { en: 'Why only 36 districts?', ur: 'صرف 36 اضلاع کیوں؟' }, a: { en: 'Punjab has created newer districts since these boundaries were drawn in 2022. The daily archive still uses the 36, so the map does too. Islamabad is its own territory, which is why there is a hole near Rawalpindi. The other provinces come next.', ur: '2022 کی ان حدود کے بعد پنجاب میں نئے اضلاع بنے ہیں۔ روزانہ آرکائیو اب بھی 36 استعمال کرتا ہے، اس لیے نقشہ بھی۔ اسلام آباد الگ علاقہ ہے، اسی لیے راولپنڈی کے قریب خالی جگہ ہے۔ دوسرے صوبے اگلے مرحلے میں آئیں گے۔' } },
        ]} />
        <div className="mt-5 flex flex-wrap gap-2"><SourceChip id="paqi-data" /><SourceChip id="smog-replay" /><SourceChip id="wfp-bounds" /><SourceChip id="epd-h1-2026" /></div>
      </section>
      <NextPage to="/my-air" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'What did you breathe?', ur: 'آپ نے کیا سانس لیا؟' }} />
      </Later>
    </>
  )
}
