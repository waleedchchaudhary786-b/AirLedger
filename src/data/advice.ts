import type { IconName } from '../components/Bits'
import type { Bi } from '../i18n'

/** Who the advice is for. The first four are the groups the AQI calls sensitive. */
export const WHO: { icon: IconName; t: Bi; s: boolean }[] = [
  { icon: 'heart', t: { en: 'Heart or lung condition', ur: 'دل یا پھیپھڑوں کا مرض' }, s: true },
  { icon: 'child', t: { en: 'Child or teenager', ur: 'بچہ یا نوجوان' }, s: true },
  { icon: 'home', t: { en: 'Older adult', ur: 'بزرگ' }, s: true },
  { icon: 'hammer', t: { en: 'Works or trains outdoors', ur: 'باہر کام یا ورزش کرنے والا' }, s: true },
  { icon: 'check', t: { en: 'Everyone else', ur: 'باقی سب' }, s: false },
]
/** For each air band: what to do for someone sensitive (s) and for everyone else (e). Written from the U.S. AQI guidance. */
export const SAY: { s: [Bi, Bi]; e: [Bi, Bi] }[] = [
  { s: [{ en: 'Go outside and enjoy it.', ur: 'باہر جائیں اور لطف اٹھائیں۔' }, { en: 'No limits at this level.', ur: 'اس درجے پر کوئی پابندی نہیں۔' }], e: [{ en: 'Go outside and enjoy it.', ur: 'باہر جائیں اور لطف اٹھائیں۔' }, { en: 'No limits at this level.', ur: 'اس درجے پر کوئی پابندی نہیں۔' }] },
  { s: [{ en: 'Fine for most. Watch how you feel.', ur: 'زیادہ تر کے لیے ٹھیک۔ اپنی طبیعت پر نظر رکھیں۔' }, { en: 'If smoke bothers you easily, think about shorter or lighter exercise outdoors.', ur: 'اگر دھواں آپ کو جلدی تنگ کرتا ہے تو باہر ورزش مختصر یا ہلکی رکھنے کا سوچیں۔' }], e: [{ en: 'Carry on as normal.', ur: 'معمول کے مطابق رہیں۔' }, { en: 'Nothing special to do at this level.', ur: 'اس درجے پر کچھ خاص کرنے کی ضرورت نہیں۔' }] },
  { s: [{ en: 'Make outdoor effort shorter and lighter.', ur: 'باہر کی محنت مختصر اور ہلکی کریں۔' }, { en: 'Cut down on long or heavy exertion. Take more breaks.', ur: 'لمبی یا بھاری مشقت کم کریں۔ زیادہ وقفے لیں۔' }], e: [{ en: 'Carry on, but look out for others.', ur: 'معمول جاری رکھیں، مگر دوسروں کا خیال رکھیں۔' }, { en: 'This level is a warning for children, older people, outdoor workers and anyone with a heart or lung condition.', ur: 'یہ درجہ بچوں، بزرگوں، باہر کام کرنے والوں اور دل یا پھیپھڑوں کے مریضوں کے لیے تنبیہ ہے۔' }] },
  { s: [{ en: 'Skip long or heavy exertion outdoors.', ur: 'باہر لمبی یا بھاری مشقت سے بچیں۔' }, { en: 'Move sport and exercise indoors, or to a cleaner day.', ur: 'کھیل اور ورزش اندر کریں، یا صاف دن پر رکھیں۔' }], e: [{ en: 'Cut down on long or heavy exertion.', ur: 'لمبی یا بھاری مشقت کم کریں۔' }, { en: 'Take more breaks when you are active outside.', ur: 'باہر سرگرمی کے دوران زیادہ وقفے لیں۔' }] },
  { s: [{ en: 'No physical activity outdoors.', ur: 'باہر کوئی جسمانی سرگرمی نہیں۔' }, { en: 'Move everything indoors or put it off.', ur: 'سب کچھ اندر کریں یا ملتوی کریں۔' }], e: [{ en: 'Skip long or heavy exertion outdoors.', ur: 'باہر لمبی یا بھاری مشقت سے بچیں۔' }, { en: 'Move it indoors or to a cleaner day.', ur: 'اسے اندر کریں یا صاف دن پر رکھیں۔' }] },
  { s: [{ en: 'Stay indoors and keep activity low.', ur: 'اندر رہیں اور سرگرمی کم رکھیں۔' }, { en: 'Keep the air inside as clean as you can. One closed room with clean air helps most.', ur: 'اندر کی ہوا جتنی ہو سکے صاف رکھیں۔ ایک بند کمرہ جس کی ہوا صاف ہو، سب سے زیادہ مدد دیتا ہے۔' }], e: [{ en: 'No physical activity outdoors.', ur: 'باہر کوئی جسمانی سرگرمی نہیں۔' }, { en: 'At this level the warning is for everyone.', ur: 'اس درجے پر تنبیہ سب کے لیے ہے۔' }] },
]

/** Masks and windows by level: 0 clean enough, 1 bad for sensitive groups, 2 bad for everyone (epa-lungs, epa-reduce, wa-doh). */
export const level = (band: number, sensitive: boolean) => (band < 2 ? 0 : band === 2 ? (sensitive ? 2 : 1) : 2)
export const MASK: [Bi, Bi, Bi] = [
  { en: 'Not needed at this level.', ur: 'اس درجے پر ضرورت نہیں۔' },
  { en: 'An N95 that seals, if you will be out for long.', ur: 'چہرے سے چپکا ہوا N95، اگر دیر تک باہر رہنا ہو۔' },
  { en: 'An N95 that seals, if you cannot avoid going out.', ur: 'چہرے سے چپکا ہوا N95، اگر باہر جانا ٹل نہ سکے۔' },
]
export const MASK_CHILD: Bi = { en: 'A small adult N95 will likely fit from about age seven. Smaller sizes are not sold, so keep younger children in.', ur: 'بڑوں کا چھوٹا N95 تقریباً سات سال سے فٹ آ سکتا ہے۔ اس سے چھوٹا نہیں ملتا، اس لیے چھوٹے بچوں کو اندر رکھیں۔' }
export const MASK_HEART: Bi = { en: 'Ask your doctor first whether an N95 is right for you.', ur: 'پہلے اپنے ڈاکٹر سے پوچھیں کہ N95 آپ کے لیے ٹھیک ہے یا نہیں۔' }
export const AIR: [Bi, Bi, Bi] = [
  { en: 'Open them and let fresh air in.', ur: 'کھولیں اور تازہ ہوا آنے دیں۔' },
  { en: 'Shut them when it looks or smells smoky.', ur: 'دھواں نظر آئے یا بو آئے تو بند رکھیں۔' },
  { en: 'Keep them shut. Open up when the air improves.', ur: 'بند رکھیں۔ ہوا بہتر ہو تو کھولیں۔' },
]
