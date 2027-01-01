import { CHECKED } from '../review'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Icon, PageHead, SectionHead, SourceChip, type IconName } from '../components/Bits'
import { DistrictSelect } from '../components/DistrictBits'
import { Contents, NextPage } from '../components/Extras'
import { Sheet } from '../components/Sheet'
import { SHADE, dot, flower, layer, ring, shape, tree } from '../components/cutPaper'
import { BANDS, Glyph, bandOf } from '../bands'
import { useClarityRange } from '../clarity'
import { DISTRICTS, I26, saveDistrict, savedDistrict } from '../data/punjab'
import { useLang, type Bi } from '../i18n'
import { Later, Reveal, useReduced } from '../motion'

/* ------------------------------ three cities ------------------------------ */
const TOWN: Record<string, string> = {
  beijing: `${shape('M60 200V176H220V200Z', '#fff6e4')}${shape('M76 176V160H204V176Z', '#f0dcb4')}${shape('M96 160V128H184V160Z', '#c94f3a')}${shape('M80 130C104 122 114 112 118 102H162C166 112 176 122 200 130Z', '#2f5f8a')}${shape('M108 102V84H172V102Z', '#c94f3a')}${shape('M94 86C114 78 122 70 126 60H154C158 70 166 78 186 86Z', '#2f5f8a')}${shape('M120 60V46H160V60Z', '#c94f3a')}${shape('M106 48C126 40 134 28 140 12C146 28 154 40 174 48Z', '#2f5f8a')}<circle cx="140" cy="10" r="6" fill="#f0a63c"/>${shape('M130 160V142C130 134 150 134 150 142V160Z', '#5a1f1c')}<path d="M140 12C146 28 154 40 174 48H160V60C158 70 166 78 186 86H172V102C166 112 176 122 200 130H184V160H204V176H220V200H140Z" ${SHADE}/>`,
  london: `${shape('M92 200V70H132V200Z', '#e2b26a')}${shape('M86 70H138V78H86ZM88 118H136V125H88Z', '#fff6e4')}${shape('M90 70L112 14 134 70Z', '#5f6a3a')}<path d="M112 14V2" stroke="#f0a63c" stroke-width="4" stroke-linecap="round"/>${dot(112, 97, 16, '#fff6e4')}<path d="M112 97V87M112 97L120 101" stroke="#2a2a14" stroke-width="3" stroke-linecap="round"/><path d="M112 14L134 70H132V200H112Z" ${SHADE}/>${shape('M132 200V150H232V200Z', '#c99a58')}${[146, 168, 190, 212].map((x) => shape(`M${x - 6} 194V170C${x - 6} 160 ${x + 6} 160 ${x + 6} 170V194Z`, '#5f4420')).join('')}${[142, 164, 186, 208, 228].map((x) => shape(`M${x - 4} 150L${x} 132 ${x + 4} 150Z`, '#e2b26a')).join('')}<g class="cut-j" transform="translate(28 158)">${shape('M0 40V8C0 2 4 0 8 0H54C58 0 62 2 62 8V40Z', '#c9303a')}${shape('M6 6H56V16H6ZM6 22H56V32H6Z', '#cfe5e0')}${dot(14, 40, 6, '#2a1a1c')}${dot(48, 40, 6, '#2a1a1c')}</g>`,
  krakow: `${shape('M84 200V84H124V200ZM150 200V108H186V200Z', '#b5573e')}${shape('M76 200V166H198V200Z', '#c96a4c')}${shape('M78 84L104 8 130 84Z', '#3e5c54')}${shape('M96 62L104 8 112 62Z', '#f0a63c')}${shape('M88 84L92 60 96 84ZM112 84L116 60 120 84ZM146 108L168 62 190 108Z', '#3e5c54')}${shape('M94 130C94 118 114 118 114 130V152H94ZM159 138C159 128 177 128 177 138V156H159ZM126 200V184C126 174 148 174 148 184V200Z', '#3a1f16')}<path d="M104 8L130 84H124V200H104ZM168 62L190 108H186V166H198V200H168Z" ${SHADE}/>${shape('M206 200V150L226 134 246 150V200Z', '#e2b26a')}${shape('M202 152L226 130 250 152Z', '#8f3a2c')}`,
}
type City = { id: string; name: Bi; gas: Bi; from: { v: string; y: Bi; k: number }; to: { v: string; y: Bi; k: number }; head: Bi; did: Bi[]; but: Bi; src: string[] }
const CITIES: City[] = [
  { id: 'beijing', name: { en: 'Beijing', ur: 'بیجنگ' }, gas: { en: 'yearly PM2.5, µg/m³', ur: 'سالانہ PM2.5، مائیکروگرام' }, from: { v: '89.5', y: { en: '2013', ur: '2013' }, k: 1 }, to: { v: '27.0', y: { en: '2025', ur: '2025' }, k: 0.3 },
    head: { en: 'From 58 heavy smog days a year to one.', ur: 'سال میں 58 شدید سموگ والے دنوں سے صرف ایک تک۔' },
    did: [{ en: 'Controlled coal boilers and gave homes cleaner fuel', ur: 'کوئلے کے بوائلر قابو کیے اور گھروں کو صاف ایندھن دیا' }, { en: 'Changed or moved heavy industry', ur: 'بھاری صنعت بدلی یا منتقل کی' }, { en: 'Tightened the rules on vehicle exhaust', ur: 'گاڑیوں کے دھوئیں کے قواعد سخت کیے' }],
    but: { en: 'Even 27 is above WHO’s yearly guideline of 5. The figures are the city’s own.', ur: '27 بھی عالمی ادارۂ صحت کی سالانہ حد 5 سے اوپر ہے۔ یہ اعداد شہر کے اپنے ہیں۔' }, src: ['beijing-2025', 'beijing-report', 'unep-beijing', 'who-2021'] },
  { id: 'krakow', name: { en: 'Kraków', ur: 'کراکوف' }, gas: { en: 'PM2.5, with 2010 as 100', ur: 'PM2.5، جہاں 2010 کو 100 مانا' }, from: { v: '100', y: { en: '2010', ur: '2010' }, k: 0.85 }, to: { v: '60', y: { en: '2021', ur: '2021' }, k: 0.42 },
    head: { en: 'The first Polish city to ban coal and wood fires at home.', ur: 'پولینڈ کا پہلا شہر جس نے گھروں میں کوئلہ اور لکڑی جلانا بند کیا۔' },
    did: [{ en: 'People campaigned first, and the city followed', ur: 'پہلے لوگوں نے مہم چلائی، پھر شہر نے قدم اٹھایا' }, { en: 'Helped pay to replace more than 25,000 heaters by 2019', ur: '2019 تک 25,000 سے زیادہ ہیٹر بدلنے میں مالی مدد دی' }, { en: 'Only then, in September 2019, banned solid fuel', ur: 'اس کے بعد ہی، ستمبر 2019 میں، ٹھوس ایندھن پر پابندی لگائی' }],
    but: { en: 'PM2.5 was still over the limit in 2021, and smoke drifts in from towns around it.', ur: '2021 میں PM2.5 پھر بھی حد سے اوپر تھا، اور آس پاس کے قصبوں سے دھواں آتا رہتا ہے۔' }, src: ['krakow-ban', 'krakow-city', 'krakow-ieep'] },
  { id: 'london', name: { en: 'London', ur: 'لندن' }, gas: { en: 'roadside NO₂ in the centre, with no ULEZ as 100', ur: 'مرکز میں سڑک کنارے NO₂، جہاں ULEZ کے بغیر 100' }, from: { v: '100', y: { en: 'without', ur: 'بغیر' }, k: 0.8 }, to: { v: '46', y: { en: 'with the ULEZ', ur: 'ULEZ کے ساتھ' }, k: 0.34 },
    head: { en: 'A daily charge for the dirtiest vehicles.', ur: 'سب سے زیادہ دھواں دینے والی گاڑیوں پر روزانہ چارج۔' },
    did: [{ en: 'Started small, in the centre, in 2019', ur: '2019 میں مرکز سے چھوٹا آغاز کیا' }, { en: 'Grew in 2021 and again in 2023', ur: '2021 میں اور پھر 2023 میں پھیلایا' }, { en: 'Paid some people to scrap old vehicles', ur: 'پرانی گاڑیاں ہٹانے کے لیے کچھ لوگوں کو رقم دی' }],
    but: { en: 'This is a gas from exhausts, not PM2.5, and the Mayor’s own estimate. In outer London the drop was smaller, 24%.', ur: 'یہ گاڑیوں کی گیس ہے، PM2.5 نہیں، اور میئر کا اپنا تخمینہ ہے۔ بیرونی لندن میں کمی کم رہی، 24%۔' }, src: ['london-year', 'tfl-factsheet', 'gbnews-scrappage'] },
]
const sky = (id: string) => `<rect x="-300" y="-300" width="1000" height="900" fill="#a5af4b"/><g transform="translate(-160 -20)">${[250, 180, 112].map((r, n) => ring(r, 11, 0.05, ['#cfd17a', '#f4e79a', '#fff7cf'][n], n)).join('')}</g>${dot(232, 44, 22, '#f0a63c')}${layer('M-300 176C-100 160 20 186 90 176S220 166 280 180 420 160 700 176V600H-300Z', '#90a53c')}${tree(24, 204, 60, '#4d6b2c')}${tree(262, 204, 72, '#4d6b2c')}${TOWN[id]}${layer('M-300 198C-100 188 40 206 120 200S230 194 300 202 460 194 700 200V600H-300Z', '#66792a')}${flower(40, 214, 7, '#e86a7c')}${flower(244, 216, 7, '#fff6e4')}`
function CityCard({ c }: { c: City }) {
  const { l } = useLang(), reduced = useReduced(), ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { once: true, amount: 0.45 }), [now, setNow] = useState(false)
  useEffect(() => { if (!seen) return; const id = setTimeout(() => setNow(true), 1300); return () => clearTimeout(id) }, [seen])
  const s = now ? c.to : c.from
  return (
    <div ref={ref} className="cty">
      <div className="cty-pic" style={{ ['--k' as string]: s.k }} aria-hidden="true" dir="ltr">
        <svg viewBox="0 0 280 240" preserveAspectRatio="xMidYMax slice" className="ks cut" data-run="1" dangerouslySetInnerHTML={{ __html: sky(c.id) }} />
        {['#c4b08b', '#a28b67', '#7f6a4e'].map((f, i) => <svg key={i} className="cty-smog" style={{ ['--n' as string]: i }} viewBox="0 0 280 240" preserveAspectRatio="none"><path d={`M0 ${14 + i * 4}Q30 ${2 + i * 6} 62 ${16 + i * 3}T132 ${12 + i * 5}T204 ${18 - i * 2}T280 ${10 + i * 4}V240H0Z`} fill={f} /></svg>)}
      </div>
      <div className="cty-say">
        <h3 className="display">{l(c.name)}</h3>
        <div className="cty-n" aria-live="polite"><AnimatePresence mode="popLayout" initial={false}><motion.b key={String(now)} className="num" dir="ltr" initial={{ rotateX: reduced ? 0 : -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: reduced ? 0 : 90, opacity: 0 }} transition={{ duration: 0.45 }}>{s.v}</motion.b></AnimatePresence><span>{l(c.gas)}</span></div>
        <div className="seg2" role="group">{[false, true].map((q) => <button key={String(q)} aria-pressed={now === q} onClick={() => setNow(q)}>{l((q ? c.to : c.from).y)}</button>)}</div>
        <p className="cty-h">{l(c.head)}</p>
        <ul className="ticks !mt-4">{c.did.map((d, i) => <li key={i}><Icon name="check" size={18} /><span>{l(d)}</span></li>)}</ul>
        <p className="cty-but"><b>{l({ en: 'The catch.', ur: 'مگر۔' })}</b> {l(c.but)}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">{c.src.map((x) => <SourceChip key={x} id={x} />)}</div>
      </div>
    </div>
  )
}

/* ------------------------------ what if ------------------------------ */
const CUTS: { t: Bi; f: number; src: string }[] = [{ t: { en: 'As in Kraków, 40% less', ur: 'کراکوف کی طرح، 40% کم' }, f: 0.4, src: 'krakow-ban' }, { t: { en: 'As in Beijing, 70% less', ur: 'بیجنگ کی طرح، 70% کم' }, f: 0.698, src: 'beijing-report' }]
function WhatIf() {
  const { l, t } = useLang(), [sel, setS] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict())), [c, setC] = useState(1)
  const D = DISTRICTS[sel], avg = D.v.slice(0, I26).reduce((a, b) => a + b, 0) / I26, then = avg * (1 - CUTS[c].f), hi = Math.max(...DISTRICTS.map((d) => d.v.slice(0, I26).reduce((a, b) => a + b, 0) / I26))
  const bar = (v: number, k: Bi, now: boolean) => { const b = bandOf(v); return <div className="wi-b" data-now={now}><i style={{ height: `${Math.max(9, (v / hi) * 100)}%`, background: b.color }}><Glyph i={b.i} size={34} /></i><b className="num" dir="ltr">{now ? '' : '≈ '}{Math.round(v)}</b><span>{l(k)}</span><span className="sr-only">{t(BANDS[b.i].nameKey)}</span></div> }
  return (
    <div className="wi">
      <div className="wi-ask">
        <DistrictSelect id="wi-d" sel={sel} onSel={(i) => { setS(i); saveDistrict(DISTRICTS[i].id) }} label={{ en: 'District', ur: 'ضلع' }} />
        <div className="mt-4 grid gap-2">{CUTS.map((q, i) => <button key={i} className="who" aria-pressed={c === i} onClick={() => setC(i)}><Icon name="down" size={22} /><span>{l(q.t)}</span></button>)}</div>
        <p className="mt-5">{l({ en: `The same cut would take ${D.en} from ${Math.round(avg)} to about ${Math.round(then)} µg/m³ a year. The World Health Organization’s first step is 35, and its guideline is 5.`, ur: `اتنی ہی کمی ${D.ur} کو سالانہ ${Math.round(avg)} سے تقریباً ${Math.round(then)} مائیکروگرام پر لے آئے گی۔ عالمی ادارۂ صحت کا پہلا درجہ 35 ہے اور رہنما حد 5۔` })}</p>
        <p className="desk-note">{l({ en: 'This is arithmetic, not a forecast. Those cuts took each city more than ten years, with other causes and other budgets.', ur: 'یہ سادہ حساب ہے، پیش گوئی نہیں۔ ان شہروں کو یہ کمی لانے میں دس سال سے زیادہ لگے، اور ان کی وجوہات اور بجٹ مختلف تھے۔' })}</p>
        <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="paqi-data" /><SourceChip id={CUTS[c].src} /><SourceChip id="who-ambient" /></div>
      </div>
      <div className="wi-c">{bar(avg, { en: '2025, on record', ur: '2025، ریکارڈ پر' }, true)}{bar(then, { en: 'what if', ur: 'اگر ایسا ہو' }, false)}</div>
    </div>
  )
}

/* ------------------------------ rights ------------------------------ */
const FINES: { icon: IconName; t: Bi; v: string; src?: string }[] = [
  { icon: 'fire', t: { en: 'Burning garbage', ur: 'کچرا جلانا' }, v: 'Rs 5,000 – 10,000' },
  { icon: 'truck', t: { en: 'A smoking vehicle', ur: 'دھواں دیتی گاڑی' }, v: 'Rs 2,000 – 4,000' },
  { icon: 'kiln', t: { en: 'A kiln with no zigzag', ur: 'زگ زیگ کے بغیر بھٹہ' }, v: 'Rs 100,000 – 500,000' },
  { icon: 'factory', t: { en: 'Banned fuel in a factory', ur: 'فیکٹری میں ممنوعہ ایندھن' }, v: 'Rs 100,000 – 1,000,000' },
]
const CASES: { t: Bi; n: number }[] = [{ t: { en: 'smoking vehicles', ur: 'دھواں دیتی گاڑیاں' }, n: 53051 }, { t: { en: 'brick kilns', ur: 'اینٹوں کے بھٹے' }, n: 2077 }, { t: { en: 'industry', ur: 'صنعت' }, n: 1391 }, { t: { en: 'crop fires', ur: 'فصلوں کی آگ' }, n: 1284 }]
function Rights() {
  const { l } = useLang(), ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { once: true, amount: 0.3 })
  return (
    <div ref={ref} className="rgt" data-seen={seen}>
      <div className="scroll"><i className="scroll-r" aria-hidden="true" /><div className="scroll-p"><p className="mono">{l({ en: 'Constitution of Pakistan, Article 9A', ur: 'آئینِ پاکستان، آرٹیکل 9A' })}</p><p className="display">{l({ en: '“Every person shall be entitled to a clean, healthy and sustainable environment.”', ur: '"ہر شخص صاف، صحت مند اور پائیدار ماحول کا حقدار ہوگا۔"' })}</p><p>{l({ en: 'Added by the 26th Amendment in October 2024, among the fundamental rights.', ur: 'اکتوبر 2024 میں 26ویں ترمیم کے ذریعے بنیادی حقوق میں شامل ہوا۔ یہ ترجمہ ہمارا ہے۔' })}</p><SourceChip id="article-9a" /></div><i className="scroll-r" aria-hidden="true" /></div>
      <div className="rgt-2">
        <div className="panel p-5 sm:p-7"><h3 className="display text-[1.5rem]">{l({ en: 'What breaking the smog rules costs', ur: 'سموگ کے قواعد توڑنے کی قیمت' })}</h3>{!CHECKED.fines && <p className="mt-3"><span className="chip sample">{l({ en: 'These amounts are being checked', ur: 'یہ رقمیں ابھی جانچی جا رہی ہیں' })}</span></p>}<ul className="fin">{FINES.map((f) => <li key={f.v}><Icon name={f.icon} size={24} /><span>{l(f.t)}</span><b dir="ltr">{f.v}</b></li>)}</ul><p className="desk-note">{l({ en: 'As reported in June 2023, when the rules came in. They cover all of Punjab. Amounts may have changed.', ur: 'جون 2023 کی خبر کے مطابق، جب قواعد آئے۔ یہ پورے پنجاب پر لاگو ہیں۔ رقم بدل چکی ہو سکتی ہے۔' })}</p><div className="mt-3"><SourceChip id="tribune-fines" /></div></div>
        <div className="panel p-5 sm:p-7"><h3 className="display text-[1.5rem]">{l({ en: 'Who the police stopped in 2025', ur: '2025 میں پولیس نے کسے روکا' })}</h3><ul className="cas">{CASES.map((c) => <li key={c.n}><span>{l(c.t)}</span><i aria-hidden="true"><i style={{ ['--w' as string]: c.n / 53051 }} /></i><b dir="ltr">{c.n.toLocaleString('en-GB')}</b></li>)}</ul><p className="desk-note">{l({ en: 'Violations recorded by Punjab Police from the start of the year to early November 2025. It shows where they looked, not how much smoke each made.', ur: 'سال کے آغاز سے نومبر 2025 کے شروع تک پنجاب پولیس کی درج خلاف ورزیاں۔ یہ بتاتا ہے کہ انہوں نے کہاں دیکھا، یہ نہیں کہ کس نے کتنا دھواں دیا۔' })}</p><div className="mt-3"><SourceChip id="dawn-cases" /></div></div>
      </div>
    </div>
  )
}

/** IT HAS BEEN DONE: three cities, the same cut at home, and what the law already says. */
export default function Fixes() {
  useClarityRange(0.45, 1)
  return (
    <>
      <PageHead kind="fix" title={{ en: 'It has been done.', ur: 'یہ ہو چکا ہے۔' }} desc={{ en: 'Three cities that had air people gave up on, what they did about it, and what the law here already promises you.', ur: 'تین شہر جن کی ہوا سے لوگ مایوس ہو چکے تھے، انہوں نے کیا کیا، اور یہاں کا قانون آپ سے پہلے ہی کیا وعدہ کرتا ہے۔' }} tabs={<Contents items={[{ id: 'cities', t: { en: 'Three cities', ur: 'تین شہر' } }, { id: 'whatif', t: { en: 'What if here?', ur: 'اگر یہاں ہو؟' } }, { id: 'rights', t: { en: 'Your right', ur: 'آپ کا حق' } }]} />} />
      <Later>
        <Sheet id="cities"><Reveal><SectionHead title={{ en: 'Watch the smoke come down.', ur: 'دھواں اترتا دیکھیں۔' }} body={{ en: 'None of them did it with one rule or in one year.', ur: 'کسی نے بھی یہ ایک قاعدے یا ایک سال میں نہیں کیا۔' }} /></Reveal><div className="ctys">{CITIES.map((c) => <CityCard key={c.id} c={c} />)}</div></Sheet>
        <Sheet id="whatif"><Reveal><SectionHead title={{ en: 'The same cut, where you live.', ur: 'اتنی ہی کمی، آپ کے ضلع میں۔' }} /></Reveal><WhatIf /></Sheet>
        <Sheet id="rights"><Reveal><SectionHead title={{ en: 'Clean air is already your right.', ur: 'صاف ہوا پہلے ہی آپ کا حق ہے۔' }} /></Reveal><Rights /></Sheet>
        <NextPage to="/ulez" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'What would a ULEZ do here?', ur: 'یہاں ULEZ کیا کرے گا؟' }} />
      </Later>
    </>
  )
}
