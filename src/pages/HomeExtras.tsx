import { motion } from 'framer-motion'
import { useLang, type Bi } from '../i18n'
import { Reveal, SETTLE, useReduced } from '../motion'
import { Accordion, Icon, SectionHead, type IconName } from '../components/Bits'
import { EVENTS } from '../data/events'
import { SOURCES } from '../data/sources'
import { STATS } from '../data/aq'
import { SourceChip } from '../components/Bits'

const STEPS: { icon: IconName; t: Bi; d: Bi }[] = [
  { icon: 'spark', t: { en: 'Read one day', ur: 'ایک دن پڑھیں' }, d: { en: 'See the last full day on record, look up any other day, and read what its band means in plain words.', ur: 'ریکارڈ کا آخری مکمل دن دیکھیں، کوئی اور دن تلاش کریں، اور اس کے درجے کا سادہ مطلب پڑھیں۔' } },
  { icon: 'book', t: { en: 'Follow the line', ur: 'لکیر کے ساتھ چلیں' }, d: { en: 'Scroll the long record and see policies appear where they began.', ur: 'طویل ریکارڈ کو اسکرول کریں اور دیکھیں کہ پالیسیاں وہیں ظاہر ہوتی ہیں جہاں سے شروع ہوئیں۔' } },
  { icon: 'hammer', t: { en: 'Ask what could change', ur: 'پوچھیں کیا بدل سکتا ہے' }, d: { en: 'Try the ULEZ explainer and design a charge for Lahore yourself.', ur: 'ULEZ کی وضاحت آزمائیں اور خود لاہور کے لیے ایک چارج ڈیزائن کریں۔' } },
]

export function HowTo() {
  const { l } = useLang()
  return (
    <section className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <SectionHead n={l({ en: 'Entry 03 · How to read this site', ur: 'اندراج 03 · اس سائٹ کو کیسے پڑھیں' })} title={{ en: 'Three moves, no jargon.', ur: 'تین قدم، مشکل الفاظ کے بغیر۔' }} />
      </Reveal>
      <div className="grid gap-5 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <Reveal key={i} delay={i * 0.1}>
            <div className="panel h-full p-6">
              <div className="flex items-start justify-between">
                <span className="step-no" aria-hidden="true">
                  0{i + 1}
                </span>
                <span className="inline-grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-[var(--color-ink)]">
                  <Icon name={s.icon} size={22} />
                </span>
              </div>
              <h3 className="display mt-6 text-[1.6rem]">{l(s.t)}</h3>
              <p className="mt-2 text-[1rem]">{l(s.d)}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const ROAD: { done: boolean; t: Bi }[] = [
  { done: true, t: { en: 'Design and motion foundation', ur: 'ڈیزائن اور حرکت کی بنیاد' } },
  { done: true, t: { en: 'Story pages', ur: 'کہانی کے صفحات' } },
  { done: true, t: { en: 'Real air quality data connected', ur: 'اصل فضائی ڈیٹا منسلک' } },
  { done: false, t: { en: 'Scheduled fetch of real data', ur: 'اصل ڈیٹا کی طے شدہ وصولی' } },
  { done: false, t: { en: 'Cookie-free view counter', ur: 'کوکی کے بغیر ملاحظہ شمار' } },
]

export function DataStatus() {
  const { l, lang } = useLang()
  const reduced = useReduced()
  const done = ROAD.filter((r) => r.done).length
  const nSources = new Set(EVENTS.map((e) => e.source)).size
  return (
    <section className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <SectionHead n={l({ en: 'Entry 04 · The honest part', ur: 'اندراج 04 · دیانت داری کا حصہ' })} title={{ en: 'What is real here, and what is not.', ur: 'یہاں کیا اصلی ہے اور کیا نہیں۔' }} />
      </Reveal>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <div className="panel sheet h-full py-7 ps-[clamp(2.6rem,6vw,4.5rem)] pe-6 sm:pe-9">
            <dl className="grid gap-6">
              <div>
                <dt className="mono">{l({ en: 'Real days of PM2.5 data on this site', ur: 'اس سائٹ پر PM2.5 ڈیٹا کے اصل دن' })}</dt>
                <dd className="num mt-1 text-[clamp(3.6rem,10vw,6rem)]" dir="ltr">{STATS.complete.toLocaleString('en-GB')}</dd>
                <dd className="mt-1 flex flex-wrap items-center gap-2 text-[0.95rem]">{l({ en: 'U.S. Consulate Lahore, May 2019 to Feb 2025, preliminary', ur: 'امریکی قونصل خانہ لاہور، مئی 2019 تا فروری 2025، ابتدائی' })}<SourceChip id="airnow-lahore" /></dd>
              </div>
              <div>
                <dt className="mono">{l({ en: 'Sourced facts', ur: 'ماخذ والے حقائق' })}</dt>
                <dd className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="num text-[clamp(2.4rem,6vw,3.6rem)]">{EVENTS.length}</span>
                  <span className="max-w-[28ch] text-[0.98rem]">
                    {lang === 'en' ? `policy events from ${nSources} news reports, out of ${Object.keys(SOURCES).length} sources in all` : `پالیسی واقعات، ${nSources} خبری رپورٹوں سے، کل ${Object.keys(SOURCES).length} ماخذ میں سے`}
                  </span>
                </dd>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="chip sample">{l({ en: 'Draft', ur: 'مسودہ' })}</span>
                <span className="text-[0.95rem]">{l({ en: 'only the essay figures in the ULEZ calculator, until the author checks them', ur: 'صرف ULEZ کیلکولیٹر میں مضمون کے اعداد، جب تک مصنف انہیں جانچ نہ لے' })}</span>
                <span className="chip sourced !flex">
                  <Icon name="check" size={13} />
                  {l({ en: 'Sourced', ur: 'ماخذ والا' })}
                </span>
                <span className="text-[0.95rem]">{l({ en: 'air data, policy events, bands and London rules, each with a link', ur: 'فضائی ڈیٹا، پالیسی واقعات، درجے اور لندن کے قواعد، ہر ایک کے لنک کے ساتھ' })}</span>
              </div>
            </dl>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="panel h-full p-7">
            <p className="mono">{l({ en: 'Roadmap', ur: 'آگے کا نقشہ' })}</p>
            <div className="meter mt-3" role="progressbar" aria-valuemin={0} aria-valuemax={ROAD.length} aria-valuenow={done}>
              <motion.i initial={{ scaleX: reduced ? done / ROAD.length : 0 }} whileInView={{ scaleX: done / ROAD.length }} viewport={{ once: true }} transition={{ duration: 1.6, ease: SETTLE, delay: 0.3 }} />
            </div>
            <ol className="mt-6 grid list-none gap-3 p-0">
              {ROAD.map((r, i) => (
                <motion.li key={i} className="flex items-center gap-3" initial={{ opacity: 0, x: reduced ? 0 : -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.1, duration: 0.7, ease: SETTLE }}>
                  <span className={`inline-grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px] border-[var(--color-ink)] ${r.done ? 'bg-[var(--color-ink)] text-[var(--color-pearl)]' : ''}`}>{r.done ? <Icon name="check" size={15} /> : <span className="h-2 w-2 rounded-full border border-[var(--color-ink)]" />}</span>
                  <span className={r.done ? '' : 'opacity-80'}>{l(r.t)}</span>
                  <span className="sr-only">{r.done ? l({ en: 'done', ur: 'مکمل' }) : l({ en: 'not yet', ur: 'ابھی نہیں' })}</span>
                </motion.li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

const FAQ: { q: Bi; a: Bi }[] = [
  { q: { en: 'Why does the data stop in February 2025?', ur: 'ڈیٹا فروری 2025 میں کیوں رک جاتا ہے؟' }, a: { en: 'The U.S. Consulate monitor stopped reporting to AirNow then. We would rather stop where the record stops than fill in months we cannot check.', ur: 'تب امریکی قونصل خانے کے مانیٹر نے AirNow کو رپورٹ کرنا بند کر دیا۔ ہم ایسے مہینے بھرنے کے بجائے وہیں رکنا پسند کرتے ہیں جہاں ریکارڈ رکتا ہے۔' } },
  { q: { en: 'Where does the data come from?', ur: 'ڈیٹا کہاں سے آتا ہے؟' }, a: { en: 'Hourly PM2.5 from the U.S. Department of State monitor at the U.S. Consulate in Lahore, published by EPA AirNow. We use a quality-checked daily file built from that archive. AirNow data are preliminary, so we say so wherever they appear.', ur: 'لاہور میں امریکی قونصل خانے پر امریکی محکمۂ خارجہ کے مانیٹر کا گھنٹہ وار PM2.5، جسے EPA AirNow شائع کرتا ہے۔ ہم اس آرکائیو سے بنی جانچی ہوئی روزانہ فائل استعمال کرتے ہیں۔ AirNow کا ڈیٹا ابتدائی ہے، اس لیے جہاں بھی آئے ہم یہ بتاتے ہیں۔' } },
  { q: { en: 'Are the policy events real?', ur: 'کیا پالیسی کے واقعات اصلی ہیں؟' }, a: { en: 'Yes. Each event on the record page comes from a news report and links to it, with the date we read it. They cover the smog seasons of 2023 and 2024.', ur: 'جی ہاں۔ ریکارڈ کے صفحے پر ہر واقعہ ایک خبری رپورٹ سے ہے اور اس کا لنک موجود ہے، ساتھ ہمارے پڑھنے کی تاریخ بھی۔ یہ 2023 اور 2024 کے سموگ کے موسموں کا احاطہ کرتے ہیں۔' } },
  { q: { en: 'Can I use this in class?', ur: 'کیا میں اسے کلاس میں استعمال کر سکتا ہوں؟' }, a: { en: 'Yes. The classroom page has three discussion questions, a timer, a sorting activity and a printable worksheet.', ur: 'جی ہاں۔ کلاس روم کے صفحے پر تین مباحثے کے سوالات، ٹائمر، چھانٹنے کی سرگرمی اور پرنٹ کے قابل ورک شیٹ ہے۔' } },
]

export function Faq() {
  const { l } = useLang()
  return (
    <section className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <SectionHead n={l({ en: 'Entry 06 · Questions', ur: 'اندراج 06 · سوالات' })} title={{ en: 'Short answers.', ur: 'مختصر جوابات۔' }} />
      </Reveal>
      <Reveal>
        <Accordion items={FAQ} />
      </Reveal>
    </section>
  )
}
