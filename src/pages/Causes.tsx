import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useClarityRange } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Reveal, SETTLE, Seen, useReduced } from '../motion'
import { Icon, PageHead, SectionHead, SourceChip, type IconName } from '../components/Bits'
import { Contents, NextPage } from '../components/Extras'
import { Myths } from '../components/Myths'
import { Inversion } from '../components/Inversion'

type Cat = 'transport' | 'industry' | 'kilns' | 'crops' | 'power' | 'waste' | 'other'
const CATS: { k: Cat; icon: IconName; t: Bi; c: string }[] = [
  { k: 'transport', icon: 'truck', t: { en: 'Transport', ur: 'ٹرانسپورٹ' }, c: '#c2462f' },
  { k: 'industry', icon: 'factory', t: { en: 'Industry', ur: 'صنعت' }, c: '#7c2f55' },
  { k: 'kilns', icon: 'kiln', t: { en: 'Brick kilns', ur: 'اینٹوں کے بھٹے' }, c: '#d9823a' },
  { k: 'crops', icon: 'fire', t: { en: 'Farming and crop burning', ur: 'زراعت اور فصلیں جلانا' }, c: '#cfa63a' },
  { k: 'power', icon: 'bolt', t: { en: 'Power plants', ur: 'بجلی گھر' }, c: '#2f8f83' },
  { k: 'waste', icon: 'reset', t: { en: 'Waste burning', ur: 'کچرا جلانا' }, c: '#5d7a86' },
  { k: 'other', icon: 'spark', t: { en: 'Everything else', ur: 'باقی سب' }, c: '#aab0aa' },
]
const STUDIES: { id: string; tab: Bi; place: Bi; v: Partial<Record<Cat, number>>; note: Bi; src: string[] }[] = [
  { id: 'paqi', tab: { en: 'PAQI, 2025', ur: 'PAQI، 2025' }, place: { en: 'Lahore’s airshed · fine particles released directly', ur: 'لاہور کی فضا · براہ راست خارج ہونے والے باریک ذرات' }, v: { transport: 35, industry: 28, kilns: 17, other: 20 }, note: { en: 'Counts only PM2.5 that comes straight out of a source. The report names the top three. We worked out “everything else” as what is left from 100.', ur: 'صرف وہ PM2.5 جو براہ راست کسی ذریعے سے نکلے۔ رپورٹ پہلے تین نام دیتی ہے۔ "باقی سب" ہم نے 100 میں سے بچا ہوا حصہ نکال کر لکھا ہے۔' }, src: ['paqi-report', 'dawn-paqi'] },
  { id: 'uu', tab: { en: 'Urban Unit, 2023', ur: 'اربن یونٹ، 2023' }, place: { en: 'Lahore district · air pollutants, not only fine particles', ur: 'ضلع لاہور · تمام فضائی آلودگیاں' }, v: { transport: 83, industry: 9, crops: 3.9, waste: 3.6, other: 0.5 }, note: { en: 'News reports describe it as shares of all the pollution counted, not of fine particles alone. We could not open the original report to check its table, so treat it with extra care.', ur: 'خبروں کے مطابق یہ صرف باریک ذرات کے نہیں، گنی گئی تمام آلودگی کے حصے ہیں۔ ہم اصل رپورٹ کھول کر اس کی جدول نہیں جانچ سکے، اس لیے اسے زیادہ احتیاط سے پڑھیں۔' }, src: ['news-urban-unit', 'tnt-urban-unit'] },
  { id: 'fao', tab: { en: 'FAO R-SMOG', ur: 'FAO R-SMOG' }, place: { en: 'All of Punjab · air pollutant emissions', ur: 'پورا پنجاب · فضائی آلودگی کا اخراج' }, v: { transport: 43, industry: 25, crops: 20, power: 12 }, note: { en: 'Covers the whole province, fields included, so farming has a much larger share than in a city study. The 12% for power comes from press coverage of the study.', ur: 'کھیتوں سمیت پورے صوبے کا احاطہ کرتا ہے، اس لیے زراعت کا حصہ شہری مطالعے سے کہیں زیادہ ہے۔ بجلی کا 12% مطالعے کی خبر سے لیا گیا ہے۔' }, src: ['fao-rsmog', 'brecorder-fao'] },
]

function Shares() {
  const { l } = useLang()
  const reduced = useReduced()
  const [s, setS] = useState(0)
  const S = STUDIES[s]
  return (
    <div className="panel p-5 sm:p-8">
      <div className="flex flex-wrap gap-2" role="group" aria-label={l({ en: 'Choose a study', ur: 'مطالعہ چنیں' })}>{STUDIES.map((x, i) => <button key={x.id} className="pick" aria-pressed={i === s} onClick={() => setS(i)}>{l(x.tab)}</button>)}</div>
      <p className="mono mt-5 !normal-case">{l(S.place)}</p>
      <ul className="shares">
        {CATS.map((c) => {
          const v = S.v[c.k]
          return (
            <li key={c.k} data-off={v == null}>
              <span className="share-ic"><Icon name={c.icon} size={24} /></span>
              <span className="share-n">{l(c.t)}</span>
              <span className="share-b" aria-hidden="true"><motion.i style={{ background: c.c }} initial={false} animate={{ scaleX: (v ?? 0) / 100 }} transition={{ duration: reduced ? 0 : 1, ease: SETTLE }} /></span>
              <span className="num text-[1.7rem]" dir="ltr">{v == null ? '–' : `${v}%`}</span>
            </li>
          )
        })}
      </ul>
      <p className="mt-5 max-w-[64ch] text-[1.03rem]" aria-live="polite">{l(S.note)}</p>
      <p className="mt-1 text-[0.88rem]">{l({ en: 'A dash means the study’s reported figures do not list it separately. It does not mean zero.', ur: 'لکیر کا مطلب ہے کہ مطالعے کے رپورٹ شدہ اعداد اسے الگ نہیں بتاتے۔ اس کا مطلب صفر نہیں۔' })}</p>
      <div className="mt-4 flex flex-wrap gap-2">{S.src.map((x) => <SourceChip key={x} id={x} />)}</div>
    </div>
  )
}

function Cost() {
  const { l } = useLang()
  const reduced = useReduced()
  return (
    <div className="panel p-5 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <div>
          <Seen className="years" role="img" aria-label={l({ en: '84 squares, one for each month of seven years. 47 are filled: the national average loss of 3.9 years.', ur: 'سات برس کے ہر مہینے کے لیے ایک، کل 84 خانے۔ 47 بھرے ہیں: قومی اوسط نقصان 3.9 برس۔' })}>
            {Array.from({ length: 84 }, (_, i) => <i key={i} className="pop" data-n={i < 47} style={{ ['--d' as string]: `${i * 12}ms` }} />)}
          </Seen>
          <p className="mt-4 text-[0.95rem]">{l({ en: 'One square is one month of life. Dark squares are the average loss across Pakistan. All 84 are the upper figure PAQI gives for Lahore.', ur: 'ایک خانہ زندگی کا ایک مہینہ ہے۔ گہرے خانے پورے پاکستان کا اوسط نقصان ہیں۔ تمام 84 وہ زیادہ سے زیادہ عدد ہے جو PAQI لاہور کے لیے دیتا ہے۔' })}</p>
        </div>
        <dl className="grid content-start gap-5">
          <div><dd className="num text-[clamp(3rem,9vw,5rem)]" dir="ltr">3.9</dd><dt>{l({ en: 'years of life lost on average in Pakistan, and up to seven in Lahore', ur: 'برس، پاکستان میں زندگی کا اوسط نقصان، اور لاہور میں سات تک' })}</dt></div>
          <div><dd className="num text-[clamp(2.2rem,7vw,3.6rem)]" dir="ltr">128,000</dd><dt>{l({ en: 'early deaths a year, the same report estimates', ur: 'قبل از وقت اموات سالانہ، اسی رپورٹ کے تخمینے کے مطابق' })}</dt></div>
          <div className="flex flex-wrap gap-2"><SourceChip id="paqi-report" /><SourceChip id="tribune-paqi" /></div>
        </dl>
      </div>
      <p className="mt-6 border-t border-[var(--color-line)] pt-4 text-[0.95rem]">{l({ en: 'These are model estimates and others differ. The University of Chicago’s index put the loss across Punjab, Islamabad and KP at 3.7 to 4.6 years, from 2021 data.', ur: 'یہ ماڈل کے تخمینے ہیں اور دوسرے مختلف ہیں۔ شکاگو یونیورسٹی کے انڈیکس نے 2021 کے ڈیٹا سے پنجاب، اسلام آباد اور کے پی میں نقصان 3.7 سے 4.6 برس بتایا۔' })} <SourceChip id="aqli" /></p>
    </div>
  )
}

const SIDES: { t: Bi; b: Bi; src: string[] }[] = [
  { t: { en: '“It is mostly our own.”', ur: '"یہ زیادہ تر ہمارا اپنا ہے۔"' }, b: { en: 'PAQI’s 2025 report concludes that Pakistan’s smog is overwhelmingly made inside its own airsheds, by transport, industry and kilns.', ur: 'PAQI کی 2025 کی رپورٹ کے مطابق پاکستان کی سموگ زیادہ تر اس کی اپنی فضا میں، ٹرانسپورٹ، صنعت اور بھٹوں سے بنتی ہے۔' }, src: ['dawn-paqi'] },
  { t: { en: '“The wind brings it.”', ur: '"ہوا اسے لاتی ہے۔"' }, b: { en: 'Punjab’s environment agency rejected those findings. In November 2025 the government said easterly winds were carrying polluted air from India into Lahore.', ur: 'پنجاب کے ماحولیاتی ادارے نے یہ نتائج مسترد کیے۔ نومبر 2025 میں حکومت نے کہا کہ مشرقی ہوائیں بھارت سے آلودہ ہوا لاہور لا رہی ہیں۔' }, src: ['profit-epa-rejects', 'dailytimes-easterly'] },
  { t: { en: '“The weather traps it.”', ur: '"موسم اسے قید کرتا ہے۔"' }, b: { en: 'A Pakistan Meteorological Department official lists all of it: easterly winds, still air, cool nights and a warm layer that keeps pollution near the ground.', ur: 'محکمۂ موسمیات کے ایک افسر سب گنواتے ہیں: مشرقی ہوائیں، ساکن فضا، ٹھنڈی راتیں اور گرم تہہ جو آلودگی کو زمین کے قریب رکھتی ہے۔' }, src: ['arab-pmd'] },
]

export default function Causes() {
  useClarityRange(0.12, 0.9)
  const { l } = useLang()
  return (
    <>
      <PageHead kite="causes" title={{ en: 'Where does the smoke come from?', ur: 'دھواں کہاں سے آتا ہے؟' }} desc={{ en: 'Three studies, three answers. Here they are side by side, with the reasons they disagree.', ur: 'تین مطالعے، تین جواب۔ یہاں وہ ساتھ ساتھ ہیں، اور یہ بھی کہ وہ مختلف کیوں ہیں۔' }} />
      <Contents items={[{ id: 'shares', t: { en: 'Who makes it', ur: 'کون بناتا ہے' } }, { id: 'lid', t: { en: 'Why winter', ur: 'سردی ہی کیوں' } }, { id: 'debate', t: { en: 'Whose smog', ur: 'سموگ کس کی' } }, { id: 'myths', t: { en: 'True or not', ur: 'درست یا غلط' } }, { id: 'cost', t: { en: 'The cost', ur: 'قیمت' } }, { id: 'fix', t: { en: 'What could help', ur: 'کیا مدد کر سکتا ہے' } }]} />
      <section id="shares" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead title={{ en: 'Transport comes first in all three.', ur: 'تینوں میں ٹرانسپورٹ سب سے آگے ہے۔' }} body={{ en: 'The size of its share changes a lot. Switch between studies and check what each one counted before you quote a number.', ur: 'مگر اس کا حصہ بہت بدلتا ہے۔ مطالعے بدلیں، اور کوئی عدد دہرانے سے پہلے دیکھیں کہ اس نے کیا گنا۔' }} /></Reveal>
        <Reveal><Shares /></Reveal>
      </section>
      <section id="lid" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead title={{ en: 'Same smoke, lower ceiling.', ur: 'دھواں وہی، چھت نیچی۔' }} body={{ en: 'Air usually gets colder as you go up, so smoke keeps rising. On still winter nights a warm layer can sit on top of cold ground air. It works like a lid.', ur: 'عام طور پر اوپر جاتے ہوئے ہوا ٹھنڈی ہوتی ہے، اس لیے دھواں اٹھتا رہتا ہے۔ سردیوں کی ساکن راتوں میں زمین کی ٹھنڈی ہوا کے اوپر گرم تہہ بیٹھ سکتی ہے۔ یہ ڈھکن کا کام کرتی ہے۔' }} /></Reveal>
        <Reveal><Inversion /></Reveal>
        <div className="mt-4 flex flex-wrap gap-2"><SourceChip id="arab-pmd" /><SourceChip id="tns-smog" /></div>
      </section>
      <section id="debate" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead title={{ en: 'People disagree. Here is who says what.', ur: 'لوگ متفق نہیں۔ کون کیا کہتا ہے، یہ رہا۔' }} /></Reveal>
        <div className="grid gap-5 md:grid-cols-3">{SIDES.map((s, i) => <Reveal key={i} delay={i * 0.1}><div className="panel flex h-full flex-col p-6"><h3 className="display text-[1.6rem]">{l(s.t)}</h3><p className="mb-5 mt-3">{l(s.b)}</p><div className="mt-auto flex flex-wrap gap-2">{s.src.map((x) => <SourceChip key={x} id={x} />)}</div></div></Reveal>)}</div>
      </section>
      <section id="myths" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead title={{ en: 'True or not?', ur: 'درست یا غلط؟' }} body={{ en: 'Eight things people say about smog. Decide first, then check.', ur: 'سموگ کے بارے میں لوگوں کی آٹھ باتیں۔ پہلے فیصلہ کریں، پھر جانچیں۔' }} /></Reveal>
        <Myths />
      </section>
      <section id="cost" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead title={{ en: 'Counted in months of life.', ur: 'زندگی کے مہینوں میں شمار۔' }} /></Reveal>
        <Reveal><Cost /></Reveal>
      </section>
      <section id="fix" className="wrap scroll-mt-24 py-[clamp(2.5rem,6vh,4.5rem)]">
        <Reveal><SectionHead title={{ en: 'One idea on the list is a clean air zone.', ur: 'فہرست میں ایک خیال صاف ہوا کا زون ہے۔' }} /></Reveal>
        <Reveal><div className="panel p-6 sm:p-9"><p className="max-w-[62ch] text-[1.12rem]">{l({ en: 'PAQI says its full set of measures could cut Lahore’s PM2.5 by up to half. It puts transport first: regular checks on diesel trucks and buses, better fuel, and low-emission zones in central Lahore. That last one is close to what London did.', ur: 'PAQI کے مطابق اس کے تمام اقدامات مل کر لاہور کا PM2.5 آدھا تک کم کر سکتے ہیں۔ وہ ٹرانسپورٹ کو پہلے رکھتا ہے: ڈیزل ٹرکوں اور بسوں کی باقاعدہ جانچ، بہتر ایندھن، اور مرکزی لاہور میں کم اخراج والے زون۔ یہ آخری خیال لندن کے اقدام کے قریب ہے۔' })}</p><div className="mt-5 flex flex-wrap items-center gap-3"><Link to="/ulez" className="btn"><Icon name="camera" size={18} /><span>{l({ en: 'See how a zone works', ur: 'دیکھیں زون کیسے چلتا ہے' })}</span></Link><SourceChip id="dawn-paqi-fixes" /></div></div></Reveal>
      </section>
      <NextPage to="/protect" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'Protect yourself', ur: 'اپنا بچاؤ کریں' }} />
    </>
  )
}
