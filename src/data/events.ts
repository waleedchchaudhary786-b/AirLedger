import type { Bi } from '../i18n'

export type EventType = 'school' | 'lockdown' | 'traffic' | 'other'
export type PolicyEvent = { id: string; date: string; type: EventType; title: Bi; body: Bi; source: string }

export const TYPE_LABEL: Record<EventType, Bi> = {
  school: { en: 'School closures', ur: 'اسکول بندش' },
  lockdown: { en: 'Lockdowns', ur: 'لاک ڈاؤن' },
  traffic: { en: 'Traffic rules', ur: 'ٹریفک کے قواعد' },
  other: { en: 'Other measures', ur: 'دیگر اقدامات' },
}

/** Real, sourced events from the smog seasons of 2023 and 2024. Each links to the report it came from. */
export const EVENTS: PolicyEvent[] = [
  {
    id: 'p1',
    date: '2023-11-07',
    type: 'school',
    title: { en: 'Schools, offices and markets shut for four days', ur: 'اسکول، دفاتر اور بازار چار دن کے لیے بند' },
    body: { en: 'Punjab ordered schools, offices, markets, malls, restaurants and cinemas in Lahore division and nearby districts to close from 9 to 12 November 2023.', ur: 'پنجاب نے لاہور ڈویژن اور قریبی اضلاع میں اسکول، دفاتر، بازار، مالز، ریستوران اور سینما 9 سے 12 نومبر 2023 تک بند کرنے کا حکم دیا۔' },
    source: 'dawn-closures-2023',
  },
  {
    id: 'p2',
    date: '2023-11-18',
    type: 'lockdown',
    title: { en: 'A one-day "smart lockdown" in 10 districts', ur: '10 اضلاع میں ایک دن کا "اسمارٹ لاک ڈاؤن"' },
    body: { en: 'Schools and colleges closed and markets opened only after 3pm. Dawn reported the next day that Lahore\'s air stayed unhealthy.', ur: 'اسکول اور کالج بند رہے اور بازار سہ پہر 3 بجے کے بعد کھلے۔ ڈان نے اگلے دن بتایا کہ لاہور کی ہوا غیر صحت بخش ہی رہی۔' },
    source: 'dawn-smart-lockdown-2023',
  },
  {
    id: 'p3',
    date: '2023-11-23',
    type: 'school',
    title: { en: 'Two more school days lost in six divisions', ur: 'چھ ڈویژنوں میں اسکول کے مزید دو دن ضائع' },
    body: { en: 'All educational institutions in six divisions, Lahore included, closed on 24 and 25 November 2023.', ur: 'لاہور سمیت چھ ڈویژنوں کے تمام تعلیمی ادارے 24 اور 25 نومبر 2023 کو بند رہے۔' },
    source: 'dawn-closures-nov24-2023',
  },
  {
    id: 'p4',
    date: '2023-12-16',
    type: 'other',
    title: { en: 'Pakistan\'s first artificial rain, over Lahore', ur: 'لاہور پر پاکستان کی پہلی مصنوعی بارش' },
    body: { en: 'The caretaker Punjab government used cloud seeding, provided by the UAE, in a first attempt to fight smog with artificial rain.', ur: 'نگران پنجاب حکومت نے متحدہ عرب امارات کی فراہم کردہ کلاؤڈ سیڈنگ سے مصنوعی بارش کے ذریعے سموگ سے لڑنے کی پہلی کوشش کی۔' },
    source: 'dawn-artificial-rain',
  },
  {
    id: 'e1',
    date: '2024-10-31',
    type: 'lockdown',
    title: { en: 'A "green lockdown" in smog hotspots', ur: 'سموگ کے مرکزی مقامات میں "گرین لاک ڈاؤن"' },
    body: { en: 'The Punjab government tried a green lockdown in designated hotspots across Lahore. It restricted barbecue joints, motorcycle rickshaws and marriage halls.', ur: 'پنجاب حکومت نے لاہور کے نامزد مقامات میں گرین لاک ڈاؤن کی کوشش کی۔ اس میں بار بی کیو کی دکانوں، موٹر سائیکل رکشوں اور میرج ہالز پر پابندیاں شامل تھیں۔' },
    source: 'dawn-green-lockdown',
  },
  {
    id: 'e2',
    date: '2024-10-31',
    type: 'lockdown',
    title: { en: 'Smog declared a calamity', ur: 'سموگ کو آفت قرار دیا گیا' },
    body: { en: 'Punjab banned activities causing smog, restricted sub-standard fuel and heavy transport, and asked half of office staff to work from home.', ur: 'پنجاب نے سموگ بنانے والی سرگرمیوں پر پابندی لگائی، غیر معیاری ایندھن اور بھاری ٹرانسپورٹ پر پابندیاں لگائیں، اور دفاتر کے آدھے عملے کو گھر سے کام کرنے کو کہا۔' },
    source: 'dawn-smog-calamity',
  },
  {
    id: 'e3',
    date: '2024-11-03',
    type: 'school',
    title: { en: 'Lahore schools closed for a week', ur: 'لاہور کے اسکول ایک ہفتے کے لیے بند' },
    body: { en: 'Office staffing was reduced, and heavy vehicles were banned from entering the city over the weekend.', ur: 'دفاتر میں عملے کی تعداد کم کی گئی اور ہفتے کے آخر میں بھاری گاڑیوں کا شہر میں داخلہ بند رہا۔' },
    source: 'tribune-schools-shut',
  },
  {
    id: 'e4',
    date: '2024-11-04',
    type: 'traffic',
    title: { en: 'Heavy vehicles barred on Friday and Saturday nights', ur: 'جمعہ اور ہفتے کی راتوں میں بھاری گاڑیوں پر پابندی' },
    body: { en: 'Environment authorities banned heavy vehicles from entering Lahore on those nights for three months. Passenger buses and vehicles carrying fuel, medicines, hospital supplies and food were exempt.', ur: 'ماحولیاتی اداروں نے تین ماہ کے لیے ان راتوں میں لاہور میں بھاری گاڑیوں کا داخلہ بند کیا۔ مسافر بسیں اور ایندھن، ادویات، ہسپتال کے سامان اور خوراک لے جانے والی گاڑیاں مستثنیٰ تھیں۔' },
    source: 'tribune-schools-shut',
  },
  {
    id: 'e5',
    date: '2024-11-06',
    type: 'school',
    title: { en: 'All schools closed 7 to 17 November', ur: 'تمام اسکول 7 سے 17 نومبر تک بند' },
    body: { en: 'Educational institutions up to 12th grade or A-level, including tuition centres, closed and moved online. Reports counted 18 districts.', ur: '12ویں جماعت یا اے لیول تک کے تمام تعلیمی ادارے، بشمول ٹیوشن سینٹرز، بند ہو کر آن لائن ہو گئے۔ رپورٹوں میں 18 اضلاع کا ذکر تھا۔' },
    source: 'dawn-school-closures',
  },
  {
    id: 'e6',
    date: '2024-11-07',
    type: 'traffic',
    title: { en: 'Heavy vehicle ban in Lahore, 8 Nov 2024 to 31 Jan 2025', ur: 'لاہور میں بھاری گاڑیوں پر پابندی، 8 نومبر 2024 سے 31 جنوری 2025' },
    body: { en: 'Imposed under the Environment Protection Act 1997. Ambulances, the fire brigade, Rescue 1122, police and prisoner vans were exempt.', ur: 'ماحولیاتی تحفظ ایکٹ 1997 کے تحت نافذ ہوئی۔ ایمبولینس، فائر بریگیڈ، ریسکیو 1122، پولیس اور قیدیوں کی گاڑیاں مستثنیٰ تھیں۔' },
    source: 'dawn-18-districts',
  },
  {
    id: 'e7',
    date: '2024-11-11',
    type: 'traffic',
    title: { en: 'Entry ban on heavy and smoky vehicles enforced', ur: 'بھاری اور دھواں چھوڑنے والی گاڑیوں کے داخلے پر عمل درآمد' },
    body: { en: 'Lahore Traffic Police led the enforcement together with the Environment and Mines departments. Public parks were also closed.', ur: 'لاہور ٹریفک پولیس نے محکمہ ماحولیات اور معدنیات کے ساتھ مل کر عمل درآمد کیا۔ عوامی پارک بھی بند کر دیے گئے۔' },
    source: 'tribune-heavy-vehicles',
  },
  {
    id: 'e8',
    date: '2024-11-16',
    type: 'lockdown',
    title: { en: 'Smog emergency in Lahore and Multan', ur: 'لاہور اور ملتان میں سموگ ایمرجنسی' },
    body: { en: 'A "complete lockdown" was announced from Fridays to Sundays, and schools stayed closed for another ten days across the province.', ur: 'جمعہ سے اتوار تک "مکمل لاک ڈاؤن" کا اعلان ہوا، اور پورے صوبے میں اسکول مزید دس دن بند رہے۔' },
    source: 'dawn-emergency',
  },
  {
    id: 'e9',
    date: '2024-11-16',
    type: 'school',
    title: { en: 'Restrictions extended to 24 November', ur: 'پابندیاں 24 نومبر تک بڑھا دی گئیں' },
    body: { en: 'Schools stayed closed until 24 November, while colleges and universities held classes online.', ur: 'اسکول 24 نومبر تک بند رہے، جبکہ کالج اور جامعات میں کلاسیں آن لائن ہوئیں۔' },
    source: 'tribune-extended',
  },
  {
    id: 'e10',
    date: '2024-11-16',
    type: 'other',
    title: { en: 'Construction paused in Lahore for a week', ur: 'لاہور میں ایک ہفتے کے لیے تعمیرات روک دی گئیں' },
    body: { en: 'Construction within Lahore was banned for one week. Projects of national priority were exempt.', ur: 'لاہور کی حدود میں ایک ہفتے کے لیے تعمیرات پر پابندی رہی۔ قومی ترجیح کے منصوبے مستثنیٰ تھے۔' },
    source: 'tribune-extended',
  },
]
