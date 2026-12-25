import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClarityRange } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Later, Reveal, SETTLE, useReduced } from '../motion'
import { BANDS, Glyph, bandRange } from '../bands'
import { Icon, PageHead, SectionHead, SourceChip, type IconName } from '../components/Bits'
import { Contents, NextPage } from '../components/Extras'
import { Masks, Room } from '../components/ProtectScenes'

/* ------------------------------ the air coach ------------------------------ */
const WHO: { icon: IconName; t: Bi; s: boolean }[] = [
  { icon: 'heart', t: { en: 'Heart or lung condition', ur: 'دل یا پھیپھڑوں کا مرض' }, s: true },
  { icon: 'child', t: { en: 'Child or teenager', ur: 'بچہ یا نوجوان' }, s: true },
  { icon: 'home', t: { en: 'Older adult', ur: 'بزرگ' }, s: true },
  { icon: 'hammer', t: { en: 'Works or trains outdoors', ur: 'باہر کام یا ورزش کرنے والا' }, s: true },
  { icon: 'check', t: { en: 'Everyone else', ur: 'باقی سب' }, s: false },
]
const SAY: { s: [Bi, Bi]; e: [Bi, Bi] }[] = [
  { s: [{ en: 'Go outside and enjoy it.', ur: 'باہر جائیں اور لطف اٹھائیں۔' }, { en: 'No limits at this level.', ur: 'اس درجے پر کوئی پابندی نہیں۔' }], e: [{ en: 'Go outside and enjoy it.', ur: 'باہر جائیں اور لطف اٹھائیں۔' }, { en: 'No limits at this level.', ur: 'اس درجے پر کوئی پابندی نہیں۔' }] },
  { s: [{ en: 'Fine for most. Watch how you feel.', ur: 'زیادہ تر کے لیے ٹھیک۔ اپنی طبیعت پر نظر رکھیں۔' }, { en: 'If smoke bothers you easily, think about shorter or lighter exercise outdoors.', ur: 'اگر دھواں آپ کو جلدی تنگ کرتا ہے تو باہر ورزش مختصر یا ہلکی رکھنے کا سوچیں۔' }], e: [{ en: 'Carry on as normal.', ur: 'معمول کے مطابق رہیں۔' }, { en: 'Nothing special to do at this level.', ur: 'اس درجے پر کچھ خاص کرنے کی ضرورت نہیں۔' }] },
  { s: [{ en: 'Make outdoor effort shorter and lighter.', ur: 'باہر کی محنت مختصر اور ہلکی کریں۔' }, { en: 'Cut down on long or heavy exertion. Take more breaks.', ur: 'لمبی یا بھاری مشقت کم کریں۔ زیادہ وقفے لیں۔' }], e: [{ en: 'Carry on, but look out for others.', ur: 'معمول جاری رکھیں، مگر دوسروں کا خیال رکھیں۔' }, { en: 'This level is a warning for children, older people, outdoor workers and anyone with a heart or lung condition.', ur: 'یہ درجہ بچوں، بزرگوں، باہر کام کرنے والوں اور دل یا پھیپھڑوں کے مریضوں کے لیے تنبیہ ہے۔' }] },
  { s: [{ en: 'Skip long or heavy exertion outdoors.', ur: 'باہر لمبی یا بھاری مشقت سے بچیں۔' }, { en: 'Move sport and exercise indoors, or to a cleaner day.', ur: 'کھیل اور ورزش اندر کریں، یا صاف دن پر رکھیں۔' }], e: [{ en: 'Cut down on long or heavy exertion.', ur: 'لمبی یا بھاری مشقت کم کریں۔' }, { en: 'Take more breaks when you are active outside.', ur: 'باہر سرگرمی کے دوران زیادہ وقفے لیں۔' }] },
  { s: [{ en: 'No physical activity outdoors.', ur: 'باہر کوئی جسمانی سرگرمی نہیں۔' }, { en: 'Move everything indoors or put it off.', ur: 'سب کچھ اندر کریں یا ملتوی کریں۔' }], e: [{ en: 'Skip long or heavy exertion outdoors.', ur: 'باہر لمبی یا بھاری مشقت سے بچیں۔' }, { en: 'Move it indoors or to a cleaner day.', ur: 'اسے اندر کریں یا صاف دن پر رکھیں۔' }] },
  { s: [{ en: 'Stay indoors and keep activity low.', ur: 'اندر رہیں اور سرگرمی کم رکھیں۔' }, { en: 'Keep the air inside as clean as you can. The room guide below shows how.', ur: 'اندر کی ہوا جتنی ہو سکے صاف رکھیں۔ نیچے کمرے کا طریقہ دیکھیں۔' }], e: [{ en: 'No physical activity outdoors.', ur: 'باہر کوئی جسمانی سرگرمی نہیں۔' }, { en: 'At this level the warning is for everyone.', ur: 'اس درجے پر تنبیہ سب کے لیے ہے۔' }] },
]

function Coach() {
  const { l, t } = useLang()
  const reduced = useReduced()
  const [who, setWho] = useState(1)
  const [b, setB] = useState(3)
  const a = SAY[b][WHO[who].s ? 's' : 'e']
  return (
    <div className="panel overflow-hidden">
      <div className="grid lg:grid-cols-[1fr_1.05fr]">
        <div className="p-5 sm:p-8">
          <p className="mono">{l({ en: 'Who is it for?', ur: 'کس کے لیے؟' })}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">{WHO.map((w, i) => <button key={i} className="who" aria-pressed={i === who} onClick={() => setWho(i)}><Icon name={w.icon} size={26} /><span>{l(w.t)}</span></button>)}</div>
          <p className="mono mt-7">{l({ en: 'How bad is the air? PM2.5 over 24 hours', ur: 'ہوا کتنی خراب ہے؟ 24 گھنٹے کا PM2.5' })}</p>
          <div className="mt-3 grid gap-1.5">{BANDS.map((x) => <button key={x.i} className="bandpick" aria-pressed={x.i === b} onClick={() => setB(x.i)}><Glyph i={x.i} size={22} /><span>{t(x.nameKey)}</span><bdi className="mono !tracking-normal" dir="ltr">{bandRange(x.i)}</bdi></button>)}</div>
        </div>
        <div className="coach" style={{ ['--b' as string]: BANDS[b].color }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${who}-${b}`} initial={{ opacity: 0, y: reduced ? 0 : 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -14, transition: { duration: 0.15 } }} transition={{ duration: 0.55, ease: SETTLE }} aria-live="polite">
              <span className="coach-g"><Glyph i={b} size={84} /></span>
              <p className="mono mt-6">{l(WHO[who].t)} · {t(BANDS[b].nameKey)}</p>
              <p className="display mt-3 text-[clamp(2rem,5.4vw,3.4rem)]">{l(a[0])}</p>
              <p className="mt-4 max-w-[40ch] text-[1.12rem]">{l(a[1])}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-7 flex flex-wrap gap-2"><SourceChip id="noaa-aqi-msgs" /><SourceChip id="epa-aqi-2024" /></div>
        </div>
      </div>
      <p className="border-t border-[var(--color-line)] px-5 py-4 text-[0.92rem] sm:px-8">{l({ en: 'This is general advice written from the U.S. air quality index, not medical advice. Follow your own doctor first, and keep any inhaler or medicine they gave you close by.', ur: 'یہ امریکی فضائی انڈیکس پر مبنی عمومی مشورہ ہے، طبی مشورہ نہیں۔ پہلے اپنے ڈاکٹر کی بات مانیں، اور ان کا دیا ہوا انہیلر یا دوا قریب رکھیں۔' })}</p>
    </div>
  )
}

/* ------------------------------ masks ------------------------------ */
const MASKS: { t: Bi; ok: number; v: Bi; d: Bi; src: string }[] = [
  { t: { en: 'N95 respirator', ur: 'N95 ریسپیریٹر' }, ok: 0.05, v: { en: 'Works, if it seals', ur: 'مؤثر، اگر چہرے سے چپکا ہو' }, d: { en: 'Two straps around the head and no gaps. It cuts smoke particles a lot. It does not stop gases. A beard breaks the seal.', ur: 'سر کے گرد دو پٹیاں اور کوئی خلا نہیں۔ دھوئیں کے ذرات بہت کم کرتا ہے۔ گیسیں نہیں روکتا۔ داڑھی سیل توڑ دیتی ہے۔' }, src: 'epa-lungs' },
  { t: { en: 'Surgical mask', ur: 'سرجیکل ماسک' }, ok: 0.75, v: { en: 'Not effective for smoke', ur: 'دھوئیں کے لیے مؤثر نہیں' }, d: { en: 'It sits loosely, so air slips around the sides.', ur: 'یہ ڈھیلا بیٹھتا ہے، اس لیے ہوا اطراف سے گزر جاتی ہے۔' }, src: 'uc-masks' },
  { t: { en: 'Cloth, dupatta or dust mask', ur: 'کپڑا، دوپٹہ یا ڈسٹ ماسک' }, ok: 1, v: { en: 'Do not rely on it', ur: 'اس پر بھروسا نہ کریں' }, d: { en: 'The U.S. EPA says not to count on dust masks or bandanas for smoke. Thin cloth like a dupatta is much the same kind of cover.', ur: 'امریکی EPA کہتا ہے کہ دھوئیں کے لیے ڈسٹ ماسک یا رومال پر بھروسا نہ کریں۔ دوپٹے جیسا باریک کپڑا بھی ملتی جلتی چیز ہے۔' }, src: 'epa-reduce' },
]
/* ------------------------------ clean room ------------------------------ */
const STEPS: { t: Bi; d: Bi; src: string }[] = [
  { t: { en: 'Choose one room', ur: 'ایک کمرہ چنیں' }, d: { en: 'Big enough for the whole family, so everyone will really stay in it.', ur: 'اتنا بڑا کہ پورا گھر آ جائے، تاکہ سب واقعی اس میں رہیں۔' }, src: 'epa-reduce' },
  { t: { en: 'Shut the windows and doors', ur: 'کھڑکیاں اور دروازے بند کریں' }, d: { en: 'Smoke gets in through any opening.', ur: 'دھواں ہر کھلی جگہ سے آتا ہے۔' }, src: 'epa-reduce' },
  { t: { en: 'Clean the air', ur: 'ہوا صاف کریں' }, d: { en: 'Run an air purifier, or tape a high-efficiency filter to a box fan as a cheaper stand-in. Use a fan made in 2012 or later.', ur: 'ایئر پیوریفائر چلائیں، یا سستے متبادل کے طور پر باکس فین پر اچھا فلٹر لگائیں۔ پنکھا 2012 یا بعد کا ہو۔' }, src: 'wa-doh' },
  { t: { en: 'Change dirty filters', ur: 'گندے فلٹر بدلیں' }, d: { en: 'In heavy smoke they fill up sooner than the box says.', ur: 'زیادہ دھوئیں میں یہ ڈبے پر لکھی مدت سے پہلے بھر جاتے ہیں۔' }, src: 'epa-node' },
  { t: { en: 'Open up when it clears', ur: 'ہوا صاف ہو تو کھولیں' }, d: { en: 'Long smoky spells have better hours. Use them to let fresh air in.', ur: 'لمبے دھوئیں میں بھی بہتر گھنٹے آتے ہیں۔ تب تازہ ہوا آنے دیں۔' }, src: 'epa-node' },
]
const CALLS: { n: string; tel: string; icon: IconName; t: Bi; d: Bi; src: string; hot?: boolean }[] = [
  { n: '1122', tel: '1122', icon: 'heart', hot: true, t: { en: 'Emergency', ur: 'ایمرجنسی' }, d: { en: 'Someone is struggling to breathe, has chest pain, or has blue lips. Call now. Do not wait for the air to clear.', ur: 'کسی کو سانس لینے میں دشواری ہو، سینے میں درد ہو یا ہونٹ نیلے پڑ جائیں۔ فوراً کال کریں۔ ہوا صاف ہونے کا انتظار نہ کریں۔' }, src: 'rescue-1122' },
  { n: '1373', tel: '1373', icon: 'phone', t: { en: 'Report smoke', ur: 'دھوئیں کی شکایت' }, d: { en: 'Punjab’s smog helpline. Use it, or the Green Punjab app, for burning waste, smoky kilns, vehicles or factories.', ur: 'پنجاب کی سموگ ہیلپ لائن۔ جلتے کچرے، دھواں چھوڑتے بھٹوں، گاڑیوں یا فیکٹریوں کی شکایت یہاں یا گرین پنجاب ایپ پر کریں۔' }, src: 'green-punjab' },
]

export default function Protect() {
  useClarityRange(0.35, 1)
  const { l } = useLang()
  return (
    <>
      <PageHead kind="protect" title={{ en: 'What to do on a bad day.', ur: 'خراب دن پر کیا کریں۔' }} desc={{ en: 'Plain steps for you, your children and your parents, each one from a public health source.', ur: 'آپ، آپ کے بچوں اور والدین کے لیے سادہ قدم، ہر ایک صحت عامہ کے ماخذ سے۔' }} />
      <Contents items={[{ id: 'coach', t: { en: 'Should I go out?', ur: 'کیا باہر جاؤں؟' } }, { id: 'masks', t: { en: 'Masks', ur: 'ماسک' } }, { id: 'room', t: { en: 'A cleaner room', ur: 'صاف کمرہ' } }, { id: 'call', t: { en: 'Who to call', ur: 'کسے کال کریں' } }]} />
      <Later>
      <section id="coach" className="wrap scroll-mt-24 py-[clamp(2rem,5vh,4rem)]"><Reveal><Coach /></Reveal></section>
      <section id="masks" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]"><Reveal><SectionHead title={{ en: 'The gap at the side is the problem.', ur: 'اصل مسئلہ اطراف کا خلا ہے۔' }} /></Reveal><Reveal><Masks items={MASKS} /></Reveal></section>
      <section id="room" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]"><Reveal><SectionHead title={{ en: 'Make one room better than the street.', ur: 'ایک کمرہ گلی سے بہتر بنائیں۔' }} body={{ en: 'Tick each step as you do it. Your ticks stay on this device.', ur: 'ہر قدم کرتے ہی نشان لگائیں۔ آپ کے نشان اسی آلے پر رہتے ہیں۔' }} /></Reveal><Reveal><Room items={STEPS} /></Reveal>
        <Reveal><div className="coalert"><Icon name="fire" size={30} /><div><p className="display text-[clamp(1.4rem,3.4vw,2rem)]">{l({ en: 'Never burn coal, wood or an unvented gas heater in a closed room.', ur: 'بند کمرے میں کوئلہ، لکڑی یا بغیر چمنی کا گیس ہیٹر کبھی نہ جلائیں۔' })}</p><p className="mt-2">{l({ en: 'It fills the room with carbon monoxide. You cannot see it or smell it, and it can kill people in their sleep. Headache, dizziness and vomiting are early signs: get everyone outside and call 1122.', ur: 'یہ کمرے کو کاربن مونو آکسائیڈ سے بھر دیتا ہے۔ یہ نہ نظر آتی ہے نہ اس کی بو ہے، اور نیند میں جان لے سکتی ہے۔ سر درد، چکر اور قے ابتدائی علامات ہیں: سب کو باہر نکالیں اور 1122 پر کال کریں۔' })}</p><div className="mt-3"><SourceChip id="cdc-co" /></div></div></div></Reveal></section>
      <section id="call" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead title={{ en: 'Two numbers worth saving.', ur: 'دو نمبر جو محفوظ کر لیں۔' }} /></Reveal>
        <div className="grid gap-5 md:grid-cols-2">{CALLS.map((c, i) => <Reveal key={c.n} delay={i * 0.1}><div className="callcard" data-hot={c.hot}><div className="flex items-center justify-between"><p className="mono">{l(c.t)}</p><Icon name={c.icon} size={28} /></div><a href={`tel:${c.tel}`} className="num" dir="ltr">{c.n}</a><p>{l(c.d)}</p><div className="mt-4"><SourceChip id={c.src} /></div></div></Reveal>)}</div>
      </section>
      <NextPage to="/ulez" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'What would a ULEZ do here?', ur: 'یہاں ULEZ کیا کر سکتا ہے؟' }} />
      </Later>
    </>
  )
}
