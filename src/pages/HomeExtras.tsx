import { CHECKED } from '../review'
import { motion } from 'framer-motion'
import { Sheet } from '../components/Sheet'
import { useLang, type Bi } from '../i18n'
import { Reveal, SETTLE, useReduced } from '../motion'
import { Accordion, Icon, SectionHead, type IconName } from '../components/Bits'
import { EVENTS } from '../data/events'
import { SOURCES } from '../data/sources'
import { STATS } from '../data/aq'
import { SourceChip } from '../components/Bits'

const ROAD: { done: boolean; t: Bi }[] = [
  { done: true, t: { en: 'A new name and look', ur: 'نیا نام اور نیا انداز' } },
  { done: true, t: { en: 'Story pages', ur: 'کہانی کے صفحات' } },
  { done: true, t: { en: 'Real air quality data connected', ur: 'اصل فضائی ڈیٹا منسلک' } },
  { done: true, t: { en: 'All 36 districts of Punjab', ur: 'پنجاب کے تمام 36 اضلاع' } },
  { done: false, t: { en: 'The other provinces', ur: 'دوسرے صوبے' } },
  { done: false, t: { en: 'Scheduled fetch of real data', ur: 'اصل ڈیٹا کی طے شدہ وصولی' } },
  { done: false, t: { en: 'Cookie-free view counter', ur: 'کوکی کے بغیر ملاحظہ شمار' } },
]

export function DataStatus() {
  const { l, lang } = useLang()
  const reduced = useReduced()
  const done = ROAD.filter((r) => r.done).length
  const nSources = new Set(EVENTS.map((e) => e.source)).size
  return (
    <Sheet world="protect" tone={1}>
      <Reveal>
        <SectionHead title={{ en: 'What is real here, and what is not.', ur: 'یہاں کیا اصلی ہے اور کیا نہیں۔' }} />
      </Reveal>
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <div className="panel sheet h-full py-7 ps-[clamp(2.6rem,6vw,4.5rem)] pe-6 sm:pe-9">
            <dl className="grid gap-6">
              <div>
                <dt className="mono">{l({ en: 'Real days in the Lahore record', ur: 'لاہور کے ریکارڈ میں اصل دن' })}</dt>
                <dd className="num mt-1 text-[clamp(3.6rem,10vw,6rem)]" dir="ltr">{STATS.complete.toLocaleString('en-GB')}</dd>
                <dd className="mt-1 flex flex-wrap items-center gap-2 text-[0.95rem]">{l({ en: 'U.S. Consulate Lahore, May 2019 to Feb 2025, preliminary', ur: 'امریکی قونصل خانہ لاہور، مئی 2019 تا فروری 2025، ابتدائی' })}<SourceChip id="airnow-lahore" /></dd>
              </div>
              <div>
                <dt className="mono">{l({ en: 'District days on the Punjab map', ur: 'پنجاب کے نقشے پر ضلعی دن' })}</dt>
                <dd className="num mt-1 text-[clamp(2.4rem,6vw,3.6rem)]" dir="ltr">25,272</dd>
                <dd className="mt-1 flex flex-wrap items-center gap-2 text-[0.95rem]">{l({ en: '43% measured, 57% estimated by PAQI and marked as such', ur: '43% ناپے گئے، 57% PAQI کا تخمینہ، اور اسی طرح نشان زد' })}<SourceChip id="paqi-data" /></dd>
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
                {!CHECKED.fines && <><span className="chip sample">{l({ en: 'Being checked', ur: 'جانچ جاری' })}</span>
                <span className="text-[0.95rem]">{l({ en: 'the 2023 fine amounts on the Fixes page', ur: 'حل کے صفحے پر 2023 کے جرمانوں کی رقم' })}</span></>}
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
    </Sheet>
  )
}

const FAQ: { q: Bi; a: Bi }[] = [
  { q: { en: 'Is this today’s air?', ur: 'کیا یہ آج کی ہوا ہے؟' }, a: { en: 'The map ends on 3 December 2026. For right now and the next three days, open “Now and next” on the Punjab page. That part is a model estimate, not a monitor.', ur: 'نقشہ 3 دسمبر 2026 پر ختم ہوتا ہے۔ ابھی اور اگلے تین دن کے لیے پنجاب کے صفحے پر "ابھی اور آگے" کھولیں۔ وہ حصہ ماڈل کا تخمینہ ہے، مانیٹر نہیں۔' } },
  { q: { en: 'When will my province be here?', ur: 'میرا صوبہ کب آئے گا؟' }, a: { en: 'Punjab is first. The map was built so other provinces can be added the same way, and they come next.', ur: 'پہلے پنجاب۔ نقشہ اس طرح بنایا گیا ہے کہ دوسرے صوبے اسی طریقے سے شامل ہو سکیں، اور وہ اگلے ہیں۔' } },
  { q: { en: 'Why does the Lahore record stop in February 2025?', ur: 'لاہور کا ریکارڈ فروری 2025 میں کیوں رکتا ہے؟' }, a: { en: 'The U.S. Consulate monitor stopped reporting to AirNow then. The Punjab map goes on to December 2026 with PAQI data, but the two read Lahore very differently, so we never join them.', ur: 'تب امریکی قونصل خانے کے مانیٹر نے AirNow کو رپورٹ کرنا بند کر دیا۔ پنجاب کا نقشہ PAQI کے ڈیٹا کے ساتھ دسمبر 2026 تک جاتا ہے، مگر دونوں لاہور کو بہت مختلف پڑھتے ہیں، اس لیے ہم انہیں کبھی نہیں جوڑتے۔' } },
  { q: { en: 'Where does the data come from?', ur: 'ڈیٹا کہاں سے آتا ہے؟' }, a: { en: 'Two places. The Punjab map uses the Pakistan Air Quality Initiative’s open data. Lahore’s long record uses hourly PM2.5 from the U.S. Department of State monitor at the U.S. Consulate in Lahore, published by EPA AirNow. We use a quality-checked daily file built from that archive. AirNow data are preliminary, so we say so wherever they appear.', ur: 'دو جگہوں سے۔ پنجاب کا نقشہ پاکستان ایئر کوالٹی انیشی ایٹو کا کھلا ڈیٹا استعمال کرتا ہے۔ لاہور کا طویل ریکارڈ لاہور میں امریکی قونصل خانے پر امریکی محکمۂ خارجہ کے مانیٹر کا گھنٹہ وار PM2.5، جسے EPA AirNow شائع کرتا ہے۔ ہم اس آرکائیو سے بنی جانچی ہوئی روزانہ فائل استعمال کرتے ہیں۔ AirNow کا ڈیٹا ابتدائی ہے، اس لیے جہاں بھی آئے ہم یہ بتاتے ہیں۔' } },
  { q: { en: 'Are the policy events real?', ur: 'کیا پالیسی کے واقعات اصلی ہیں؟' }, a: { en: 'Yes. Each event on the record page comes from a news report and links to it, with the date we read it. They run from 2023 to December 2026.', ur: 'جی ہاں۔ ریکارڈ کے صفحے پر ہر واقعہ ایک خبری رپورٹ سے ہے اور اس کا لنک موجود ہے، ساتھ ہمارے پڑھنے کی تاریخ بھی۔ یہ 2023 سے دسمبر 2026 تک ہیں۔' } },
  { q: { en: 'Can I use this in class?', ur: 'کیا میں اسے کلاس میں استعمال کر سکتا ہوں؟' }, a: { en: 'Yes. The classroom page has three discussion questions, a timer, a sorting activity and a printable worksheet.', ur: 'جی ہاں۔ کلاس روم کے صفحے پر تین مباحثے کے سوالات، ٹائمر، چھانٹنے کی سرگرمی اور پرنٹ کے قابل ورک شیٹ ہے۔' } },
]

export function Faq() {
  const { l } = useLang()
  return (
    <Sheet world="about" tone={0}>
      <Reveal>
        <SectionHead title={{ en: 'Short answers.', ur: 'مختصر جوابات۔' }} />
      </Reveal>
      <Reveal>
        <Accordion items={FAQ} />
      </Reveal>
    </Sheet>
  )
}
