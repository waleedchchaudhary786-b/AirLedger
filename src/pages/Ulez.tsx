import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClarityRange } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Reveal, SETTLE, useReduced } from '../motion'
import { CopyButton, Icon, PageHead, SectionHead, SourceChip, Term, type IconName } from '../components/Bits'

const Draft = () => {
  const { l } = useLang()
  return <span className="chip sample">{l({ en: 'Draft: replace with the author’s findings', ur: 'مسودہ: مصنف کے نتائج سے بدلیں' })}</span>
}

/* ------------------------- how it works scene ------------------------- */
const STEPS: { icon: IconName; t: Bi; d: Bi }[] = [
  { icon: 'truck', t: { en: 'A vehicle drives in', ur: 'گاڑی اندر آتی ہے' }, d: { en: 'A car enters the charging zone. Nobody stops it and there is no gate.', ur: 'ایک گاڑی چارج والے علاقے میں داخل ہوتی ہے۔ کوئی اسے روکتا نہیں اور کوئی گیٹ نہیں۔' } },
  { icon: 'camera', t: { en: 'A camera reads the plate', ur: 'کیمرا نمبر پلیٹ پڑھتا ہے' }, d: { en: 'Cameras read the number plate as the car passes.', ur: 'گاڑی کے گزرتے ہی کیمرے نمبر پلیٹ پڑھ لیتے ہیں۔' } },
  { icon: 'search', t: { en: 'A computer checks the standard', ur: 'کمپیوٹر معیار جانچتا ہے' }, d: { en: 'The plate is looked up to see whether the vehicle meets the emissions standard.', ur: 'پلیٹ دیکھ کر معلوم کیا جاتا ہے کہ گاڑی اخراج کے معیار پر پوری اترتی ہے یا نہیں۔' } },
  { icon: 'ticket', t: { en: 'Pay, or drive free', ur: 'ادائیگی کریں، یا مفت چلیں' }, d: { en: 'A vehicle that meets the standard drives free. One that does not owes the daily charge.', ur: 'معیار پر پوری اترنے والی گاڑی مفت چلتی ہے۔ نہ اترنے والی پر روزانہ چارج لگتا ہے۔' } },
]

function Scene() {
  const { l } = useLang()
  const reduced = useReduced()
  const [s, setS] = useState(0)
  const [ok, setOk] = useState(false)
  const [auto, setAuto] = useState(!reduced)
  useEffect(() => {
    if (!auto) return
    const id = setInterval(() => setS((v) => (v + 1) % 4), 2600)
    return () => clearInterval(id)
  }, [auto])
  const carX = [40, 170, 300, 440][s]
  return (
    <div className="panel p-4 sm:p-6">
      <svg viewBox="0 0 520 190" width="100%" role="img" aria-label={l(STEPS[s].t)} style={{ display: 'block' }}>
        <line x1="0" x2="520" y1="150" y2="150" stroke="#1d2226" strokeWidth="2" />
        <g opacity={s >= 1 ? 1 : 0.35} style={{ transition: 'opacity .6s' }}>
          <path d="M255 20v100M225 20h60" stroke="#1d2226" strokeWidth="3" fill="none" />
          <rect x="230" y="12" width="52" height="26" rx="6" fill="#1d2226" /><circle cx="256" cy="25" r="7" fill="#e8a33d" />
          {s === 1 && <motion.path d="M256 38 220 140M256 38 292 140" stroke="#e8a33d" strokeWidth="2" strokeDasharray="4 5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
        </g>
        <motion.g animate={{ x: carX }} transition={{ duration: reduced ? 0 : 1.2, ease: SETTLE }}>
          <rect x="0" y="108" width="82" height="30" rx="9" fill="#eef1ee" stroke="#1d2226" strokeWidth="2.4" /><path d="M14 108l12-18h34l12 18" fill="#eef1ee" stroke="#1d2226" strokeWidth="2.4" />
          <circle cx="20" cy="140" r="9" fill="#1d2226" /><circle cx="62" cy="140" r="9" fill="#1d2226" />
          <rect x="30" y="118" width="22" height="9" rx="2" fill="none" stroke="#1d2226" strokeWidth="1.5" />
          {!ok && s < 3 && <circle cx="-4" cy="126" r="5" fill="#1d2226" opacity=".4" />}
        </motion.g>
        {s >= 2 && (
          <motion.g initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <rect x={ok ? 372 : 352} y="30" width={ok ? 130 : 150} height="38" rx="10" fill={ok ? '#eef1ee' : '#1d2226'} stroke="#1d2226" strokeWidth="2" />
            <text x={ok ? 437 : 427} y="54" textAnchor="middle" fontSize="14" fontFamily="var(--font-mono)" fill={ok ? '#1d2226' : '#eef1ee'}>{s === 2 ? (ok ? 'meets standard' : 'check…') : ok ? 'FREE' : 'PAY £12.50'}</text>
          </motion.g>
        )}
      </svg>
      <ol className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-4">
        {STEPS.map((st, i) => (
          <li key={i}><button className="opt !p-3" aria-pressed={s === i} onClick={() => { setAuto(false); setS(i) }}>
            <span className="mono block">0{i + 1}</span><span className="mt-1 flex items-center gap-2 text-[0.92rem] font-semibold"><Icon name={st.icon} size={18} />{l(st.t)}</span></button></li>
        ))}
      </ol>
      <AnimatePresence mode="wait"><motion.p key={s} className="mt-4 max-w-[60ch] text-[1.05rem]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>{l(STEPS[s].d)}</motion.p></AnimatePresence>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-ghost btn-sm" aria-pressed={auto} onClick={() => setAuto(!auto)}><Icon name={auto ? 'pause' : 'play'} size={16} />{auto ? l({ en: 'Pause', ur: 'روکیں' }) : l({ en: 'Play', ur: 'چلائیں' })}</button>
        <button className="btn btn-ghost btn-sm" aria-pressed={ok} onClick={() => setOk(!ok)}><Icon name={ok ? 'check' : 'cross'} size={16} />{ok ? l({ en: 'This car meets the standard', ur: 'یہ گاڑی معیار پر پوری ہے' }) : l({ en: 'This car does not meet it', ur: 'یہ گاڑی معیار پر پوری نہیں' })}</button>
        <span className="chip sample">{l({ en: 'Illustration, not data', ur: 'مثالی تصویر، ڈیٹا نہیں' })}</span>
        <SourceChip id="tfl-signs" />
      </div>
    </div>
  )
}

/* ------------------------- London timeline ------------------------- */
const LONDON: { when: Bi; t: Bi; src: string }[] = [
  { when: { en: '25 Oct 2021', ur: '25 اکتوبر 2021' }, t: { en: 'The zone grew to a much larger inner area of London.', ur: 'علاقہ بڑھ کر لندن کے ایک بہت بڑے اندرونی حصے تک پہنچ گیا۔' }, src: 'tfl-factsheet' },
  { when: { en: '29 Aug 2023', ur: '29 اگست 2023' }, t: { en: 'The zone grew again to cover every London borough.', ur: 'علاقہ ایک بار پھر بڑھ کر لندن کے تمام بوروز تک پھیل گیا۔' }, src: 'bexley-ulez' },
  { when: { en: 'Today', ur: 'آج' }, t: { en: 'A £12.50 daily charge for vehicles that do not meet the standard, all day, every day except 25 December.', ur: 'معیار پر پوری نہ اترنے والی گاڑیوں پر £12.50 روزانہ چارج، سارا دن، 25 دسمبر کے سوا ہر روز۔' }, src: 'bexley-ulez' },
  { when: { en: 'If you miss it', ur: 'ادا نہ کریں تو' }, t: { en: 'An unpaid charge becomes a penalty of £180, cut to £90 if paid within 14 days.', ur: 'ادا نہ کیا گیا چارج £180 کا جرمانہ بن جاتا ہے، جو 14 دن میں ادا کرنے پر £90 رہ جاتا ہے۔' }, src: 'which-ulez' },
  { when: { en: 'Help', ur: 'مدد' }, t: { en: 'A scrappage grant of £2,000 was offered to help some people replace an older vehicle.', ur: 'کچھ لوگوں کو پرانی گاڑی بدلنے میں مدد کے لیے £2,000 کی اسکریپیج گرانٹ دی گئی۔' }, src: 'gbnews-scrappage' },
]

/* ------------------------- price calculator ------------------------- */
const VEH = [
  { id: 'p', n: { en: 'Euro 3 petrol car', ur: 'یورو 3 پیٹرول کار' }, price: 975 },
  { id: 'd', n: { en: 'Euro 5 diesel car', ur: 'یورو 5 ڈیزل کار' }, price: 4500 },
  { id: 'm', n: { en: 'Euro 2 motorcycle', ur: 'یورو 2 موٹر سائیکل' }, price: 1400 },
]
const CHARGE = 12.5

function Calc() {
  const { l } = useLang()
  const [v, setV] = useState(0)
  const veh = VEH[v]
  const pct = (CHARGE / veh.price) * 100
  const days = Math.round(veh.price / CHARGE)
  return (
    <div className="panel p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center gap-2"><Draft /><span className="chip sample">{l({ en: 'From the essay, not current quotes', ur: 'مضمون سے، موجودہ قیمتیں نہیں' })}</span></div>
      <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label={l({ en: 'Choose a vehicle', ur: 'گاڑی منتخب کریں' })}>
        {VEH.map((x, i) => <button key={x.id} role="radio" aria-checked={v === i} className="opt" onClick={() => setV(i)}><span className="mono block opacity-80">{l({ en: 'Market price', ur: 'مارکیٹ قیمت' })}</span><span className="num text-[1.8rem]">£{x.price.toLocaleString('en-GB')}</span><span className="block text-[0.95rem]">{l(x.n)}</span></button>)}
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2" aria-live="polite">
        <div><p className="mono">{l({ en: 'One day’s charge is', ur: 'ایک دن کا چارج' })}</p>
          <p className="num text-[clamp(2.6rem,7vw,4rem)]">{pct.toFixed(2)}%</p><p className="text-[0.98rem]">{l({ en: `of what the ${VEH[v].n.en.toLowerCase()} is worth`, ur: `اس ${VEH[v].n.ur} کی قیمت کا` })}</p>
          <div className="meter mt-3"><motion.i animate={{ scaleX: Math.min(1, pct / 1.5) }} transition={{ duration: 0.8, ease: SETTLE }} /></div></div>
        <div><p className="mono">{l({ en: 'Days of charges that equal its price', ur: 'کتنے دن کے چارج اس کی قیمت کے برابر' })}</p>
          <p className="num text-[clamp(2.6rem,7vw,4rem)]">{days}</p><p className="text-[0.98rem]">{l({ en: 'days at £12.50 a day', ur: '£12.50 روزانہ کے حساب سے' })}</p><div className="mt-2"><SourceChip id="bexley-ulez" /></div></div>
      </div>
      <p className="mt-5 max-w-[62ch] text-[0.98rem]">{l({ en: 'This is the idea of a price signal. The charge is small next to the vehicle, so it works only if it is paid again and again. For a cheap old vehicle, though, it can add up to the vehicle’s whole price in a few months.', ur: 'یہ قیمت کے اشارے کا خیال ہے۔ چارج گاڑی کے مقابلے میں چھوٹا ہے، اس لیے یہ تب کام کرتا ہے جب بار بار ادا کیا جائے۔ سستی پرانی گاڑی کے لیے البتہ چند مہینوں میں یہ پوری قیمت کے برابر ہو سکتا ہے۔' })}</p>
    </div>
  )
}

/* ------------------------- design a Lahore ULEZ ------------------------- */
type Q = { q: Bi; opts: { id: string; t: Bi; note?: Bi }[]; src?: string }
const DESIGN: Q[] = [
  { q: { en: '1. Which vehicles should pay?', ur: '1۔ کن گاڑیوں پر چارج لگے؟' }, opts: [{ id: 'a', t: { en: 'Only the oldest and dirtiest', ur: 'صرف سب سے پرانی اور گندی' } }, { id: 'b', t: { en: 'All vehicles that fail a standard', ur: 'وہ سب جو معیار پر پوری نہ اتریں' } }] },
  { q: { en: '2. How do we check?', ur: '2۔ جانچ کیسے ہو؟' }, src: 'dawn-checkpoints', opts: [{ id: 'a', t: { en: 'Cameras that read plates', ur: 'نمبر پلیٹ پڑھنے والے کیمرے' } }, { id: 'b', t: { en: 'Police checkpoints at entry points', ur: 'داخلی مقامات پر پولیس ناکے' } }] },
  { q: { en: '3. Who is protected?', ur: '3۔ کس کو تحفظ ملے؟' }, src: 'gbnews-scrappage', opts: [{ id: 'a', t: { en: 'Everyone pays the same', ur: 'سب برابر ادا کریں' } }, { id: 'b', t: { en: 'Help for people who cannot afford to change vehicle', ur: 'گاڑی بدلنے کی سکت نہ رکھنے والوں کی مدد' } }] },
  { q: { en: '4. Where does the money go?', ur: '4۔ رقم کہاں جائے؟' }, opts: [{ id: 'a', t: { en: 'Public transport', ur: 'پبلک ٹرانسپورٹ' } }, { id: 'b', t: { en: 'Help to replace old vehicles', ur: 'پرانی گاڑیاں بدلنے میں مدد' } }] },
]
function Design() {
  const { l } = useLang()
  const reduced = useReduced()
  const [pick, setPick] = useState<(string | null)[]>([null, null, null, null])
  const n = pick.filter(Boolean).length
  const done = n === DESIGN.length
  const summary = DESIGN.map((q, i) => { const o = q.opts.find((x) => x.id === pick[i]); return o ? `${l(q.q)} ${l(o.t)}` : '' }).join('\n')
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-4">
        <p className="mono">{n} / {DESIGN.length} {l({ en: 'chosen', ur: 'منتخب' })}</p>
        <div className="meter min-w-[10rem] flex-1" role="progressbar" aria-valuemin={0} aria-valuemax={DESIGN.length} aria-valuenow={n}><motion.i animate={{ scaleX: n / DESIGN.length }} transition={{ duration: 0.7, ease: SETTLE }} /></div>
        {n > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setPick([null, null, null, null])}><Icon name="reset" size={16} />{l({ en: 'Start again', ur: 'دوبارہ شروع' })}</button>}
      </div>
      {DESIGN.map((q, i) => (
        <Reveal key={i}>
          <div className="qcard panel" data-done={pick[i] != null}>
            <span className="qnum" aria-hidden="true">{i + 1}</span>
            <div className="min-w-0">
              <h3 className="display text-[clamp(1.25rem,2.4vw,1.6rem)]" id={`dq${i}`}>{l(q.q).replace(/^\d+[.۔]\s*/, '')}</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-labelledby={`dq${i}`}>
                {q.opts.map((o) => {
                  const on = pick[i] === o.id
                  return (
                    <button key={o.id} role="radio" aria-checked={on} className="opt choice" onClick={() => setPick(pick.map((p, k) => (k === i ? o.id : p)))}>
                      <span className="radio" aria-hidden="true">{on && <motion.span layoutId={reduced ? undefined : `dot${i}`} className="radio-dot" />}</span>
                      <span>{l(o.t)}</span>
                    </button>
                  )
                })}
              </div>
              {q.src && <div className="mt-4 flex flex-wrap items-center gap-2"><span className="mono">{l({ en: 'Real example', ur: 'اصل مثال' })}</span><SourceChip id={q.src} /></div>}
            </div>
          </div>
        </Reveal>
      ))}
      <AnimatePresence>
        {done && (
          <motion.div className="ticket" initial={{ opacity: 0, y: 24, rotate: reduced ? 0 : -1.2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: SETTLE }}>
            <div className="ticket-head"><span className="mono">{l({ en: 'Your Lahore plan', ur: 'آپ کا لاہور منصوبہ' })}</span><span className="mono">LHR · ULEZ · {new Date().getFullYear()}</span></div>
            <ol className="m-0 grid list-none gap-3 p-0">
              {DESIGN.map((q, i) => (
                <motion.li key={i} className="flex gap-3" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.12, duration: 0.6, ease: SETTLE }}>
                  <span className="qnum !h-8 !w-8 !text-[1rem]">{i + 1}</span>
                  <span><span className="mono block opacity-75">{l(q.q).replace(/^\d+[.۔]\s*/, '')}</span>{l(q.opts.find((x) => x.id === pick[i])!.t)}</span>
                </motion.li>
              ))}
            </ol>
            <p className="mt-5 max-w-[60ch] text-[0.98rem]">{l({ en: 'There is no single right answer. A plan can be strong on cleaner air and weak on fairness, or the other way round. Take it to your class and defend one choice.', ur: 'کوئی ایک درست جواب نہیں۔ منصوبہ صاف ہوا میں مضبوط مگر انصاف میں کمزور ہو سکتا ہے، یا اس کے الٹ۔ اسے کلاس میں لے جائیں اور کسی ایک انتخاب کا دفاع کریں۔' })}</p>
            <div className="mt-4"><CopyButton text={summary} label={{ en: 'Copy my plan', ur: 'میرا منصوبہ نقل کریں' }} /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------- quiz ------------------------- */
const QUIZ: { q: Bi; o: Bi[]; a: number; why: Bi; src: string }[] = [
  { q: { en: 'What does an older vehicle charge try to change?', ur: 'پرانی گاڑی پر چارج کس چیز کو بدلنے کی کوشش کرتا ہے؟' }, o: [{ en: 'The price of fuel', ur: 'ایندھن کی قیمت' }, { en: 'Which vehicles people choose to drive', ur: 'لوگ کون سی گاڑی چلاتے ہیں' }, { en: 'The weather', ur: 'موسم' }], a: 1, why: { en: 'It puts a price on polluting so people choose cleaner vehicles.', ur: 'یہ آلودگی پر قیمت لگاتا ہے تاکہ لوگ صاف گاڑیاں چنیں۔' }, src: 'imf-externalities' },
  { q: { en: 'In London, how is the charge checked?', ur: 'لندن میں چارج کی جانچ کیسے ہوتی ہے؟' }, o: [{ en: 'Cameras read number plates', ur: 'کیمرے نمبر پلیٹ پڑھتے ہیں' }, { en: 'A guard at every road', ur: 'ہر سڑک پر ایک گارڈ' }, { en: 'Drivers report themselves', ur: 'ڈرائیور خود بتاتے ہیں' }], a: 0, why: { en: 'Cameras read plates and a computer checks the standard.', ur: 'کیمرے پلیٹ پڑھتے ہیں اور کمپیوٹر معیار جانچتا ہے۔' }, src: 'tfl-signs' },
  { q: { en: 'A fixed charge is the same for rich and poor. Why can that be unfair?', ur: 'مقررہ چارج امیر اور غریب کے لیے ایک جیسا ہے۔ یہ غیر منصفانہ کیوں ہو سکتا ہے؟' }, o: [{ en: 'It takes a bigger share of a poorer person’s money', ur: 'یہ غریب کی رقم کا بڑا حصہ لے جاتا ہے' }, { en: 'It is always cheap', ur: 'یہ ہمیشہ سستا ہوتا ہے' }, { en: 'It is only paid on Sundays', ur: 'یہ صرف اتوار کو لگتا ہے' }], a: 0, why: { en: 'This is called regressive. The same amount hurts a poorer household more.', ur: 'اسے رجعتی کہتے ہیں۔ ایک ہی رقم غریب گھرانے کو زیادہ نقصان پہنچاتی ہے۔' }, src: 'taxfoundation-regressive' },
  { q: { en: 'What is an externality?', ur: 'بیرونی اثر (externality) کیا ہے؟' }, o: [{ en: 'A cost or benefit that falls on people who did not choose it', ur: 'ایسا خرچ یا فائدہ جو ان لوگوں پر پڑے جنہوں نے اسے چنا ہی نہیں' }, { en: 'A tax on imports', ur: 'درآمدات پر ٹیکس' }, { en: 'A type of camera', ur: 'کیمرے کی ایک قسم' }], a: 0, why: { en: 'Smog from a car harms neighbours who never chose to drive it.', ur: 'کار کا دھواں ان پڑوسیوں کو نقصان دیتا ہے جنہوں نے اسے چلایا ہی نہیں۔' }, src: 'imf-externalities' },
]
function Quiz() {
  const { l } = useLang()
  const [ans, setAns] = useState<(number | null)[]>(QUIZ.map(() => null))
  const score = ans.filter((a, i) => a === QUIZ[i].a).length
  return (
    <div className="grid gap-5">
      {QUIZ.map((q, i) => (
        <div key={i} className="qcard panel" data-done={ans[i] != null}><span className="qnum" aria-hidden="true">{i + 1}</span><div className="min-w-0"><h3 className="display text-[1.25rem]" id={`qq${i}`}>{l(q.q)}</h3>
          <div className="mt-3 grid gap-2" role="radiogroup" aria-labelledby={`qq${i}`}>
            {q.o.map((o, k) => <button key={k} role="radio" aria-checked={ans[i] === k} disabled={ans[i] != null} className="opt !flex items-center gap-3" onClick={() => setAns(ans.map((x, j) => (j === i ? k : x)))}>
              {ans[i] != null && (k === q.a ? <Icon name="check" size={18} /> : ans[i] === k ? <Icon name="cross" size={18} /> : null)}<span>{l(o)}</span></button>)}
          </div>
          {ans[i] != null && <p className="mt-3 text-[0.98rem]" aria-live="polite"><strong>{ans[i] === q.a ? l({ en: 'Right. ', ur: 'درست۔ ' }) : l({ en: 'Not quite. ', ur: 'پوری طرح نہیں۔ ' })}</strong>{l(q.why)} <SourceChip id={q.src} /></p>}
        </div></div>
      ))}
      {ans.every((a) => a != null) && <p className="display text-[1.6rem]">{l({ en: `You got ${score} of ${QUIZ.length}.`, ur: `آپ نے ${QUIZ.length} میں سے ${score} درست کیے۔` })}</p>}
    </div>
  )
}

export default function Ulez() {
  useClarityRange(0.45, 1)
  const { l } = useLang()
  return (
    <>
      <PageHead eyebrow={{ en: 'No. 03 · The idea', ur: 'نمبر 03 · خیال' }} title={{ en: 'What would a ULEZ do here?', ur: 'یہاں ULEZ کیا کرے گا؟' }} desc={{ en: 'London charges older, more polluting vehicles to drive in. This page explains how, in plain words, and lets you design a version for Lahore.', ur: 'لندن پرانی اور زیادہ آلودگی پھیلانے والی گاڑیوں سے شہر میں چلنے کا چارج لیتا ہے۔ یہ صفحہ سادہ الفاظ میں بتاتا ہے کہ کیسے، اور آپ کو لاہور کے لیے اپنا ورژن بنانے دیتا ہے۔' }} />
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead n={l({ en: '01 · How it works', ur: '01 · یہ کیسے کام کرتا ہے' })} title={{ en: 'Drive in, get read, pay or pass.', ur: 'اندر آئیں، پلیٹ پڑھی جائے، ادا کریں یا گزر جائیں۔' }} body={{ en: 'ULEZ stands for Ultra Low Emission Zone. It is an area where vehicles must meet an emissions standard or pay a daily charge.', ur: 'ULEZ کا مطلب ہے الٹرا لو ایمیشن زون۔ یہ ایسا علاقہ ہے جہاں گاڑیوں کو اخراج کا معیار پورا کرنا ہوتا ہے یا روزانہ چارج دینا پڑتا ہے۔' }} /></Reveal>
        <Reveal><Scene /></Reveal>
      </section>
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead n={l({ en: '02 · Why charge at all', ur: '02 · چارج کیوں لگایا جائے' })} title={{ en: 'Because smog is a cost nobody pays.', ur: 'کیونکہ سموگ ایسا خرچ ہے جو کوئی ادا نہیں کرتا۔' }} /></Reveal>
        <Reveal><div className="panel p-6"><p className="max-w-[64ch] text-[1.08rem]">{l({ en: 'When a driver burns fuel, the driver gets the trip but the neighbours breathe the smoke. Economists call this an externality (a cost that lands on other people). A daily charge is a price signal that makes the driver count that cost too.', ur: 'جب ڈرائیور ایندھن جلاتا ہے تو سفر ڈرائیور کا ہوتا ہے مگر دھواں پڑوسی سانس میں لیتے ہیں۔ ماہرینِ معاشیات اسے بیرونی اثر کہتے ہیں (ایسا خرچ جو دوسروں پر پڑے)۔ روزانہ چارج قیمت کا اشارہ ہے جو ڈرائیور سے اس خرچ کا حساب بھی لگواتا ہے۔' })}</p>
          <p className="mt-4 flex flex-wrap gap-3">{[{ w: { en: 'externality', ur: 'بیرونی اثر' }, d: { en: 'A cost or benefit that lands on people who did not choose it.', ur: 'ایسا خرچ یا فائدہ جو ان لوگوں پر پڑے جنہوں نے اسے چنا نہیں۔' } }, { w: { en: 'price signal', ur: 'قیمت کا اشارہ' }, d: { en: 'A price that nudges people toward a different choice.', ur: 'ایسی قیمت جو لوگوں کو مختلف انتخاب کی طرف دھکیلے۔' } }, { w: { en: 'regressive', ur: 'رجعتی' }, d: { en: 'Takes a bigger share from people with less money.', ur: 'کم پیسوں والوں سے بڑا حصہ لیتا ہے۔' } }, { w: { en: 'enforcement', ur: 'نفاذ' }, d: { en: 'How a rule is checked and backed up with penalties.', ur: 'قاعدے کی جانچ اور جرمانوں سے اس پر عمل کرانے کا طریقہ۔' } }, { w: { en: 'compliant', ur: 'معیار پر پورا' }, d: { en: 'Meets the standard, so no charge.', ur: 'معیار پر پورا، اس لیے کوئی چارج نہیں۔' } }].map((x, i) => <Term key={i} word={x.w} def={x.d} />)}</p><div className="mt-4 flex flex-wrap gap-2"><SourceChip id="imf-externalities" /><SourceChip id="taxfoundation-regressive" /><SourceChip id="tfl-signs" /></div></div></Reveal>
      </section>
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead n={l({ en: '03 · London so far', ur: '03 · اب تک لندن' })} title={{ en: 'The real rules, with sources.', ur: 'اصل قواعد، ماخذ کے ساتھ۔' }} /></Reveal>
        <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">{LONDON.map((r, i) => <Reveal key={i} delay={(i % 2) * 0.08}><li className="panel h-full p-5"><p className="mono">{l(r.when)}</p><p className="mt-2 text-[1.04rem]">{l(r.t)}</p><div className="mt-3"><SourceChip id={r.src} /></div></li></Reveal>)}</ol>
      </section>
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead n={l({ en: '04 · The price signal', ur: '04 · قیمت کا اشارہ' })} title={{ en: 'How big is the charge, really?', ur: 'چارج واقعی کتنا بڑا ہے؟' }} /></Reveal>
        <Reveal><Calc /></Reveal>
      </section>
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]" id="design">
        <Reveal><SectionHead n={l({ en: '05 · Your turn', ur: '05 · اب آپ کی باری' })} title={{ en: 'Design a Lahore ULEZ.', ur: 'لاہور کا ULEZ ڈیزائن کریں۔' }} body={{ en: 'Four choices. Two of them link to something real that has already happened.', ur: 'چار انتخابات۔ ان میں سے دو کسی ایسی اصل بات سے جڑے ہیں جو ہو چکی ہے۔' }} /></Reveal>
        <Design />
      </section>
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead n={l({ en: '06 · From the essay', ur: '06 · مضمون سے' })} title={{ en: 'What the author found.', ur: 'مصنف نے کیا پایا۔' }} /></Reveal>
        <Reveal><div className="panel p-6"><Draft /><p className="mt-4 max-w-[62ch] text-[1.04rem]">{l({ en: 'The three to five findings from the Economics Extended Essay will go here in the author’s own words. Until then, this block is a placeholder.', ur: 'اقتصادیات کے توسیعی مضمون کے تین سے پانچ نتائج مصنف کے اپنے الفاظ میں یہاں آئیں گے۔ تب تک یہ حصہ محض جگہ روکنے کے لیے ہے۔' })}</p></div></Reveal>
      </section>
      <section className="wrap py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead n={l({ en: '07 · Check yourself', ur: '07 · خود کو جانچیں' })} title={{ en: 'Four quick questions.', ur: 'چار مختصر سوالات۔' }} /></Reveal>
        <Quiz />
      </section>
    </>
  )
}
