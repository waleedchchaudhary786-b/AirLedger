import { BRAND } from './brand'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'ur'

const en = {
  'site.name': BRAND.name.en,
  'skip': 'Skip to content',
  'nav.home': 'Home',
  'nav.today': 'Your day',
  'nav.punjab': 'Punjab',
  'nav.myair': 'My air',
  'nav.causes': 'Causes',
  'nav.protect': 'Protect',
  'nav.body': 'Body',
  'nav.fix': 'Fixes',
  'nav.ledger': 'Record',
  'nav.ulez': 'ULEZ',
  'nav.classroom': 'Classroom',
  'nav.about': 'About',
  'nav.menu': 'Menu',
  'nav.fly': 'Kite game',
  'nav.quick': 'Main pages',
  'nav.close': 'Close',
  'breath.label': 'Hold your breath',
  'breath.on': 'Motion paused',
  'breath.off': 'Pause motion',
  'gauge.label': 'Page clarity (visual only)',
  'hero.title': 'The air has a record. Scroll to read it.',
  'hero.sub': "The air of all 36 districts of Punjab, day by day, with Lahore's long record and the policies people tried.",
  'hero.cta': 'Find your district',
  'hero.cue': 'Scroll',
  'today.title': 'One day, in one number.',
  'today.index': 'Daily mean PM2.5, µg/m³',
  'today.sample': 'Real · preliminary data',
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
  'ledger.title': 'Lahore, 2019 to 2025, on one line.',
  'ledger.body': 'Each point is one month\'s average PM2.5 at the U.S. Consulate monitor. Scroll and the line draws itself, with real policy events marked where they happened.',
  'chart.sample': 'Monthly mean PM2.5, µg/m³',
  'chart.gap': 'No data',
  'chart.gapNote': 'Gaps are shown as gaps. We never fill them in.',
  'chart.marker': 'Policy event',
  'chart.year': 'Year',
  'chart.value': 'Monthly mean',
  'portal.punjab.title': 'All 36 districts',
  'portal.punjab.desc': 'Play every day since January 2025 and find your own district.',
  'portal.myair.title': 'What did you breathe?',
  'portal.myair.desc': 'Pick your dates and see the total, in numbers and in cigarettes.',
  'portal.causes.title': 'Where the smoke comes from',
  'portal.causes.desc': 'Three studies side by side, and why winter traps it.',
  'portal.protect.title': 'Protect yourself',
  'portal.protect.desc': 'When to stay in, which mask works, and who to call.',
  'portal.ledger.title': 'The long record',
  'portal.ledger.desc': 'Air quality over time with policy events marked.',
  'portal.ulez.title': 'What would a ULEZ do here?',
  'portal.ulez.desc': 'A plain-language look at a London-style pollution charge in Lahore.',
  'portal.classroom.title': 'In the classroom',
  'portal.classroom.desc': 'Three discussion questions and a short activity.',
  'portal.today.title': 'Your day, sorted',
  'portal.today.desc': 'What to do, when to go out, what to buy and who to call, on one page.',
  'portal.body.title': 'What it does to you',
  'portal.body.desc': 'From your eyes to your heart, and what to do in an asthma attack.',
  'portal.fix.title': 'It has been done',
  'portal.fix.desc': 'Three cities that cleaned their air, and your right to the same.',
  'portal.about.title': 'How we know this',
  'portal.about.desc': 'Every source on the site, as books on a shelf.',
  'portal.fly.title': 'Fly over a real year',
  'portal.fly.desc': 'A kite game. The smoke below you is your district’s air, day by day.',
  'portal.open': 'Open',
  'closing.title': 'A clear sky is not too much to ask for.',
  'footer.rule': 'Every real number here shows its source and the day we fetched it. District data come from PAQI under CC BY 4.0. Lahore’s older record comes from AirNow and is preliminary.',
} as const

type Key = keyof typeof en

const ur: Record<Key, string> = {
  'site.name': BRAND.name.ur,
  'skip': 'مواد پر جائیں',
  'nav.home': 'ہوم',
  'nav.today': 'آپ کا دن',
  'nav.punjab': 'پنجاب',
  'nav.myair': 'میری ہوا',
  'nav.causes': 'وجوہات',
  'nav.protect': 'بچاؤ',
  'nav.body': 'جسم',
  'nav.fix': 'حل',
  'nav.ledger': 'ریکارڈ',
  'nav.ulez': 'ULEZ',
  'nav.classroom': 'کلاس روم',
  'nav.about': 'تعارف',
  'nav.menu': 'مینو',
  'nav.fly': 'پتنگ',
  'nav.quick': 'اہم صفحات',
  'nav.close': 'بند کریں',
  'breath.label': 'سانس روکیں',
  'breath.on': 'حرکت رکی ہوئی ہے',
  'breath.off': 'حرکت روکیں',
  'gauge.label': 'صفحے کی صفائی (صرف بصری)',
  'hero.title': 'ہوا کا بھی ایک ریکارڈ ہوتا ہے۔ نیچے جائیں اور دیکھیں۔',
  'hero.sub': 'پنجاب کے تمام 36 اضلاع کی ہوا، دن بہ دن، لاہور کے طویل ریکارڈ اور آزمائی گئی پالیسیوں کے ساتھ۔',
  'hero.cta': 'اپنا ضلع دیکھیں',
  'hero.cue': 'نیچے جائیں',
  'today.title': 'ایک دن، ایک عدد میں۔',
  'today.index': 'روزانہ اوسط PM2.5، مائیکروگرام فی مکعب میٹر',
  'today.sample': 'اصلی · ابتدائی ڈیٹا',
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
  'ledger.title': 'لاہور، 2019 سے 2025، ایک لکیر پر۔',
  'ledger.body': 'ہر نقطہ امریکی قونصل خانے کے مانیٹر پر ایک مہینے کا اوسط PM2.5 ہے۔ نیچے جائیں تو لکیر خود بنتی ہے، اور اصل پالیسی واقعات وہیں نشان زد ہیں جہاں وہ ہوئے۔',
  'chart.sample': 'ماہانہ اوسط PM2.5، مائیکروگرام فی مکعب میٹر',
  'chart.gap': 'ڈیٹا موجود نہیں',
  'chart.gapNote': 'خالی جگہیں خالی ہی دکھائی جاتی ہیں۔ ہم انہیں کبھی پُر نہیں کرتے۔',
  'chart.marker': 'پالیسی واقعہ',
  'chart.year': 'سال',
  'chart.value': 'ماہانہ اوسط',
  'portal.punjab.title': 'تمام 36 اضلاع',
  'portal.punjab.desc': 'جنوری 2025 سے ہر دن چلائیں اور اپنا ضلع تلاش کریں۔',
  'portal.myair.title': 'آپ نے کیا سانس لیا؟',
  'portal.myair.desc': 'اپنی تاریخیں چنیں اور کل حساب دیکھیں، اعداد میں بھی اور سگریٹ میں بھی۔',
  'portal.causes.title': 'دھواں کہاں سے آتا ہے',
  'portal.causes.desc': 'تین مطالعے ساتھ ساتھ، اور سردی اسے کیوں قید کرتی ہے۔',
  'portal.protect.title': 'اپنا بچاؤ کریں',
  'portal.protect.desc': 'کب اندر رہیں، کون سا ماسک مؤثر ہے، اور کسے کال کریں۔',
  'portal.ledger.title': 'طویل ریکارڈ',
  'portal.ledger.desc': 'وقت کے ساتھ فضائی کوالٹی، پالیسی کے واقعات کے نشانات کے ساتھ۔',
  'portal.ulez.title': 'یہاں ULEZ کیا کر سکتا ہے؟',
  'portal.ulez.desc': 'لندن جیسے آلودگی چارج کا لاہور کے لیے سادہ زبان میں جائزہ۔',
  'portal.classroom.title': 'کلاس روم میں',
  'portal.classroom.desc': 'تین مباحثے کے سوالات اور ایک مختصر سرگرمی۔',
  'portal.today.title': 'آپ کا دن، آسان',
  'portal.today.desc': 'کیا کریں، کب نکلیں، کیا خریدیں اور کسے کال کریں، ایک ہی صفحے پر۔',
  'portal.body.title': 'یہ آپ کے ساتھ کیا کرتی ہے',
  'portal.body.desc': 'آنکھوں سے دل تک، اور دمے کے دورے میں کیا کریں۔',
  'portal.fix.title': 'یہ ہو چکا ہے',
  'portal.fix.desc': 'تین شہر جنہوں نے ہوا صاف کی، اور آپ کا یہی حق۔',
  'portal.about.title': 'ہم یہ کیسے جانتے ہیں',
  'portal.about.desc': 'سائٹ کا ہر ماخذ، شیلف پر کتابوں کی طرح۔',
  'portal.fly.title': 'ایک اصل سال کے اوپر اڑائیں',
  'portal.fly.desc': 'پتنگ کا کھیل۔ نیچے کا دھواں آپ کے ضلع کی ہوا ہے، دن بہ دن۔',
  'portal.open': 'کھولیں',
  'closing.title': 'کھلا آسمان مانگنا کوئی بڑی بات نہیں۔',
  'footer.rule': 'یہاں ہر اصل عدد اپنا ماخذ اور حاصل کرنے کی تاریخ دکھاتا ہے۔ اضلاع کا ڈیٹا PAQI سے ہے، CC BY 4.0 کے تحت۔ لاہور کا پرانا ریکارڈ AirNow سے ہے اور ابتدائی ہے۔',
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
