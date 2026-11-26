import { useClarityRange } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Reveal } from '../motion'
import { FetchedNote, Icon, PageHead, SectionHead, SourceChip } from '../components/Bits'
import { SOURCES } from '../data/sources'

const BLOCKS: { h: Bi; p: Bi }[] = [
  { h: { en: 'What this is', ur: 'یہ کیا ہے' }, p: { en: 'Lahore Air Ledger puts Lahore’s air quality next to the policies the city used, such as school closures, smog lockdowns and traffic rules. It also explains what a London-style pollution charge could do here.', ur: 'لاہور ایئر لیجر لاہور کی فضائی کوالٹی کو ان پالیسیوں کے ساتھ رکھتا ہے جو شہر نے استعمال کیں، جیسے اسکول بندش، سموگ لاک ڈاؤن اور ٹریفک قواعد۔ یہ بھی بتاتا ہے کہ لندن جیسا آلودگی چارج یہاں کیا کر سکتا ہے۔' } },
  { h: { en: 'How we treat data', ur: 'ہم ڈیٹا سے کیسے نمٹتے ہیں' }, p: { en: 'No number is invented. Air quality comes from the U.S. Consulate Lahore monitor via EPA AirNow, which says its data are preliminary. A day counts only with at least 18 valid hours, and a month only with at least 15 such days. We computed the monthly means and counts ourselves, with a script kept in the project.', ur: 'کوئی عدد گھڑا نہیں جاتا۔ فضائی ڈیٹا امریکی قونصل خانہ لاہور کے مانیٹر سے EPA AirNow کے ذریعے آتا ہے، جو کہتا ہے کہ اس کا ڈیٹا ابتدائی ہے۔ کوئی دن تبھی گنا جاتا ہے جب کم از کم 18 گھنٹے درست ہوں، اور مہینہ تبھی جب ایسے کم از کم 15 دن ہوں۔ ماہانہ اوسط اور شمار ہم نے خود نکالے ہیں، ایک اسکرپٹ سے جو منصوبے میں محفوظ ہے۔' } },
  { h: { en: 'Gaps', ur: 'خلا' }, p: { en: 'When data is missing we show a labelled gap. We never fill it in, because a gap is not a clean day.', ur: 'جب ڈیٹا موجود نہ ہو تو ہم لیبل والا خلا دکھاتے ہیں۔ ہم اسے کبھی نہیں بھرتے، کیونکہ خلا کا مطلب صاف دن نہیں۔' } },
  { h: { en: 'Accessibility', ur: 'رسائی' }, p: { en: 'Air quality bands use a shape, a pattern and a name as well as colour. The site works with a keyboard, in English and Urdu, and every animation has a calm version. The “hold your breath” button stops motion at any time.', ur: 'فضائی درجے رنگ کے ساتھ شکل، نمونے اور نام بھی استعمال کرتے ہیں۔ سائٹ کی بورڈ سے چلتی ہے، انگریزی اور اردو میں، اور ہر حرکت کا پرسکون ورژن ہے۔ "سانس روکیں" کا بٹن کسی بھی وقت حرکت روک دیتا ہے۔' } },
  { h: { en: 'The sky', ur: 'آسمان' }, p: { en: 'The sky clearing as you scroll is a visual idea only. It is never an air quality reading.', ur: 'اسکرول کرتے ہوئے آسمان کا صاف ہونا محض ایک بصری خیال ہے۔ یہ کبھی فضائی کوالٹی کی ریڈنگ نہیں۔' } },
]

export default function About() {
  useClarityRange(0.45, 1)
  const { l, lang } = useLang()
  const list = Object.values(SOURCES)
  return (
    <>
      <PageHead eyebrow={{ en: 'No. 05 · About', ur: 'نمبر 05 · تعارف' }} title={{ en: 'About this site.', ur: 'اس سائٹ کے بارے میں۔' }} />
      <section className="wrap pb-10"><div className="grid gap-4 md:grid-cols-2">{BLOCKS.map((b, i) => <Reveal key={i} delay={(i % 2) * 0.08}><div className="panel h-full p-6"><h2 className="display text-[1.5rem]">{l(b.h)}</h2><p className="mt-2 text-[1.02rem]">{l(b.p)}</p></div></Reveal>)}</div></section>
      <section className="wrap py-[clamp(2rem,5vh,4rem)]"><Reveal><SectionHead n={l({ en: 'Roadmap', ur: 'آگے کا نقشہ' })} title={{ en: 'What is done and what is next.', ur: 'کیا ہو چکا اور آگے کیا ہے۔' }} /></Reveal>
        <ul className="m-0 grid list-none gap-2 p-0">{[[true, { en: 'Design and motion', ur: 'ڈیزائن اور حرکت' }], [true, { en: 'Story pages', ur: 'کہانی کے صفحات' }], [true, { en: 'Real air quality data, May 2019 to February 2025', ur: 'اصل فضائی ڈیٹا، مئی 2019 سے فروری 2025' }], [false, { en: 'Scheduled refresh from a live source', ur: 'زندہ ماخذ سے طے شدہ تازہ کاری' }], [false, { en: 'Cookie-free view counter and owner dashboard', ur: 'کوکی کے بغیر ملاحظہ شمار اور مالک کا ڈیش بورڈ' }]].map(([d, t], i) => <li key={i} className="flex items-center gap-3"><Icon name={d ? 'check' : 'cross'} size={18} /><span>{l(t as Bi)}</span><span className="sr-only">{d ? l({ en: 'done', ur: 'مکمل' }) : l({ en: 'not yet', ur: 'ابھی نہیں' })}</span></li>)}</ul></section>
      <section className="wrap py-[clamp(2rem,5vh,4rem)]"><Reveal><SectionHead n={l({ en: 'Sources', ur: 'ماخذ' })} title={{ en: 'Everything we read.', ur: 'جو کچھ ہم نے پڑھا۔' }} /></Reveal>
        <ul className="m-0 grid list-none gap-2 p-0">{list.map((s) => <li key={s.id} className="flex flex-wrap items-center gap-3"><span className="mono">{s.outlet}</span><SourceChip id={s.id} /></li>)}</ul><div className="mt-6"><FetchedNote /></div>
        <p className="sr-only">{lang}</p></section>
    </>
  )
}
