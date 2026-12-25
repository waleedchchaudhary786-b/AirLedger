import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { SETTLE, Hoist, useReduced } from '../motion'
import { Icon, SourceChip } from './Bits'

/** Things people say. ok: true, false or "half". Every answer points at a source or at our own data. */
const M: { q: Bi; ok: 'yes' | 'no' | 'half'; a: Bi; src: string[] }[] = [
  { q: { en: 'Smog is a Lahore problem.', ur: 'سموگ لاہور کا مسئلہ ہے۔' }, ok: 'no', a: { en: 'In November 2026, Pakpattan, Muzaffargarh, Multan and several others averaged worse air than Lahore.', ur: 'نومبر 2026 میں پاکپتن، مظفرگڑھ، ملتان اور کئی دوسرے اضلاع کی اوسط ہوا لاہور سے بھی خراب رہی۔' }, src: ['paqi-data'] },
  { q: { en: 'If the sky looks clear, the air is clean.', ur: 'آسمان صاف دکھے تو ہوا صاف ہے۔' }, ok: 'no', a: { en: 'Lahore had no day within the WHO guideline in 2026, up to 3 December. That includes the whole summer and monsoon, when skies often look fine.', ur: '2026 میں 3 دسمبر تک لاہور کا ایک دن بھی عالمی ادارۂ صحت کی حد میں نہیں رہا۔ اس میں پوری گرمیاں اور مون سون شامل ہیں، جب آسمان اکثر ٹھیک لگتا ہے۔' }, src: ['paqi-data', 'who-2021'] },
  { q: { en: 'Smog is just winter fog.', ur: 'سموگ بس سردیوں کی دھند ہے۔' }, ok: 'no', a: { en: 'Fog is water. Smog is fog mixed with pollution: nitrogen and sulphur oxides, smoke and fine particles.', ur: 'دھند پانی ہے۔ سموگ دھند میں ملی آلودگی ہے: نائٹروجن اور سلفر کے آکسائیڈ، دھواں اور باریک ذرات۔' }, src: ['fao-rsmog'] },
  { q: { en: 'Burning crop stubble causes most of it.', ur: 'زیادہ تر سموگ فصل کی باقیات جلانے سے ہے۔' }, ok: 'no', a: { en: 'Not over a year. FAO put farming at 20% of Punjab’s emissions and the Urban Unit put crop burning at 3.9% in Lahore. Fires do add to the load in the burning season.', ur: 'پورے سال میں نہیں۔ FAO کے مطابق پنجاب کے اخراج میں زراعت کا حصہ 20% ہے، اور اربن یونٹ کے مطابق لاہور میں فصل جلانے کا 3.9%۔ جلانے کے موسم میں آگ بوجھ ضرور بڑھاتی ہے۔' }, src: ['fao-rsmog', 'news-urban-unit', 'dawn-paqi-fixes'] },
  { q: { en: 'Rain ends the smog season.', ur: 'بارش سموگ کا موسم ختم کر دیتی ہے۔' }, ok: 'half', a: { en: 'It gives a break. In December 2025 wind and light rain eased the smog, but an expert told The Express Tribune the season’s air was not much better overall.', ur: 'یہ وقفہ دیتی ہے۔ دسمبر 2025 میں ہوا اور ہلکی بارش سے سموگ گھٹی، مگر ایک ماہر نے ایکسپریس ٹریبیون کو بتایا کہ مجموعی طور پر ہوا کچھ خاص بہتر نہ تھی۔' }, src: ['tribune-relief'] },
  { q: { en: 'A surgical mask is enough.', ur: 'سرجیکل ماسک کافی ہے۔' }, ok: 'no', a: { en: 'Smoke slips around its loose sides. A well-fitted N95 works far better.', ur: 'دھواں اس کے ڈھیلے کناروں سے گزر جاتا ہے۔ اچھی طرح فٹ N95 کہیں بہتر ہے۔' }, src: ['uc-masks', 'epa-lungs'] },
  { q: { en: 'Staying indoors keeps you safe.', ur: 'گھر کے اندر رہنا محفوظ رکھتا ہے۔' }, ok: 'half', a: { en: 'It helps, but fine particles come in through open windows, doors and small gaps. Close up, and clean the air in one room if you can.', ur: 'فائدہ ہے، مگر باریک ذرات کھلی کھڑکیوں، دروازوں اور چھوٹے سوراخوں سے اندر آتے ہیں۔ سب بند کریں، اور ہو سکے تو ایک کمرے کی ہوا صاف کریں۔' }, src: ['epa-iaq'] },
  { q: { en: 'Children cope better because they are young.', ur: 'بچے چھوٹے ہیں اس لیے بہتر برداشت کرتے ہیں۔' }, ok: 'no', a: { en: 'For their size, young children breathe more air than adults. WHO links dirty air in childhood to weaker lung growth, infections and worse asthma.', ur: 'اپنے وزن کے لحاظ سے چھوٹے بچے بڑوں سے زیادہ ہوا اندر لیتے ہیں۔ عالمی ادارۂ صحت بچپن کی آلودہ ہوا کو پھیپھڑوں کی کمزور نشوونما، انفیکشن اور بگڑتے دمے سے جوڑتا ہے۔' }, src: ['epa-inhale', 'who-news-2021'] },
]
const V: Record<string, Bi> = { yes: { en: 'True.', ur: 'درست۔' }, no: { en: 'Not true.', ur: 'غلط۔' }, half: { en: 'Only partly.', ur: 'صرف کچھ حد تک۔' } }

/** A right answer cuts the other kite's string. "Bo kata!" is what the rooftops shout when that happens. A wrong one costs you yours. */
function BoKata({ won }: { won: boolean }) {
  const { l, lang } = useLang()
  const ur = lang === 'ur'
  const kite = (c: string, cap: string) => <><path d="M0 -38 38 0 0 38 -38 0Z" fill={c} /><path d="M0 -38 16 -22 0 -6 -16 -22Z" fill={cap} /><path d="M0 -38V38M-38 0Q0 -28 38 0" fill="none" stroke="#17352f" strokeWidth="2" /><path d="M0 36 13 55H-13Z" fill={c} /></>
  const T = won ? 3.4 : 2.3, hit = won ? 0.29 : 0.42
  return (
    <div className="bokata" aria-hidden="true" dir="ltr">
      <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice">
        <motion.path d="M150 460Q210 330 300 190" fill="none" stroke="#fff6e4" strokeWidth="1.6" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0.8, 0] }} transition={{ duration: T, times: [0, 0.2, won ? 0.85 : hit, won ? 1 : hit + 0.04] }} />
        <motion.path d="M470 460Q400 330 318 176" fill="none" stroke="#fff6e4" strokeWidth="1.6" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.8, 0.8, 0] }} transition={{ duration: T, times: [0, 0.2, won ? hit : 0.85, won ? hit + 0.04 : 1] }} />
        {[won, !won].map((stays, i) => (
          <motion.g key={i} initial={{ x: i ? 660 : -60, y: 330, rotate: i ? -30 : 30 }}
            animate={stays ? { x: i ? [660, 330, 380, 700] : [-60, 285, 170, -420], y: [330, 170, 104, 60], rotate: i ? [-30, -8, 12, -20] : [30, 8, -6, -12] } : { x: i ? [660, 325, 440, 520] : [-60, 290, 170, 90], y: [330, 170, 300, 520], rotate: i ? [-30, 0, 150, 330] : [30, 0, -150, -330] }}
            transition={{ duration: T, times: [0, hit, 0.72, 1], ease: ['easeOut', stays ? 'easeInOut' : 'easeIn', 'easeIn'] }}>{!i && won && <motion.g initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} transition={{ delay: T * hit + 0.12, duration: 0.5 }} style={{ transformBox: 'fill-box', transformOrigin: '0% 50%' }}><path d="M20 6 66 14" stroke="#fff6e4" strokeWidth="1.6" /><g className="bk-flag"><path d="M66 -20C100 -34 128 -6 164 -18S228 -34 262 -18L246 6 262 32C228 16 200 44 164 32S100 16 66 32Z" fill="#fff6e4" /><text x="156" y={ur ? 7 : 17} textAnchor="middle" fill="#b8323a" fontSize={ur ? 25 : 31} fontFamily={ur ? 'var(--font-ur-display)' : 'var(--font-display)'} direction={ur ? 'rtl' : 'ltr'}>{l({ en: 'Bo kata!', ur: 'بو کاٹا!' })}</text></g></motion.g>}{i ? kite('#e9a06b', '#7c2f55') : kite('#b8323a', '#fff6e4')}</motion.g>
        ))}
        {Array.from({ length: 9 }, (_, i) => <motion.path key={i} d="M0 -16V-30" stroke="#f3c4a0" strokeWidth="4" strokeLinecap="round" transform={`translate(308 172) rotate(${i * 40})`} initial={{ opacity: 0, pathLength: 0 }} animate={{ opacity: [0, 1, 0], pathLength: [0, 1, 1] }} transition={{ delay: T * hit - 0.05, duration: 0.45 }} />)}
      </svg>
    </div>
  )
}

export function Myths() {
  const { l } = useLang()
  const reduced = useReduced()
  const { calm } = useClarity()
  const [n, setN] = useState(0)
  const [ans, setAns] = useState<string[]>([])
  const m = M[Math.min(n, M.length - 1)], got = ans[n], done = n >= M.length
  const score = ans.filter((a, i) => a === M[i].ok).length
  return (
    <div className="myth">
      {got && !done && !reduced && !calm && <BoKata key={n} won={got === m.ok} />}
      <div className="myth-p" role="img" aria-label={`${Math.min(n + 1, M.length)} / ${M.length}`}>{M.map((q, i) => <i key={i} data-s={ans[i] ? (ans[i] === q.ok ? 'hit' : 'miss') : i === n ? 'now' : ''} />)}</div>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="end" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="display text-[clamp(2rem,6vw,4rem)]">{l({ en: `You got ${score} of ${M.length}.`, ur: `آپ نے ${M.length} میں سے ${score} درست بتائے۔` })}</p>
            <button className="btn btn-sun mt-7" onClick={() => { setN(0); setAns([]) }}><Icon name="reset" size={18} /><span>{l({ en: 'Start again', ur: 'دوبارہ شروع کریں' })}</span></button>
          </motion.div>
        ) : (
          <motion.div key={n} initial={reduced ? { opacity: 0 } : { opacity: 0, rotateX: -70 }} animate={{ opacity: 1, rotateX: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, rotateX: 60, transition: { duration: 0.2 } }} transition={{ duration: 0.55, ease: SETTLE }} style={{ transformPerspective: 1100, transformOrigin: 'top' }}>
            <p className="display text-[clamp(1.9rem,5.4vw,3.6rem)]">{l(m.q)}</p>
            {!got ? (
              <div className="mt-8 flex flex-wrap gap-2">{(['yes', 'half', 'no'] as const).map((k) => <button key={k} className="btn btn-glaze" onClick={() => setAns([...ans, k])}>{l({ yes: { en: 'True', ur: 'درست' }, half: { en: 'Partly', ur: 'کچھ حد تک' }, no: { en: 'Not true', ur: 'غلط' } }[k])}</button>)}</div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="myth-a" aria-live="polite">
                <p className="flex items-center gap-3 text-[1.35rem] font-bold"><Icon name={got === m.ok ? 'check' : 'cross'} size={24} />{l(V[m.ok])}</p>
                <p className="mt-2 max-w-[58ch] text-[1.12rem]">{l(m.a)}</p>
                <div className="mt-4 flex flex-wrap gap-2">{m.src.map((s) => <SourceChip key={s} id={s} />)}</div>
                <button className="btn btn-sun mt-6" onClick={() => setN(n + 1)}>{n === M.length - 1 ? l({ en: 'See your score', ur: 'اپنا اسکور دیکھیں' }) : l({ en: 'Next one', ur: 'اگلا' })}</button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ------------------------------ word list ------------------------------ */
const W: { en: string; ur: string; d: Bi; src?: string }[] = [
  { en: 'PM2.5', ur: 'پی ایم 2.5', d: { en: 'Particles 2.5 micrometres wide or smaller, about thirty times thinner than a hair. Small enough to reach deep into the lungs.', ur: '2.5 مائیکرومیٹر یا اس سے چھوٹے ذرات، بال سے تقریباً تیس گنا باریک۔ اتنے چھوٹے کہ پھیپھڑوں کی گہرائی تک پہنچ جائیں۔' }, src: 'fastco-pm' },
  { en: 'µg/m³', ur: 'مائیکروگرام فی مکعب میٹر', d: { en: 'Millionths of a gram of dust in a box of air one metre on each side. Every number on the kites is in this unit.', ur: 'ایک میٹر چوڑے، لمبے اور اونچے ہوا کے ڈبے میں گرد کے گرام کے دس لاکھویں حصے۔ پتنگوں پر ہر عدد اسی اکائی میں ہے۔' } },
  { en: 'AQI', ur: 'اے کیو آئی', d: { en: 'Air Quality Index. It turns several pollutants into one score. An AQI of 300 is not 300 µg/m³, so never mix the two.', ur: 'ایئر کوالٹی انڈیکس۔ یہ کئی آلودگیوں کو ایک اسکور میں بدلتا ہے۔ 300 کا AQI 300 مائیکروگرام نہیں، اس لیے دونوں کو نہ ملائیں۔' }, src: 'epa-aqi-2024' },
  { en: 'Open-sky day', ur: 'کھلے آسمان کا دن', d: { en: 'Our own word. A day when PM2.5 stayed at 15 µg/m³ or less.', ur: 'ہمارا اپنا لفظ۔ وہ دن جب PM2.5 پندرہ مائیکروگرام یا کم رہا۔' }, src: 'who-2021' },
  { en: 'Smog', ur: 'سموگ', d: { en: 'Smoke and other pollution mixed with fog.', ur: 'دھند میں ملا دھواں اور دوسری آلودگی۔' }, src: 'fao-rsmog' },
  { en: 'Temperature inversion', ur: 'درجۂ حرارت کا الٹاؤ', d: { en: 'Warm air sitting on top of cold air like a lid, which keeps pollution near the ground.', ur: 'ٹھنڈی ہوا کے اوپر ڈھکن کی طرح بیٹھی گرم ہوا، جو آلودگی کو زمین کے قریب رکھتی ہے۔' }, src: 'tns-smog' },
  { en: 'Airshed', ur: 'فضائی علاقہ', d: { en: 'The area that shares the same air, whatever the district borders say.', ur: 'وہ علاقہ جو ایک ہی ہوا بانٹتا ہے، ضلعی سرحدیں کچھ بھی ہوں۔' } },
  { en: 'Low-emission zone', ur: 'کم اخراج والا زون', d: { en: 'Part of a city where the dirtiest vehicles pay or stay out. London’s is called ULEZ.', ur: 'شہر کا وہ حصہ جہاں سب سے آلودہ گاڑیاں پیسے دیں یا باہر رہیں۔ لندن کا زون ULEZ کہلاتا ہے۔' }, src: 'tfl-factsheet' },
]
export function Words() {
  const { l } = useLang()
  return <dl className="words">{W.map((w, i) => <Hoist key={w.en} i={i} className="grid"><div><dt><span lang="en" dir="ltr">{w.en}</span><span lang="ur" dir="rtl">{w.ur}</span></dt><dd>{l(w.d)}{w.src && <span className="mt-2 block"><SourceChip id={w.src} /></span>}</dd></div></Hoist>)}</dl>
}
