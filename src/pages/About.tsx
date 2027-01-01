import { Contents, NextPage } from '../components/Extras'
import { Sheet } from '../components/Sheet'
import { useClarityRange } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Later, Reveal } from '../motion'
import { Icon, PageHead, SectionHead } from '../components/Bits'
import { Library } from '../components/Library'

const BLOCKS: { h: Bi; p: Bi }[] = [
  { h: { en: 'What this is', ur: 'یہ کیا ہے' }, p: { en: 'Khula Aasman means open sky. The site shows how often Punjab gets one: the air of all 36 districts, day by day, beside the causes, the policies people tried and what you can do. It began as Lahore Air Ledger, about one city. Punjab comes first and the other provinces follow.', ur: 'یہ سائٹ دکھاتی ہے کہ پنجاب کو کھلا آسمان کتنی بار ملتا ہے: تمام 36 اضلاع کی ہوا، دن بہ دن، وجوہات، آزمائی گئی پالیسیوں اور آپ کے کرنے کے کاموں کے ساتھ۔ یہ ایک شہر کے بارے میں لاہور ایئر لیجر کے نام سے شروع ہوئی۔ پہلے پنجاب، پھر دوسرے صوبے۔' } },
  { h: { en: 'The mark', ur: 'ہمارا نشان' }, p: { en: 'A window opened onto a clear sky. Its two shutters are shaped like lungs, because the sky outside is the air you breathe. Khula means open and aasman means sky.', ur: 'صاف آسمان کی طرف کھلی ایک کھڑکی۔ اس کے دونوں پٹ پھیپھڑوں کی شکل کے ہیں، کیونکہ باہر کا آسمان وہی ہوا ہے جو آپ سانس میں لیتے ہیں۔' } },
  { h: { en: 'The kites', ur: 'پتنگیں' }, p: { en: 'Each kite is one month. Its height follows that month’s average PM2.5, on one scale for every district and year, so you can compare them. The scale is logarithmic, which means halving the pollution always lifts a kite by the same amount.', ur: 'ہر پتنگ ایک مہینہ ہے۔ اس کی اونچائی اس مہینے کے اوسط PM2.5 سے طے ہوتی ہے، ہر ضلع اور سال کے لیے ایک ہی پیمانے پر، تاکہ آپ موازنہ کر سکیں۔ پیمانہ لوگارتھمی ہے، یعنی آلودگی آدھی ہو تو پتنگ ہمیشہ اتنی ہی اوپر جاتی ہے۔' } },
  { h: { en: 'How we treat data', ur: 'ہم ڈیٹا سے کیسے نمٹتے ہیں' }, p: { en: 'No number is invented. The Punjab map uses PAQI’s open data and marks every estimate. Lahore’s long record comes from the U.S. Consulate Lahore monitor via EPA AirNow, which says its data are preliminary. A day counts only with at least 18 valid hours, and a month only with at least 15 such days. We computed the monthly means and counts ourselves, with a script kept in the project.', ur: 'کوئی عدد گھڑا نہیں جاتا۔ پنجاب کا نقشہ PAQI کا کھلا ڈیٹا استعمال کرتا ہے اور ہر تخمینے پر نشان لگاتا ہے۔ لاہور کا طویل ریکارڈ امریکی قونصل خانہ لاہور کے مانیٹر سے EPA AirNow کے ذریعے آتا ہے، جو کہتا ہے کہ اس کا ڈیٹا ابتدائی ہے۔ کوئی دن تبھی گنا جاتا ہے جب کم از کم 18 گھنٹے درست ہوں، اور مہینہ تبھی جب ایسے کم از کم 15 دن ہوں۔ ماہانہ اوسط اور شمار ہم نے خود نکالے ہیں، ایک اسکرپٹ سے جو منصوبے میں محفوظ ہے۔' } },
  { h: { en: 'Gaps', ur: 'خلا' }, p: { en: 'When data is missing from Lahore’s record we show a labelled gap. We never fill it in, because a gap is not a clean day.', ur: 'جب لاہور کے ریکارڈ میں ڈیٹا موجود نہ ہو تو ہم لیبل والا خلا دکھاتے ہیں۔ ہم اسے کبھی نہیں بھرتے، کیونکہ خلا کا مطلب صاف دن نہیں۔' } },
  { h: { en: 'Accessibility', ur: 'رسائی' }, p: { en: 'Air quality bands use a shape, a pattern and a name as well as colour. The site works with a keyboard, in English and Urdu, and every animation has a calm version. The “hold your breath” button stops motion at any time.', ur: 'فضائی درجے رنگ کے ساتھ شکل، نمونے اور نام بھی استعمال کرتے ہیں۔ سائٹ کی بورڈ سے چلتی ہے، انگریزی اور اردو میں، اور ہر حرکت کا پرسکون ورژن ہے۔ "سانس روکیں" کا بٹن کسی بھی وقت حرکت روک دیتا ہے۔' } },
  { h: { en: 'Privacy', ur: 'رازداری' }, p: { en: 'No cookies and no tracking. After one visit the site keeps a copy of itself on your device, so it opens without a connection. “Find mine” works out your district on your own device. The live estimate asks another service, Open-Meteo, for the 36 district centres, so that service sees your browser’s request but not your location from us.', ur: 'کوئی کوکی نہیں، کوئی نگرانی نہیں۔ ایک بار کھولنے کے بعد سائٹ اپنی نقل آپ کے آلے پر رکھتی ہے، اس لیے کنکشن کے بغیر بھی کھل جاتی ہے۔ "میرا ضلع" آپ کا ضلع آپ ہی کے آلے پر نکالتا ہے۔ تازہ تخمینہ ایک اور سروس Open-Meteo سے 36 اضلاع کے مراکز مانگتا ہے، اس لیے وہ سروس آپ کے براؤزر کی درخواست دیکھتی ہے، مگر ہم اسے آپ کا مقام نہیں دیتے۔' } },
  { h: { en: 'The sky and the smoke', ur: 'آسمان اور دھواں' }, p: { en: 'The paper smoke that rises over the city and the smoke you can wipe away are pictures only. They are never an air quality reading.', ur: 'شہر پر اٹھتا کاغذی دھواں اور وہ دھواں جسے آپ ہٹا سکتے ہیں محض تصویریں ہیں۔ یہ کبھی فضائی کوالٹی کی ریڈنگ نہیں۔' } },
]

export default function About() {
  useClarityRange(0.45, 1)
  const { l } = useLang()
  return (
    <>
      <PageHead kind="about" title={{ en: 'About this site.', ur: 'اس سائٹ کے بارے میں۔' }} desc={{ en: 'Who it is for, how the numbers are handled, and every source we read.', ur: 'یہ کس کے لیے ہے، اعداد سے کیسے نمٹا جاتا ہے، اور ہر ماخذ جو ہم نے پڑھا۔' }} tabs={<Contents items={[{ id: 'who', t: { en: 'Who it is for', ur: 'یہ کس کے لیے ہے' } }, { id: 'next', t: { en: 'What is next', ur: 'آگے کیا ہے' } }, { id: 'sources', t: { en: 'Every source', ur: 'تمام ماخذ' } }]} />} />
      <Later>
      <Sheet id="who"><div className="grid gap-4 md:grid-cols-2">{BLOCKS.map((b, i) => <Reveal key={i} delay={(i % 2) * 0.08}><div className="panel h-full p-6"><h2 className="display text-[1.5rem]">{l(b.h)}</h2><p className="mt-2 text-[1.02rem]">{l(b.p)}</p></div></Reveal>)}</div></Sheet>
      <Sheet id="next"><Reveal><SectionHead title={{ en: 'What is done and what is next.', ur: 'کیا ہو چکا اور آگے کیا ہے۔' }} /></Reveal>
        <ul className="m-0 grid list-none gap-2 p-0">{[[true, { en: 'Design and motion', ur: 'ڈیزائن اور حرکت' }], [true, { en: 'Story pages', ur: 'کہانی کے صفحات' }], [true, { en: 'Real air quality data, May 2019 to February 2025', ur: 'اصل فضائی ڈیٹا، مئی 2019 سے فروری 2025' }], [true, { en: 'All 36 districts of Punjab, January 2025 to December 2026', ur: 'پنجاب کے تمام 36 اضلاع، جنوری 2025 سے دسمبر 2026' }], [false, { en: 'The other provinces of Pakistan', ur: 'پاکستان کے دوسرے صوبے' }], [false, { en: 'Scheduled refresh from a live source', ur: 'زندہ ماخذ سے طے شدہ تازہ کاری' }], [false, { en: 'Cookie-free view counter and owner dashboard', ur: 'کوکی کے بغیر ملاحظہ شمار اور مالک کا ڈیش بورڈ' }]].map(([d, t], i) => <li key={i} className="flex items-center gap-3"><Icon name={d ? 'check' : 'cross'} size={18} /><span>{l(t as Bi)}</span><span className="sr-only">{d ? l({ en: 'done', ur: 'مکمل' }) : l({ en: 'not yet', ur: 'ابھی نہیں' })}</span></li>)}</ul></Sheet>
      <Sheet id="sources"><Reveal><SectionHead title={{ en: 'Everything we read.', ur: 'جو کچھ ہم نے پڑھا۔' }} /></Reveal>
        <Library /></Sheet>
      <NextPage to="/" kicker={{ en: 'Read again', ur: 'دوبارہ پڑھیں' }} title={{ en: 'Back to the first page.', ur: 'پہلے صفحے پر واپس۔' }} />
      </Later>
    </>
  )
}
