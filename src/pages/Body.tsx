import { CHECKED } from '../review'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Icon, PageHead, SectionHead, SourceChip } from '../components/Bits'
import { Contents, NextPage } from '../components/Extras'
import { Sheet } from '../components/Sheet'
import { useClarity, useClarityRange } from '../clarity'
import { DISTRICTS, I26, savedDistrict } from '../data/punjab'
import { useLang, type Bi } from '../i18n'
import { Later, Reveal, useReduced } from '../motion'
import { onFrame } from '../ticker'

/* ------------------------------ the paper body ------------------------------ */
type Part = { id: string; x: number; y: number; name: Bi; t: Bi; d: Bi; more?: Bi; src: string[] }
const PARTS: Part[] = [
  { id: 'eyes', x: 188, y: 104, name: { en: 'Eyes and throat', ur: 'آنکھیں اور گلا' }, t: { en: 'It stings first.', ur: 'پہلے جلن ہوتی ہے۔' }, d: { en: 'Smoke irritates the eyes and the airways. This is the mild end. Most healthy people recover quickly once the smoke is gone.', ur: 'دھواں آنکھوں اور سانس کی نالیوں میں جلن پیدا کرتا ہے۔ یہ ہلکا اثر ہے۔ دھواں ختم ہو تو زیادہ تر صحت مند لوگ جلد ٹھیک ہو جاتے ہیں۔' }, src: ['epa-smoke-course', 'epa-smoke-health'] },
  { id: 'lungs', x: 162, y: 292, name: { en: 'Lungs', ur: 'پھیپھڑے' }, t: { en: 'Coughing, wheezing, asthma attacks.', ur: 'کھانسی، سیٹی جیسی سانس، دمے کے دورے۔' }, d: { en: 'High levels of fine particles can cause lasting coughing, phlegm, wheezing and hard breathing. The evidence also says they are likely to set off asthma attacks bad enough for hospital.', ur: 'باریک ذرات کی زیادہ مقدار مسلسل کھانسی، بلغم، سیٹی جیسی سانس اور سانس کی دشواری کا سبب بن سکتی ہے۔ شواہد کے مطابق یہ دمے کے ایسے دورے بھی چھیڑ سکتے ہیں جن میں ہسپتال جانا پڑے۔' }, src: ['epa-smoke-course', 'epa-course'] },
  { id: 'heart', x: 222, y: 316, name: { en: 'Heart', ur: 'دل' }, t: { en: 'A few hours can be enough.', ur: 'چند گھنٹے بھی کافی ہو سکتے ہیں۔' }, d: { en: 'More PM2.5 over a few hours to weeks can trigger heart attacks. People who already have heart disease are most at risk.', ur: 'چند گھنٹوں سے ہفتوں تک زیادہ PM2.5 دل کے دورے کا سبب بن سکتا ہے۔ جنہیں پہلے سے دل کا مرض ہے انہیں سب سے زیادہ خطرہ ہے۔' }, more: { en: 'With heart disease, watch for a racing or uneven heartbeat, unusual tiredness, light-headedness, short breath or a tight chest. Chest pain is an emergency: call 1122.', ur: 'دل کا مرض ہو تو ان پر نظر رکھیں: دھڑکن کا تیز یا بے ترتیب ہونا، غیر معمولی تھکن، چکر، سانس پھولنا یا سینے میں جکڑن۔ سینے کا درد ایمرجنسی ہے: 1122 پر کال کریں۔' }, src: ['epa-heart'] },
  { id: 'brain', x: 218, y: 58, name: { en: 'Brain', ur: 'دماغ' }, t: { en: 'Strokes, and maybe dementia.', ur: 'فالج، اور شاید ڈیمینشیا۔' }, d: { en: 'There is strong evidence that fine particles can cause strokes. A 2024 Lancet report also lists air pollution among 14 dementia risks that can be changed. It says some of those links may be only partly the cause.', ur: 'اس بات کے مضبوط شواہد ہیں کہ باریک ذرات فالج کا سبب بن سکتے ہیں۔ لینسٹ کی 2024 کی رپورٹ فضائی آلودگی کو ڈیمینشیا کے 14 قابلِ تبدیلی خطرات میں گنتی ہے۔ رپورٹ یہ بھی کہتی ہے کہ ان میں سے کچھ تعلق شاید صرف جزوی وجہ ہوں۔' }, src: ['epa-course', 'lancet-dementia'] },
  { id: 'child', x: 336, y: 400, name: { en: 'Children', ur: 'بچے' }, t: { en: 'Lungs that grow less.', ur: 'پھیپھڑوں کی کم نشوونما۔' }, d: { en: 'Fine particles are likely to slow the growth of children’s lungs. For their size, children under seven also breathe in more air than adults do.', ur: 'باریک ذرات سے بچوں کے پھیپھڑوں کی نشوونما کم ہونے کا امکان ہے۔ سات سال سے چھوٹے بچے اپنے وزن کے لحاظ سے بڑوں سے زیادہ ہوا بھی اندر لیتے ہیں۔' }, src: ['epa-course', 'epa-inhale'] },
  { id: 'birth', x: 204, y: 430, name: { en: 'Pregnancy', ur: 'حمل' }, t: { en: 'Cleaner air, fewer early births.', ur: 'صاف ہوا، وقت سے پہلے کم پیدائشیں۔' }, d: { en: 'Researchers asked what Kraków’s 2010 would have looked like with its cleaner 2019 air. Their model gives 81 fewer babies born too early and 52 fewer born too small. It is a model, not a count.', ur: 'محققین نے پوچھا کہ اگر کراکوف میں 2010 کی ہوا 2019 جیسی صاف ہوتی تو کیا ہوتا۔ ان کے ماڈل کے مطابق 81 بچے کم وقت سے پہلے اور 52 کم وزن کے کم پیدا ہوتے۔ یہ ماڈل ہے، گنتی نہیں۔' }, src: ['krakow-health'] },
]
const SH = '#1c0f0a'
function PaperBody({ on, pick }: { on: string; pick: (id: string) => void }) {
  const { l } = useLang(), { reduced, calm } = useClarity(), box = useRef<HTMLDivElement>(null), way = useRef<SVGPathElement>(null), dots = useRef<(SVGCircleElement | null)[]>([])
  useEffect(() => { // smoke goes in at the nose, down the windpipe and into both lungs
    const p = way.current!, L = p.getTotalLength(), put = (now: number) => dots.current.forEach((c, i) => { if (!c) return; const q = ((now / 5200 + i / 16) % 1), a = p.getPointAtLength(q * L), side = i % 2 ? 1 : -1, open = Math.max(0, (q - 0.74) / 0.26); c.setAttribute('transform', `translate(${(a.x + side * open * 46 + Math.sin(i * 9 + now / 700) * 4 * (1 - q)).toFixed(1)} ${(a.y + Math.cos(i * 5 + now / 600) * 7 * (1 - q)).toFixed(1)})`); c.style.opacity = String(q > 0.94 ? (1 - q) / 0.06 : Math.min(1, q * 9)) })
    put(2600); if (reduced || calm) return
    return onFrame(box.current!, put)
  }, [reduced, calm])
  const G = (id: string, o: string, kids: React.ReactNode) => <g className="bd-p" data-on={on === id} style={{ transformOrigin: o }} onClick={() => pick(id)}>{kids}</g>
  return (
    <div className="bd-fig" ref={box} data-on={on} dir="ltr">
      <svg viewBox="0 0 420 500" aria-hidden="true">
        <g className="bd-skin">
          <path d="M210 14C166 14 144 46 147 88C149 116 164 136 178 146V172C118 182 82 214 72 270L58 500H362L348 270C338 214 302 182 242 172V146C256 136 271 116 273 88C276 46 254 14 210 14Z" fill={SH} opacity=".22" transform="translate(8 10)" />
          <path d="M210 14C166 14 144 46 147 88C149 116 164 136 178 146V172C118 182 82 214 72 270L58 500H362L348 270C338 214 302 182 242 172V146C256 136 271 116 273 88C276 46 254 14 210 14Z" fill="#c98a6a" />
          <path d="M210 14C254 14 276 46 273 88C271 116 256 136 242 146V172C302 182 338 214 348 270L362 500H210Z" fill={SH} opacity=".1" />
        </g>
        {G('brain', '210px 60px', <><path d="M166 66C160 40 180 26 198 32C212 20 244 26 248 48C260 60 250 84 232 82C214 94 170 90 166 66Z" fill={SH} opacity=".2" transform="translate(4 5)" /><path d="M166 66C160 40 180 26 198 32C212 20 244 26 248 48C260 60 250 84 232 82C214 94 170 90 166 66Z" fill="#f7b9c0" /><path d="M208 32C202 46 216 58 208 86M180 48C190 44 196 54 190 64M176 72C182 66 192 70 194 76M232 42C222 48 224 58 236 58M222 72C228 66 238 68 242 72" fill="none" stroke="#b8505f" strokeWidth="4" strokeLinecap="round" /></>)}
        {G('eyes', '188px 104px', <><path d="M168 104Q186 88 206 104Q186 118 168 104Z" fill="#fffaf0" /><circle cx="187" cy="103" r="7" fill="#17352f" /><path d="M220 104Q236 90 252 104Q236 117 220 104Z" fill="#fffaf0" /><circle cx="236" cy="103" r="6.4" fill="#17352f" /><path d="M212 106L204 126H214" fill="none" stroke="#8a4f36" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></>)}
        <path d="M210 150V246M210 240L172 268M210 240L248 268" fill="none" stroke="#fff6e4" strokeWidth="12" strokeLinecap="round" />{[164, 180, 196, 212, 228].map((y) => <path key={y} d={`M205 ${y}H215`} stroke="#d9b48f" strokeWidth="3" />)}
        {G('lungs', '210px 290px', <>{[1, -1].map((s) => <g key={s} transform={s < 0 ? 'translate(420 0) scale(-1 1)' : undefined}><g className="bd-breath"><path d="M196 238C158 228 114 282 108 352C112 384 170 382 192 354Z" fill={SH} opacity=".2" transform="translate(4 6)" /><path d="M196 238C158 228 114 282 108 352C112 384 170 382 192 354Z" fill="#e0596a" /><path d="M186 262C160 276 134 312 130 346M178 292L158 288M164 312L142 316" fill="none" stroke="#ffb7a8" strokeWidth="6" strokeLinecap="round" /></g></g>)}</>)}
        {G('heart', '220px 318px', <g className="bd-beat"><path d="M220 300C204 278 172 294 182 324C190 346 210 358 222 368C236 356 256 344 260 322C264 292 234 278 220 300Z" fill={SH} opacity=".24" transform="translate(4 6)" /><path d="M220 300C204 278 172 294 182 324C190 346 210 358 222 368C236 356 256 344 260 322C264 292 234 278 220 300Z" fill="#a3203a" /><path d="M212 290C210 276 220 268 228 270M230 288C232 278 240 274 248 278" fill="none" stroke="#d2566a" strokeWidth="7" strokeLinecap="round" /></g>)}
        {G('birth', '206px 436px', <><path d="M206 396C164 396 148 426 156 456C162 482 250 482 256 456C264 426 248 396 206 396Z" fill="#e9b08d" /><path d="M224 420A13 13 0 1 1 212 432C196 432 186 446 192 458C200 470 226 466 232 454" fill="#c4705c" stroke="#a5523f" strokeWidth="2.5" /></>)}
        {G('child', '336px 470px', <><path d="M336 336C310 336 300 356 304 376C306 388 314 396 322 400V408C294 414 284 432 282 500H390C388 432 378 414 350 408V400C358 396 366 388 368 376C372 356 362 336 336 336Z" fill={SH} opacity=".22" transform="translate(6 6)" /><path d="M336 336C310 336 300 356 304 376C306 388 314 396 322 400V408C294 414 284 432 282 500H390C388 432 378 414 350 408V400C358 396 366 388 368 376C372 356 362 336 336 336Z" fill="#b9764a" /><path d="M304 370C300 340 318 328 336 328S372 340 368 370C358 352 314 352 304 370Z" fill="#2a1a1c" /><circle cx="324" cy="376" r="3.6" fill="#2a1a1c" /><circle cx="348" cy="376" r="3.6" fill="#2a1a1c" /><path d="M332 430C320 428 306 448 308 472C314 480 328 478 332 470ZM340 430C352 428 366 448 364 472C358 480 344 478 340 470Z" fill="#f08a7c" /></>)}
        <path ref={way} d="M-10 60C40 40 90 150 150 124C178 116 196 128 208 140C212 170 210 210 210 262V300" fill="none" />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} ref={(e) => { dots.current[i] = e }} r={3 + (i % 3) * 1.6} fill={i % 3 ? '#4a4358' : '#6d5f52'} />)}
      </svg>
      {PARTS.map((p) => <button key={p.id} className="bd-dot" aria-pressed={on === p.id} aria-label={l(p.name)} style={{ left: `${(p.x / 420) * 100}%`, top: `${(p.y / 500) * 100}%` }} onClick={() => pick(p.id)} />)}
    </div>
  )
}
function BodyMap() {
  const { l } = useLang(), reduced = useReduced()
  const [on, setOn] = useState('lungs'), p = PARTS.find((q) => q.id === on)!
  return (
    <div className="bd">
      <PaperBody on={on} pick={setOn} />
      <div>
        <div className="bd-tabs" role="group" aria-label={l({ en: 'Part of the body', ur: 'جسم کا حصہ' })}>{PARTS.map((q) => <button key={q.id} className="pick" aria-pressed={q.id === on} onClick={() => setOn(q.id)}>{l(q.name)}</button>)}</div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={on} className="bd-say" initial={{ opacity: 0, rotateY: reduced ? 0 : -70 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ type: 'spring', stiffness: 130, damping: 17 }} aria-live="polite">
            <p className="display">{l(p.t)}</p><p className="mt-3 text-[1.1rem]">{l(p.d)}</p>{p.more && <p className="mt-3 font-semibold">{l(p.more)}</p>}
            <div className="mt-5 flex flex-wrap gap-2">{p.src.map((s) => <SourceChip key={s} id={s} />)}</div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ------------------------------ how small ------------------------------ */
/** A hair and a PM2.5 particle drawn to the same scale: about thirty to one (fastco-pm). */
function HowSmall() {
  const { l } = useLang(), ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { once: true, amount: 0.5 })
  return (
    <div ref={ref} className="hs" data-seen={seen}>
      <svg viewBox="0 0 900 380" role="img" aria-label={l({ en: 'A human hair seen end on, drawn as a huge circle, with a PM2.5 particle beside it as a small dot one thirtieth as wide', ur: 'سرے سے دیکھا گیا ایک انسانی بال، ایک بڑے دائرے کی صورت، اور ساتھ PM2.5 کا ذرہ، اس کی چوڑائی کا تیسواں حصہ' })}>
        <g className="hs-hair"><circle cx="246" cy="196" r="180" fill="#120906" opacity=".2" /><circle cx="240" cy="190" r="180" fill="#5a3a28" /><path d={Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 2 * Math.PI; return `M${240 + 180 * Math.cos(a)} ${190 + 180 * Math.sin(a)}L${240 + 158 * Math.cos(a + 0.12)} ${190 + 158 * Math.sin(a + 0.12)}` }).join('')} stroke="#7a5238" strokeWidth="5" /><circle cx="240" cy="190" r="150" fill="#6f4830" /><circle cx="240" cy="190" r="34" fill="#4a2e1f" /></g>
        <g className="hs-pm"><circle cx="560" cy="190" r="6" fill="#e0596a" /><circle cx="560" cy="190" r="24" fill="none" stroke="#fff6e4" strokeWidth="3" strokeDasharray="4 7" strokeLinecap="round" /></g>
      </svg>
      <span className="hs-a">{l({ en: 'One human hair, end on', ur: 'ایک انسانی بال، سرے سے' })}</span><span className="hs-b">{l({ en: 'One PM2.5 particle, same scale', ur: 'PM2.5 کا ایک ذرہ، اسی پیمانے پر' })}</span>
    </div>
  )
}

/* ------------------------------ what cleaner air saves ------------------------------ */
const STEPS = [{ v: 35, n: 0.22, t: '220,000' }, { v: 25, n: 0.52, t: '520,000' }, { v: 15, n: 1.2, t: '1.2 million' }, { v: 10, n: 1.7, t: '1.7 million' }]
function Steps() {
  const { l, lang } = useLang(), ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { once: true, amount: 0.35 })
  const D = DISTRICTS.find((d) => d.id === savedDistrict())!, avg = D.v.slice(0, I26).reduce((a, b) => a + b, 0) / I26
  const say = (s: (typeof STEPS)[number]) => (lang === 'ur' ? (s.n < 1 ? `${Math.round(s.n * 100)} ہزار`.replace('22 ہزار', '2 لاکھ 20 ہزار').replace('52 ہزار', '5 لاکھ 20 ہزار') : `${Math.round(s.n * 10)} لاکھ`) : s.t)
  return (
    <div ref={ref} className="stp" data-seen={seen}>
      <ol>{STEPS.map((s, i) => <li key={s.v} style={{ ['--h' as string]: s.n / 1.7, ['--i' as string]: i }}><b className="display">{say(s)}</b><i aria-hidden="true" /><span>{l({ en: `yearly PM2.5 of ${s.v}`, ur: `سالانہ PM2.5 ${s.v}` })}</span></li>)}</ol>
      <p className="stp-say">{l({ en: `Lives saved in the world each year if every country reached that step, by WHO’s estimate. ${D.en} averaged ${Math.round(avg)} µg/m³ in 2025, so even the first step is a long way down from here.`, ur: `عالمی ادارۂ صحت کے تخمینے کے مطابق، اگر ہر ملک اس درجے تک پہنچ جائے تو دنیا میں ہر سال اتنی جانیں بچیں۔ 2025 میں ${D.ur} کا اوسط ${Math.round(avg)} مائیکروگرام رہا، یعنی پہلا درجہ بھی یہاں سے بہت نیچے ہے۔` })}</p>
      <div className="mt-4 flex flex-wrap gap-2"><SourceChip id="who-ambient" /><SourceChip id="paqi-data" /></div>
    </div>
  )
}

/* ------------------------------ asthma attack ------------------------------ */
const AID: { t: Bi; d: Bi; call?: boolean }[] = [
  { t: { en: 'Sit up straight.', ur: 'سیدھے بیٹھیں۔' }, d: { en: 'Do not lie down. Try to stay calm.', ur: 'لیٹیں نہیں۔ پرسکون رہنے کی کوشش کریں۔' } },
  { t: { en: 'Use the reliever inhaler.', ur: 'آرام دینے والا انہیلر لیں۔' }, d: { en: 'Blue reliever: 1 puff every 30 to 60 seconds, 10 puffs at most. Shake it between puffs and use a spacer if there is one. If the doctor gave an AIR or MART inhaler instead: 1 puff every 1 to 3 minutes, 6 at most. A personal asthma plan comes before these numbers.', ur: 'نیلا انہیلر: ہر 30 سے 60 سیکنڈ میں 1 پف، زیادہ سے زیادہ 10 پف۔ ہر پف سے پہلے ہلائیں، اسپیسر ہو تو استعمال کریں۔ اگر ڈاکٹر نے AIR یا MART انہیلر دیا ہے: ہر 1 سے 3 منٹ میں 1 پف، زیادہ سے زیادہ 6۔ ذاتی دمہ پلان ان اعداد پر مقدم ہے۔' } },
  { t: { en: 'Call 1122 now if it is not working.', ur: 'فائدہ نہ ہو تو فوراً 1122 پر کال کریں۔' }, d: { en: 'Call straight away if they get worse at any time, are no better after the most puffs allowed, or there is no inhaler.', ur: 'فوراً کال کریں اگر حالت کسی بھی وقت بگڑے، زیادہ سے زیادہ پف کے بعد بھی بہتری نہ ہو، یا انہیلر موجود نہ ہو۔' }, call: true },
  { t: { en: 'After 10 minutes, repeat.', ur: '10 منٹ بعد دہرائیں۔' }, d: { en: 'If help has not come and they are no better, use the inhaler again, up to the same number of puffs.', ur: 'مدد نہ پہنچی ہو اور بہتری نہ ہو تو انہیلر دوبارہ لیں، اتنے ہی پف تک۔' } },
  { t: { en: 'See a doctor within 2 days.', ur: '2 دن کے اندر ڈاکٹر کو دکھائیں۔' }, d: { en: 'Do this even if they feel fine again. The treatment may need to change.', ur: 'طبیعت ٹھیک لگے تب بھی۔ علاج بدلنے کی ضرورت ہو سکتی ہے۔' } },
]
function Aid() {
  const { l: say, lang } = useLang(), reduced = useReduced(), [i, setI] = useState(0), s = AID[i]
  // until the Urdu steps are checked, Urdu readers are told to call first and get the English steps
  const en = lang === 'ur' && !CHECKED.urduAsthma, l = (b: Bi) => (en ? b.en : say(b))
  return (
    <>
    {en && <div className="panel mb-6 p-5 sm:p-7" lang="ur" dir="rtl"><p className="display text-[1.5rem]">سانس کی دشواری ہو تو فوراً 1122 پر کال کریں۔</p><p className="mt-2">اردو ہدایات ابھی جانچی جا رہی ہیں۔ تب تک قدم نیچے انگریزی میں ہیں۔</p><a className="btn mt-4" href="tel:1122"><Icon name="phone" size={18} /><span>1122 پر کال کریں</span></a></div>}
    <div className="aid" lang={en ? 'en' : undefined} dir={en ? 'ltr' : undefined}>
      <ol className="aid-n">{AID.map((q, k) => <li key={k}><button aria-current={k === i ? 'step' : undefined} aria-label={`${k + 1}. ${l(q.t)}`} onClick={() => setI(k)}>{k + 1}</button></li>)}</ol>
      <div className="aid-card" data-call={!!s.call}>
        <AnimatePresence mode="wait" initial={false}><motion.div key={i} initial={{ opacity: 0, rotateX: reduced ? 0 : 70 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ type: 'spring', stiffness: 170, damping: 19 }} style={{ transformOrigin: '50% 0', transformPerspective: 900 }} aria-live="polite"><p className="display">{l(s.t)}</p><p>{l(s.d)}</p></motion.div></AnimatePresence>
        <div className="aid-go"><button className="btn btn-glaze" disabled={!i} onClick={() => setI(i - 1)}><Icon name="prev" size={18} /><span>{l({ en: 'Back', ur: 'پیچھے' })}</span></button><button className="btn btn-glaze" disabled={i === AID.length - 1} onClick={() => setI(i + 1)}><span>{l({ en: 'Next step', ur: 'اگلا قدم' })}</span><Icon name="next" size={18} /></button><a className="btn" href="tel:1122"><Icon name="phone" size={18} /><span>{l({ en: 'Call 1122', ur: '1122 پر کال کریں' })}</span></a></div>
      </div>
      <div><p className="desk-note !mt-0">{l({ en: 'Written from the UK health service’s advice, with Punjab’s number in place of 999. It is not a substitute for a doctor. If you live with asthma, ask your doctor for your own written plan before smog season.', ur: 'برطانوی صحت کے ادارے کے مشورے سے لکھا گیا، 999 کی جگہ پنجاب کا نمبر۔ یہ ڈاکٹر کا متبادل نہیں۔ دمہ ہو تو سموگ کے موسم سے پہلے ڈاکٹر سے اپنا تحریری پلان لیں۔' })}</p><div className="mt-3 flex flex-wrap gap-2"><SourceChip id="nhs-asthma" /><SourceChip id="rescue-1122" /></div></div>
    </div>
    </>
  )
}

/** WHAT IT DOES TO YOU: the body, how small the dust is, what cleaner air saves, and an asthma attack step by step. */
export default function Body() {
  useClarityRange(0.3, 0.95)
  return (
    <>
      <PageHead kind="body" title={{ en: 'What it does to you.', ur: 'یہ آپ کے ساتھ کیا کرتی ہے۔' }} desc={{ en: 'Follow the smoke in, from your eyes to your heart. Each claim names the study or agency behind it.', ur: 'دھوئیں کے ساتھ اندر چلیں، آنکھوں سے دل تک۔ ہر دعوے کے ساتھ اس کا ادارہ یا تحقیق درج ہے۔' }} tabs={<Contents items={[{ id: 'map', t: { en: 'The body', ur: 'جسم' } }, { id: 'small', t: { en: 'How small', ur: 'کتنا باریک' } }, { id: 'lives', t: { en: 'Lives saved', ur: 'بچی جانیں' } }, { id: 'asthma', t: { en: 'Asthma attack', ur: 'دمے کا دورہ' } }]} />} />
      <Later>
        <Sheet id="map"><Reveal><SectionHead title={{ en: 'Touch a part of the body.', ur: 'جسم کا کوئی حصہ چھوئیں۔' }} /></Reveal><BodyMap /></Sheet>
        <Sheet id="small"><Reveal><SectionHead title={{ en: 'It fits where dust cannot.', ur: 'یہ وہاں پہنچتا ہے جہاں گرد نہیں۔' }} body={{ en: 'PM2.5 is about thirty times thinner than a human hair. That is why you cannot see one particle, only the haze that billions make, and why a dupatta does not stop it.', ur: 'PM2.5 انسانی بال سے تقریباً تیس گنا باریک ہے۔ اسی لیے ایک ذرہ نظر نہیں آتا، صرف اربوں ذروں کی دھند دکھتی ہے، اور اسی لیے دوپٹہ اسے نہیں روکتا۔' }} /></Reveal><HowSmall /><div className="mt-5 flex flex-wrap gap-2"><SourceChip id="fastco-pm" /><SourceChip id="epa-reduce" /></div></Sheet>
        <Sheet id="lives"><Reveal><SectionHead title={{ en: 'Each step down saves lives.', ur: 'ہر درجہ کم ہو تو جانیں بچتی ہیں۔' }} body={{ en: 'WHO linked 4.5 million early deaths to outdoor air in 2023. Heart disease and stroke made up 68% of them.', ur: 'عالمی ادارۂ صحت نے 2023 میں 45 لاکھ قبل از وقت اموات کو باہر کی ہوا سے جوڑا۔ ان میں 68% دل کے امراض اور فالج سے تھیں۔' }} /></Reveal><Steps /></Sheet>
        <Sheet id="asthma"><Reveal><SectionHead title={{ en: 'Someone is having an asthma attack.', ur: 'کسی کو دمے کا دورہ پڑ رہا ہے۔' }} body={{ en: 'Wheezing, coughing, a tight chest, trouble breathing. Go through these in order.', ur: 'سیٹی جیسی سانس، کھانسی، سینے میں جکڑن، سانس کی دشواری۔ ترتیب سے یہ کریں۔' }} /></Reveal><Aid /></Sheet>
        <NextPage to="/protect" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'Protect yourself', ur: 'اپنا بچاؤ کریں' }} />
      </Later>
    </>
  )
}
