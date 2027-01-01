import { Words } from '../components/Myths'
import { Sheet } from '../components/Sheet'
import HigherLower from '../components/HigherLower'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Contents, NextPage } from '../components/Extras'
import { useClarityRange } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Accordion, CopyButton, Icon, PageHead, SectionHead, SourceChip } from '../components/Bits'
import { Later, Reveal } from '../motion'

const QS: { q: Bi; hint: Bi; mins: [number, number, number] }[] = [
  { q: { en: 'When schools close because of smog, who gains and who loses?', ur: 'جب سموگ کی وجہ سے اسکول بند ہوں تو کسے فائدہ اور کسے نقصان ہوتا ہے؟' }, hint: { en: 'Think about children, parents who work, and students without internet.', ur: 'بچوں، کام کرنے والے والدین اور انٹرنیٹ کے بغیر طلبہ کے بارے میں سوچیں۔' }, mins: [1, 2, 2] },
  { q: { en: 'Is a charge on older vehicles fair, and who should be protected?', ur: 'کیا پرانی گاڑیوں پر چارج منصفانہ ہے، اور کس کو تحفظ ملنا چاہیے؟' }, hint: { en: 'Compare one day’s charge with the price of a cheap old vehicle.', ur: 'ایک دن کے چارج کا موازنہ سستی پرانی گاڑی کی قیمت سے کریں۔' }, mins: [1, 2, 3] },
  { q: { en: 'What should we say, and refuse to say, when a record has gaps?', ur: 'جب ریکارڈ میں خلا ہوں تو ہمیں کیا کہنا اور کیا کہنے سے انکار کرنا چاہیے؟' }, hint: { en: 'Is a gap the same as a clean day? What would a made-up number do?', ur: 'کیا خلا اور صاف دن ایک ہی بات ہے؟ گھڑا ہوا عدد کیا کرے گا؟' }, mins: [1, 2, 2] },
]

function Timer() {
  const { l } = useLang()
  const [total, setTotal] = useState(180)
  const [left, setLeft] = useState(180)
  const [on, setOn] = useState(false)
  const done = left === 0
  useEffect(() => {
    if (!on) return
    const id = setInterval(() => setLeft((v) => (v <= 1 ? (setOn(false), 0) : v - 1)), 1000)
    return () => clearInterval(id)
  }, [on])
  const R = 70, C = 2 * Math.PI * R
  const mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(left % 60).padStart(2, '0')
  return (
    <div className="panel flex flex-col items-center gap-5 p-6 sm:flex-row sm:p-8" id="timer">
      <div className="relative shrink-0" role="timer" aria-label={`${mm}:${ss}`}>
        <svg width="190" height="190" viewBox="0 0 190 190" style={{ transform: 'rotate(-90deg)' }}><circle className="ring-bg" cx="95" cy="95" r={R} fill="none" strokeWidth="9" /><circle className="ring-fg" cx="95" cy="95" r={R} fill="none" strokeWidth="9" strokeDasharray={C} strokeDashoffset={C * (1 - left / total)} /></svg>
        <div className="absolute inset-0 grid place-items-center"><span className="num text-[2.6rem]" dir="ltr">{mm}:{ss}</span></div>
      </div>
      <div className="grid gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={l({ en: 'Length', ur: 'دورانیہ' })}>{[1, 3, 5].map((m) => <button key={m} className="chip tab" aria-pressed={total === m * 60} onClick={() => { setOn(false); setTotal(m * 60); setLeft(m * 60) }}>{m} {l({ en: 'min', ur: 'منٹ' })}</button>)}</div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-sm" onClick={() => (done ? setLeft(total) : setOn(!on))}><Icon name={on ? 'pause' : 'play'} size={16} />{on ? l({ en: 'Pause', ur: 'روکیں' }) : l({ en: 'Start', ur: 'شروع' })}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { setOn(false); setLeft(total) }}><Icon name="reset" size={16} />{l({ en: 'Reset', ur: 'ری سیٹ' })}</button>
        </div>
        <p className="min-h-[1.6em]" aria-live="polite">{done && <motion.span className="font-semibold" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{l({ en: 'Time. Turn to your partner.', ur: 'وقت ختم۔ اپنے ساتھی کی طرف مڑیں۔' })}</motion.span>}</p>
      </div>
    </div>
  )
}

function Flip({ q, i }: { q: (typeof QS)[number]; i: number }) {
  const { l } = useLang()
  const [f, setF] = useState(false)
  return (
    <div className="flip" data-flipped={f}>
      <div className="flip-in min-h-[17rem]">
        <div className="flip-face panel flex h-full min-h-[17rem] flex-col p-6" aria-hidden={f}>
          <span className="mono">{l({ en: 'Question', ur: 'سوال' })} {i + 1}</span>
          <h3 className="display mt-3 flex-1 text-[1.35rem]">{l(q.q)}</h3>
          <button className="btn btn-ghost btn-sm mt-4 self-start" onClick={() => setF(true)} tabIndex={f ? -1 : 0}>{l({ en: 'Show how to run it', ur: 'چلانے کا طریقہ دیکھیں' })}</button>
        </div>
        <div className="flip-face flip-back panel flex flex-col p-6" aria-hidden={!f}>
          <span className="mono">{l({ en: 'Think, pair, share', ur: 'سوچیں، جوڑی بنائیں، بتائیں' })}</span>
          <ol className="mt-3 grid list-none gap-2 p-0 text-[0.95rem]">
            <li><strong>{q.mins[0]} {l({ en: 'min', ur: 'منٹ' })}</strong> {l({ en: 'think alone', ur: 'اکیلے سوچیں' })}</li>
            <li><strong>{q.mins[1]} {l({ en: 'min', ur: 'منٹ' })}</strong> {l({ en: 'talk with a partner', ur: 'ساتھی سے بات کریں' })}</li>
            <li><strong>{q.mins[2]} {l({ en: 'min', ur: 'منٹ' })}</strong> {l({ en: 'share with the class', ur: 'کلاس سے بانٹیں' })}</li>
          </ol>
          <p className="mt-3 flex-1 text-[0.95rem]">{l(q.hint)}</p>
          <button className="btn btn-ghost btn-sm mt-3 self-start" onClick={() => setF(false)} tabIndex={f ? 0 : -1}>{l({ en: 'Back', ur: 'واپس' })}</button>
        </div>
      </div>
    </div>
  )
}

const SORT: { s: Bi; a: number; src?: string }[] = [
  { s: { en: 'Lahore’s schools were closed from 7 to 17 November 2024.', ur: 'لاہور کے اسکول 7 سے 17 نومبر 2024 تک بند رہے۔' }, a: 0, src: 'dawn-school-closures' },
  { s: { en: 'The government banned heavy vehicles at night.', ur: 'حکومت نے رات کو بھاری گاڑیوں پر پابندی لگائی۔' }, a: 1, src: 'tribune-schools-shut' },
  { s: { en: 'A charge like London’s would clean Lahore’s air within a year.', ur: 'لندن جیسا چارج ایک سال میں لاہور کی ہوا صاف کر دے گا۔' }, a: 2 },
  { s: { en: 'London’s daily charge is £12.50.', ur: 'لندن کا روزانہ چارج £12.50 ہے۔' }, a: 0, src: 'bexley-ulez' },
  { s: { en: 'Construction was paused for one week.', ur: 'تعمیرات ایک ہفتے کے لیے روکی گئیں۔' }, a: 1, src: 'tribune-extended' },
  { s: { en: 'People will obviously hate any new charge.', ur: 'لوگ ہر نئے چارج کو ضرور ناپسند کریں گے۔' }, a: 2 },
]
const CATS: Bi[] = [{ en: 'Fact we can check', ur: 'جانچنے کے قابل حقیقت' }, { en: 'Policy action', ur: 'پالیسی اقدام' }, { en: 'Opinion or prediction', ur: 'رائے یا پیش گوئی' }]
function Sort() {
  const { l } = useLang()
  const [ans, setAns] = useState<(number | null)[]>(SORT.map(() => null))
  const score = ans.filter((a, i) => a === SORT[i].a).length
  return (
    <div className="grid gap-3">
      {SORT.map((x, i) => (
        <div key={i} className="panel p-4"><p className="text-[1.02rem]">{l(x.s)}</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={l(x.s)}>{CATS.map((c, k) => <button key={k} role="radio" aria-checked={ans[i] === k} className="chip tab" onClick={() => setAns(ans.map((v, j) => (j === i ? k : v)))}>{l(c)}</button>)}</div>
          {ans[i] != null && <p className="mt-2 flex items-center gap-2 text-[0.95rem]" aria-live="polite"><Icon name={ans[i] === x.a ? 'check' : 'cross'} size={17} />{ans[i] === x.a ? l({ en: 'Yes.', ur: 'جی ہاں۔' }) : l({ en: 'Look again. It is a ', ur: 'دوبارہ دیکھیں۔ یہ ہے ' }) + l(CATS[x.a])}{x.src && <SourceChip id={x.src} />}</p>}
        </div>
      ))}
      {ans.every((a) => a != null) && <p className="display text-[1.5rem]">{l({ en: `${score} of ${SORT.length} sorted correctly.`, ur: `${SORT.length} میں سے ${score} درست چھانٹے۔` })}</p>}
    </div>
  )
}

export default function Classroom() {
  useClarityRange(0.45, 1)
  const { l } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const qText = QS.map((q, i) => `${i + 1}. ${l(q.q)}`).join('\n')
  const print = () => { try { window.print() } catch { /* printing unavailable */ } }
  return (
    <>
      <div className="no-print">
        <PageHead kind="class" title={{ en: 'One lesson, three questions.', ur: 'ایک سبق، تین سوال۔' }} desc={{ en: 'About 45 minutes. It works with or without a projector, and a printable worksheet is at the bottom.', ur: 'تقریباً 45 منٹ۔ پروجیکٹر کے ساتھ یا اس کے بغیر چلتا ہے، اور پرنٹ کے قابل ورک شیٹ نیچے ہے۔' }} tabs={<Contents items={[{ id: 'timer', t: { en: 'Timer', ur: 'ٹائمر' } }, { id: 'ask', t: { en: 'Three questions', ur: 'تین سوال' } }, { id: 'sort', t: { en: 'Fact or opinion', ur: 'حقیقت یا رائے' } }, { id: 'game', t: { en: 'Quiz', ur: 'کوئز' } }, { id: 'words', t: { en: 'Smog words', ur: 'سموگ کے الفاظ' } }, { id: 'notes', t: { en: 'Notes', ur: 'نوٹس' } }]} />} />
        <Later>
        <Sheet><div className="grid gap-3 md:grid-cols-3">{[{ i: 'book' as const, t: { en: 'Read the record page together', ur: 'ریکارڈ کا صفحہ مل کر پڑھیں' }, m: '10' }, { i: 'spark' as const, t: { en: 'Run the three questions', ur: 'تین سوالات چلائیں' }, m: '25' }, { i: 'check' as const, t: { en: 'Sort fact from opinion', ur: 'حقیقت اور رائے الگ کریں' }, m: '10' }].map((s, i) => <Reveal key={i} delay={i * 0.08}><div className="panel flex h-full items-center gap-4 p-5"><Icon name={s.i} size={26} /><div><p className="mono">{s.m} {l({ en: 'min', ur: 'منٹ' })}</p><p className="font-semibold">{l(s.t)}</p></div></div></Reveal>)}</div></Sheet>
        <Sheet id="timer"><Reveal><SectionHead title={{ en: 'Keep the room on time.', ur: 'کمرے کو وقت پر رکھیں۔' }} /></Reveal><Reveal><Timer /></Reveal></Sheet>
        <Sheet id="ask"><Reveal><SectionHead title={{ en: 'Three questions to flip.', ur: 'پلٹنے کے لیے تین سوال۔' }} /></Reveal><div className="grid gap-5 md:grid-cols-3">{QS.map((q, i) => <Reveal key={i} delay={i * 0.08}><Flip q={q} i={i} /></Reveal>)}</div><div className="mt-5"><CopyButton text={qText} label={{ en: 'Copy the questions', ur: 'سوالات نقل کریں' }} /></div></Sheet>
        <Sheet id="sort"><Reveal><SectionHead title={{ en: 'Fact, action or opinion?', ur: 'حقیقت، اقدام یا رائے؟' }} /></Reveal><Sort /></Sheet>
        <Sheet id="game"><Reveal><SectionHead title={{ en: 'Higher or lower?', ur: 'زیادہ یا کم؟' }} body={{ en: 'Two districts, one month, real averages. Vote by hands before anyone taps.', ur: 'دو اضلاع، ایک مہینہ، اصل اوسط۔ دبانے سے پہلے ہاتھ اٹھا کر ووٹ دیں۔' }} /></Reveal><HigherLower /></Sheet>
        <Sheet id="words"><Reveal><SectionHead title={{ en: 'Smog words, in both languages.', ur: 'سموگ کے الفاظ، دونوں زبانوں میں۔' }} /></Reveal><Words /></Sheet>
        <Sheet id="notes"><Reveal><SectionHead title={{ en: 'Notes.', ur: 'نوٹس۔' }} /></Reveal><Accordion items={[{ q: { en: 'Is the chart real?', ur: 'کیا چارٹ اصلی ہے؟' }, a: { en: 'Yes. It shows real PM2.5 from the U.S. Consulate monitor in Lahore, May 2019 to February 2025. The data are preliminary, which is itself a good discussion point: what can we say with data that has not been fully checked?', ur: 'جی ہاں۔ یہ لاہور میں امریکی قونصل خانے کے مانیٹر کا اصل PM2.5 دکھاتا ہے، مئی 2019 سے فروری 2025 تک۔ ڈیٹا ابتدائی ہے، جو خود مباحثے کا اچھا نکتہ ہے: مکمل طور پر نہ جانچے گئے ڈیٹا سے ہم کیا کہہ سکتے ہیں؟' } }, { q: { en: 'How do I handle disagreement?', ur: 'اختلاف کو کیسے سنبھالوں؟' }, a: { en: 'Ask students to name the evidence behind a view before they argue it, and to point at the source chip it comes from. Question 2 has no single right answer.', ur: 'طلبہ سے کہیں کہ دلیل دینے سے پہلے اپنی رائے کا ثبوت بتائیں۔ سوال 2 کا کوئی ایک درست جواب نہیں۔' } }, { q: { en: 'Can students without devices join?', ur: 'کیا آلات کے بغیر طلبہ شریک ہو سکتے ہیں؟' }, a: { en: 'Yes. Print the worksheet below and run the questions aloud.', ur: 'جی ہاں۔ نیچے کی ورک شیٹ پرنٹ کریں اور سوالات زبانی چلائیں۔' } }]} /><div className="mt-8"><button className="btn" onClick={print}><Icon name="print" size={18} />{l({ en: 'Print the worksheet', ur: 'ورک شیٹ پرنٹ کریں' })}</button></div></Sheet>
        <NextPage to="/about" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'How we know this.', ur: 'ہم یہ کیسے جانتے ہیں۔' }} />
        </Later>
      </div>
      <div className="print-only wrap" ref={ref}>
        <h1 className="display text-[2rem]">{l({ en: 'Khula Aasman worksheet', ur: 'کھلا آسمان ورک شیٹ' })}</h1>
        <p>{l({ en: 'Name: ____________   Class: ______', ur: 'نام: ____________   جماعت: ______' })}</p>
        {QS.map((q, i) => <div key={i} style={{ marginTop: '1.4rem' }}><p><strong>{i + 1}. {l(q.q)}</strong></p><div style={{ height: '6rem', borderBottom: '1px solid #000' }} /><div style={{ height: '2rem', borderBottom: '1px solid #000' }} /></div>)}
      </div>
    </>
  )
}
