import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'ur'

const en = {
  'site.name': 'Lahore Air Ledger',
  'skip': 'Skip to content',
  'nav.home': 'Home',
  'nav.ledger': 'The record',
  'nav.ulez': 'ULEZ',
  'nav.classroom': 'Classroom',
  'nav.about': 'About',
  'nav.menu': 'Menu',
  'nav.close': 'Close',
  'breath.label': 'Hold your breath',
  'breath.on': 'Motion paused',
  'breath.off': 'Pause motion',
  'gauge.label': 'Page clarity (visual only)',
  'sample.short': 'Sample',
  'hero.eyebrow': 'Entry 00 · Prologue',
  'hero.title': 'The air has a record. Scroll to read it.',
  'hero.sub': "Lahore's air quality over time, set beside the policies the city tried.",
  'hero.cta': 'Start with the last day on record',
  'hero.cue': 'Scroll',
  'today.eyebrow': 'Entry 01 · The last full day on record',
  'today.title': 'One day, in one number.',
  'today.index': 'Daily mean PM2.5, µg/m³',
  'today.sample': 'Real · preliminary data',
  'today.fetched': 'Fetched 25 Nov 2026',
  'today.source': 'U.S. Consulate Lahore monitor, via EPA AirNow',
  'today.last24': 'Hour by hour that day',
  'today.scale': 'µg/m³ · 24-hour',
  'ladder.title': 'The six bands',
  'ladder.note': 'U.S. AQI bands for 24-hour PM2.5, using EPA\'s 2024 breakpoints. Each band has a shape, a pattern and a name, so colour is never needed.',
  'band.0.name': 'Good',
  'band.1.name': 'Moderate',
  'band.2.name': 'Unhealthy for sensitive groups',
  'band.3.name': 'Unhealthy',
  'band.4.name': 'Very unhealthy',
  'band.5.name': 'Hazardous',
  'band.0.say': 'It\'s a great day to be active outside.',
  'band.1.say': 'Most people are fine. Unusually sensitive people should think about less long or intense activity outside.',
  'band.2.say': 'Sensitive groups, such as children, teenagers, older adults and people with asthma, should cut down long or intense activity outside.',
  'band.3.say': 'Sensitive groups should avoid long or intense activity outside. Everyone else should cut down and take more breaks.',
  'band.4.say': 'Sensitive groups should avoid all physical activity outdoors. Everyone else should avoid long or intense activity.',
  'band.5.say': 'Everyone should avoid all physical activity outdoors.',
  'ledger.eyebrow': 'Entry 02 · The long record',
  'ledger.title': 'Six years of air, on one line.',
  'ledger.body': 'Each point is one month\'s average PM2.5 at the U.S. Consulate monitor. Scroll and the line draws itself, with real policy events marked where they happened.',
  'chart.sample': 'Monthly mean PM2.5, µg/m³',
  'chart.gap': 'No data',
  'chart.gapNote': 'Gaps are shown as gaps. We never fill them in.',
  'chart.marker': 'Policy event',
  'chart.year': 'Year',
  'chart.value': 'Monthly mean',
  'portals.eyebrow': 'Entry 05 · Read on',
  'portal.ledger.title': 'The long record',
  'portal.ledger.desc': 'Air quality over time with policy events marked.',
  'portal.ulez.title': 'What would a ULEZ do here?',
  'portal.ulez.desc': 'A plain-language look at a London-style pollution charge in Lahore.',
  'portal.classroom.title': 'In the classroom',
  'portal.classroom.desc': 'Three discussion questions and a short activity.',
  'portal.open': 'Open',
  'closing.title': 'Read the record. Then ask what could change it.',
  'footer.rule': 'Every real number on this site shows its source and the date it was fetched. Air quality data from AirNow are preliminary, and gaps are shown as gaps.',
  'footer.phase': 'Phase 2 · design and motion foundation',
  'stub.soon': 'This page arrives in Phase 3.',
  'stub.back': 'Back to home',
  'stub.ledger': 'A long-term chart with policy events marked, animated as you scroll.',
  'stub.ulez': 'Written for a 15-year-old reader, based on an Economics Extended Essay.',
  'stub.classroom': 'A classroom activity with three discussion questions.',
  'about.title': 'About this site',
  'about.p1': 'Lahore Air Ledger puts Lahore\'s air quality next to the policies the city used, such as school closures, smog lockdowns and traffic rules.',
  'about.p2': 'It also explains, in plain language, what a London ULEZ-style pollution charge could do in Lahore.',
  'about.p3': 'No number is invented. Sample data is always labelled until real data replaces it.',
} as const

type Key = keyof typeof en

const ur: Record<Key, string> = {
  'site.name': 'لاہور ایئر لیجر',
  'skip': 'مواد پر جائیں',
  'nav.home': 'ہوم',
  'nav.ledger': 'ریکارڈ',
  'nav.ulez': 'ULEZ',
  'nav.classroom': 'کلاس روم',
  'nav.about': 'تعارف',
  'nav.menu': 'مینو',
  'nav.close': 'بند کریں',
  'breath.label': 'سانس روکیں',
  'breath.on': 'حرکت رکی ہوئی ہے',
  'breath.off': 'حرکت روکیں',
  'gauge.label': 'صفحے کی صفائی (صرف بصری)',
  'sample.short': 'نمونہ',
  'hero.eyebrow': 'اندراج 00 · تمہید',
  'hero.title': 'ہوا کا بھی ایک ریکارڈ ہوتا ہے۔ پڑھنے کے لیے نیچے جائیں۔',
  'hero.sub': 'وقت کے ساتھ لاہور کی فضائی کوالٹی، ان پالیسیوں کے ساتھ جو شہر نے آزمائیں۔',
  'hero.cta': 'ریکارڈ کے آخری دن سے شروع کریں',
  'hero.cue': 'نیچے جائیں',
  'today.eyebrow': 'اندراج 01 · ریکارڈ کا آخری مکمل دن',
  'today.title': 'ایک دن، ایک عدد میں۔',
  'today.index': 'روزانہ اوسط PM2.5، مائیکروگرام فی مکعب میٹر',
  'today.sample': 'اصلی · ابتدائی ڈیٹا',
  'today.fetched': 'حاصل کیا گیا 25 نومبر 2026',
  'today.source': 'امریکی قونصل خانہ لاہور کا مانیٹر، EPA AirNow کے ذریعے',
  'today.last24': 'اس دن گھنٹہ بہ گھنٹہ',
  'today.scale': 'مائیکروگرام · 24 گھنٹے',
  'ladder.title': 'چھ درجے',
  'ladder.note': '24 گھنٹے کے PM2.5 کے لیے امریکی AQI درجے، EPA کے 2024 کے حدود کے مطابق۔ ہر درجے کی ایک شکل، نمونہ اور نام ہے، اس لیے رنگ کی ضرورت نہیں۔',
  'band.0.name': 'اچھا',
  'band.1.name': 'معتدل',
  'band.2.name': 'حساس افراد کے لیے غیر صحت بخش',
  'band.3.name': 'غیر صحت بخش',
  'band.4.name': 'انتہائی غیر صحت بخش',
  'band.5.name': 'خطرناک',
  'band.0.say': 'باہر سرگرم رہنے کے لیے اچھا دن ہے۔',
  'band.1.say': 'زیادہ تر لوگ ٹھیک ہیں۔ غیر معمولی حساس افراد باہر طویل یا سخت سرگرمی کم کرنے پر غور کریں۔',
  'band.2.say': 'حساس افراد، جیسے بچے، نوجوان، بزرگ اور دمے کے مریض، باہر طویل یا سخت سرگرمی کم کریں۔',
  'band.3.say': 'حساس افراد باہر طویل یا سخت سرگرمی سے بچیں۔ باقی سب اسے کم کریں اور زیادہ وقفے لیں۔',
  'band.4.say': 'حساس افراد باہر ہر جسمانی سرگرمی سے بچیں۔ باقی سب طویل یا سخت سرگرمی سے بچیں۔',
  'band.5.say': 'سب باہر ہر جسمانی سرگرمی سے بچیں۔',
  'ledger.eyebrow': 'اندراج 02 · طویل ریکارڈ',
  'ledger.title': 'چھ برس کی ہوا، ایک لکیر پر۔',
  'ledger.body': 'ہر نقطہ امریکی قونصل خانے کے مانیٹر پر ایک مہینے کا اوسط PM2.5 ہے۔ نیچے جائیں تو لکیر خود بنتی ہے، اور اصل پالیسی واقعات وہیں نشان زد ہیں جہاں وہ ہوئے۔',
  'chart.sample': 'ماہانہ اوسط PM2.5، مائیکروگرام فی مکعب میٹر',
  'chart.gap': 'ڈیٹا موجود نہیں',
  'chart.gapNote': 'خالی جگہیں خالی ہی دکھائی جاتی ہیں۔ ہم انہیں کبھی پُر نہیں کرتے۔',
  'chart.marker': 'پالیسی واقعہ',
  'chart.year': 'سال',
  'chart.value': 'ماہانہ اوسط',
  'portals.eyebrow': 'اندراج 05 · آگے پڑھیں',
  'portal.ledger.title': 'طویل ریکارڈ',
  'portal.ledger.desc': 'وقت کے ساتھ فضائی کوالٹی، پالیسی کے واقعات کے نشانات کے ساتھ۔',
  'portal.ulez.title': 'یہاں ULEZ کیا کر سکتا ہے؟',
  'portal.ulez.desc': 'لندن جیسے آلودگی چارج کا لاہور کے لیے سادہ زبان میں جائزہ۔',
  'portal.classroom.title': 'کلاس روم میں',
  'portal.classroom.desc': 'تین مباحثے کے سوالات اور ایک مختصر سرگرمی۔',
  'portal.open': 'کھولیں',
  'closing.title': 'ریکارڈ پڑھیں۔ پھر پوچھیں کہ کیا بدل سکتا ہے۔',
  'footer.rule': 'اس سائٹ پر ہر اصل عدد کے ساتھ اس کا ماخذ اور حاصل کرنے کی تاریخ دکھائی جاتی ہے۔ AirNow کا فضائی ڈیٹا ابتدائی ہے، اور خلا کو خلا ہی دکھایا جاتا ہے۔',
  'footer.phase': 'مرحلہ 2 · ڈیزائن اور حرکت کی بنیاد',
  'stub.soon': 'یہ صفحہ تیسرے مرحلے میں آئے گا۔',
  'stub.back': 'ہوم پر واپس',
  'stub.ledger': 'پالیسی کے واقعات کے نشانات کے ساتھ طویل مدتی چارٹ، جو اسکرول کے ساتھ متحرک ہوتا ہے۔',
  'stub.ulez': '15 سالہ قاری کے لیے لکھا گیا، معاشیات کے ایکسٹینڈڈ ایسے پر مبنی۔',
  'stub.classroom': 'تین مباحثے کے سوالات کے ساتھ کلاس روم کی سرگرمی۔',
  'about.title': 'اس سائٹ کے بارے میں',
  'about.p1': 'لاہور ایئر لیجر لاہور کی فضائی کوالٹی کو ان پالیسیوں کے ساتھ رکھتا ہے جو شہر نے آزمائیں، جیسے اسکول بندش، اسموگ لاک ڈاؤن اور ٹریفک کے قواعد۔',
  'about.p2': 'یہ سادہ زبان میں یہ بھی بتاتا ہے کہ لندن جیسا ULEZ آلودگی چارج لاہور میں کیا کر سکتا ہے۔',
  'about.p3': 'کوئی عدد گھڑا نہیں جاتا۔ اصل ڈیٹا آنے تک نمونہ ڈیٹا پر ہمیشہ نمونہ لکھا ہوتا ہے۔',
}

const dict = { en, ur } as const

export type Bi = { en: string; ur: string }
type Ctx = { lang: Lang; dir: 'ltr' | 'rtl'; setLang: (l: Lang) => void; t: (k: Key) => string; l: (o: Bi) => string }
const LangCtx = createContext<Ctx | null>(null)

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (document.documentElement.lang === 'ur' ? 'ur' : 'en'))

  const setLang = useCallback((l: Lang) => setLangState(l), [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('lal-lang', lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang])

  const value = useMemo<Ctx>(
    () => ({ lang, dir: lang === 'ur' ? 'rtl' : 'ltr', setLang, t: (k) => dict[lang][k], l: (o) => o[lang] }),
    [lang, setLang],
  )
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export function useLang() {
  const c = useContext(LangCtx)
  if (!c) throw new Error('useLang outside LangProvider')
  return c
}
export type { Key }
