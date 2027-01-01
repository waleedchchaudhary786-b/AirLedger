import { CHECKED } from '../review'
import { bandOf } from '../bands'
import { BY_ID, DISTRICTS, I26, PMETA, PN, pIndex, pIso, savedDistrict, type District } from '../data/punjab'
import { fmtDate } from '../data/sources'
import type { Bi } from '../i18n'

/**
 * WHAT GHUTROO KNOWS. He is not an AI. He finds a district, a time and a subject in the question, looks the numbers up in this site's own data
 * and names the source. If he does not find an answer he says so. English, Urdu and Roman Urdu all work.
 */
export type Go = { to: string; at?: string; say: Bi }
export type CardData = { kind: 'days'; d: string; i: number } | { kind: 'year'; d: string; y: number } | { kind: 'bars'; rows: { d: string; v: number }[]; worst: boolean }
export type Reply = { say: Bi; card?: CardData; src?: string[]; go?: Go[]; next?: Bi[]; tel?: string; lost?: boolean }
/** The last district asked about, so that "and in November?" works. */
export type Memory = { d?: string }
type When = { kind: 'day'; i: number } | { kind: 'month'; k: string } | { kind: 'year'; y: number } | { kind: 'now' | 'next' | 'out' }
type Span = [number, number]

/** Punjab's own limit and the WHO guideline for a day, and Berkeley Earth's rough rule for a cigarette, all in µg/m³ */
export const LIMIT = 35
const WHO = 15
const CIG = 22
const LAST = PN - 1

const bi = (en: string, ur: string): Bi => ({ en, ur })

const dayName = (i: number) => bi(fmtDate(pIso(i), 'en'), fmtDate(pIso(i), 'ur'))

/** Lower case, Persian letters for Arabic ones, plain digits, no punctuation: so that one spelling is enough. */
function plain(s: string) {
  return s
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[\u064b-\u065f\u0670\u200c-\u200f]/g, '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[ۂۀةه]/g, 'ہ')
    .replace(/[أإ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/[۰-۹]/g, (e) => String(e.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (e) => String(e.charCodeAt(0) - 1632))
    .replace(/[’'`]/g, '')
    .replace(/[^\p{L}\p{N}./-]+/gu, ' ')
    .replace(/([^\d])[./-]|[./-](?!\d)/g, '$1 ')
    .trim()
}

/** Other names people type. */
const ALSO: Record<string, string[]> = {
  lahore: ['lhr', 'lahor'],
  rawalpindi: ['pindi', 'rwp', 'پنڈی'],
  faisalabad: ['fsd', 'lyallpur', 'faislabad'],
  'dera-ghazi-khan': ['dg khan', 'd g khan', 'dgkhan', 'dera ghazi', 'ڈی جی خان'],
  'rahim-yar-khan': ['ryk', 'rahimyar khan', 'rahimyarkhan'],
  'toba-tek-singh': ['toba', 'tt singh', 'ٹوبہ'],
  'mandi-bahauddin': ['mandi bahauddin', 'mb din', 'mandi', 'منڈی بہاوالدین', 'منڈی'],
  'nankana-sahib': ['nankana', 'ننکانہ'],
  sahiwal: ['sahiwaal'],
  sheikhupura: ['shekhupura', 'sheikhupora', 'skp'],
  layyah: ['leiah', 'laiyyah'],
  gujranwala: ['grw', 'gujranwalla'],
  bahawalpur: ['bwp'],
  muzaffargarh: ['muzafargarh', 'muzaffar garh'],
}

const NAMES: [string, string][] = DISTRICTS.flatMap((e) => [e.en, e.ur, ...(ALSO[e.id] ?? [])].map((t): [string, string] => [plain(t), e.id])).sort((e, t) => t[0].length - e[0].length)

/** One typing slip apart, or two in a long word. */
const close = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false
  let row: number[] = Array.from({ length: b.length + 1 }, (_, t) => t)
  for (let r = 1; r <= a.length; r++) {
    const i: number[] = [r]
    for (let c = 1; c <= b.length; c++) i[c] = Math.min(row[c] + 1, i[c - 1] + 1, row[c - 1] + (a[r - 1] === b[c - 1] ? 0 : 1))
    row = i
  }
  return row[b.length] <= (b.length > 8 ? 2 : 1)
}

function findDistricts(q: string) {
  let rest = ` ${q} `
  const got: [number, string][] = []
  for (const [e, r] of NAMES) {
    const i = rest.indexOf(` ${e} `)
    if (i >= 0) {
      if (!got.some((e) => e[1] === r)) {
        got.push([i, r])
      }
      rest = rest.slice(0, i + 1) + '#'.repeat(e.length) + rest.slice(i + 1 + e.length)
    }
  }
  if (!got.length) {
    rest.split(' ').forEach((e, t) => {
      if (e.length < 6) return
      const r = NAMES.find(([t]) => t.length > 5 && !t.includes(' ') && close(e, t))
      if (r && !got.some((e) => e[1] === r[1])) {
        got.push([t, r[1]])
      }
    })
  }
  return { ids: got.sort((e, t) => e[0] - t[0]).map((e) => e[1]), rest: rest.replace(/#+/g, ' ') }
}

const MONTHS = [
  ['january', 'jan', 'janwari', 'جنوری'],
  ['february', 'feb', 'farwari', 'فروری'],
  ['march', 'مارچ'],
  ['april', 'apr', 'اپریل'],
  ['may', 'مئی'],
  ['june', 'jun', 'جون'],
  ['july', 'jul', 'julai', 'جولائی', 'جولای'],
  ['august', 'aug', 'agast', 'اگست'],
  ['september', 'sep', 'sept', 'sitambar', 'ستمبر'],
  ['october', 'oct', 'aktubar', 'اکتوبر'],
  ['november', 'nov', 'نومبر'],
  ['december', 'dec', 'disambar', 'دسمبر'],
]

const Y0 = +PMETA.start.slice(0, 4)
const Y1 = +PMETA.last.slice(0, 4)

function findWhen(q: string): When | null {
  const aDate = (e: number | null, t: number, n: number): When | null => {
    if (t < 1 || t > 12 || n < 1 || n > 31) return null
    const r = (e: number) => {
      const r = `${e}-${String(t).padStart(2, '0')}-${String(n).padStart(2, '0')}`
      return new Date(r + 'T00:00:00Z').getUTCDate() === n ? pIndex(r) : NaN
    }
    const i = e ? r(e) : ([Y1, Y1 - 1].map(r).find((e) => e >= 0 && e < PN) ?? -1)
    return Number.isNaN(i) ? null : i >= 0 && i < PN ? { kind: 'day', i } : { kind: 'out' }
  }
  let m = q.match(/\b(20\d\d)[-/.](\d{1,2})[-/.](\d{1,2})\b/)
  if (m) return aDate(+m[1], +m[2], +m[3])
  m = q.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](20\d\d)\b/)
  if (m) return aDate(+m[3], +m[2], +m[1])
  const words = q.split(/\s+/)
  const year = words.map((e) => (/^20\d\d$/.test(e) ? +e : 0)).find(Boolean) ?? null
  for (let e = 0; e < words.length; e++) {
    const n = MONTHS.findIndex((t) => t.includes(words[e]))
    if (n < 0) continue
    const a = (e?: string) => {
      const t = e && e.match(/^(\d{1,2})(st|nd|rd|th)?$/)
      return t ? +t[1] : 0
    }
    const o = a(words[e - 1]) || (words[e - 1] === 'of' ? a(words[e - 2]) : 0) || a(words[e + 1])
    if (words[e] === 'may' && !o && !year && !['in', 'last', 'this'].includes(words[e - 1])) continue
    if (o) return aDate(year, n + 1, o)
    const s = (year ? [year] : [Y1, Y1 - 1]).map((e) => `${e}-${String(n + 1).padStart(2, '0')}`).find((e) => DISTRICTS[0].m[e] != null || e === PMETA.last.slice(0, 7))
    return s ? { kind: 'month', k: s } : { kind: 'out' }
  }
  return year
    ? year >= Y0 && year <= Y1
      ? { kind: 'year', y: year }
      : { kind: 'out' }
    : /\b(tomorrow|forecast|next (few |three |3 )?days?|next week|coming days|will it)\b|agle din|aane wale|پیش گوئی|پیشگوئی|اگلے|آنے والے/.test(q)
      ? { kind: 'next' }
      : /\b(today|now|right now|current|currently|live|tonight|yesterday|aaj|abhi|kal|latest)\b/.test(q) || / (آج|ابھی|اب|اس وقت|کل|تازہ) /.test(` ${q} `)
        ? { kind: 'now' }
        : /\b(this year|is saal)\b|اس سال/.test(q)
          ? { kind: 'year', y: Y1 }
          : /\b(last year|pichle saal)\b|پچھلے سال/.test(q)
            ? { kind: 'year', y: Y1 - 1 }
            : null
}

const yearDays = (y: number): Span => (y === Y1 ? [I26, PN] : [0, I26])

const monthDays = (k: string): Span => {
  const a = pIndex(k + '-01')
  const b = pIndex(new Date(Date.UTC(+k.slice(0, 4), +k.slice(5), 1)).toISOString().slice(0, 10))
  return [Math.max(0, a), Math.min(PN, b)]
}

const mean = (D: District, [t, n]: Span) => {
  const k = pIso(t).slice(0, 7)
  if (n - t > 1 && D.m[k] != null) {
    const i = monthDays(k)
    if (i[0] === t && i[1] === n) return Math.round(D.m[k])
  }
  let sum = 0
  for (let r = t; r < n; r++) sum += D.v[r]
  return Math.round(sum / (n - t))
}

const dist = (id: string) => BY_ID.get(id)!

const monthName = (k: string) => {
  const m = +k.slice(5) - 1
  return bi(new Date(Date.UTC(2020, m)).toLocaleString('en', { month: 'long', timeZone: 'UTC' }) + ' ' + k.slice(0, 4), MONTHS[m].find((e) => /[\u0600-\u06ff]/.test(e))! + ' ' + k.slice(0, 4))
}

const ifEstimate = (D: District, i: number) => (D.basis[i] === 'm' ? bi('', '') : bi(' That day is PAQI’s estimate, not a monitor reading.', ' یہ دن PAQI کا تخمینہ ہے، مانیٹر کی پیمائش نہیں۔'))

const yearName = (y: number) => (y === Y1 ? bi(`${y} up to ${dayName(LAST).en.replace(` ${y}`, '')}`, `${y} میں ${dayName(LAST).ur.replace(/،? ?20\d\d/, '')} تک`) : bi(`${y}`, `${y} میں`))

const against = (v: number) =>
  v <= WHO
    ? bi(`That is within the WHO daily guideline of ${WHO}. An open-sky day.`, `یہ عالمی ادارۂ صحت کی روزانہ حد ${WHO} کے اندر ہے۔ کھلے آسمان کا دن۔`)
    : v <= LIMIT
      ? bi(`That is within Punjab’s daily limit of ${LIMIT}, but over the WHO guideline of ${WHO}.`, `یہ پنجاب کی روزانہ حد ${LIMIT} کے اندر ہے، مگر عالمی ادارۂ صحت کی حد ${WHO} سے اوپر۔`)
      : bi(`That is ${(v / LIMIT).toFixed(1)} times Punjab’s daily limit of ${LIMIT}.`, `یہ پنجاب کی روزانہ حد ${LIMIT} کا ${(v / LIMIT).toFixed(1)} گنا ہے۔`)

const PAQI = 'paqi-data'
const CREA = 'crea-punjab'
const WHO_24H = 'who-2021'

const GO: Record<string, Go> = {
  live: { to: '/punjab', at: 'live', say: bi('Open the live estimate', 'تازہ تخمینہ کھولیں') },
  map: { to: '/punjab', say: bi('Open the map', 'نقشہ کھولیں') },
  mine: { to: '/my-air', say: bi('Count what I breathed', 'میں نے کیا سانس لیا، گنیں') },
  aid: { to: '/body', at: 'asthma', say: bi('Asthma attack, step by step', 'دمے کا دورہ، قدم بہ قدم') },
  body: { to: '/body', at: 'map', say: bi('See the body', 'جسم دیکھیں') },
  cities: { to: '/fixes', at: 'cities', say: bi('Three cities that did it', 'تین شہر جنہوں نے کیا') },
  rights: { to: '/fixes', at: 'rights', say: bi('Read your right', 'اپنا حق پڑھیں') },
  aqi: { to: '/today', at: 'aqi', say: bi('Turn AQI into PM2.5', 'AQI کو PM2.5 میں بدلیں') },
  desk: { to: '/today', at: 'desk', say: bi('Open your day', 'اپنا دن کھولیں') },
  size: { to: '/today', at: 'purifier', say: bi('Size a purifier', 'پیوریفائر کا سائز') },
  report: { to: '/today', at: 'report', say: bi('Write the complaint', 'شکایت لکھیں') },
  plan: { to: '/today', at: 'plan', say: bi('Plan a date', 'تاریخ طے کریں') },
  masks: { to: '/protect', at: 'masks', say: bi('Compare masks', 'ماسک کا موازنہ') },
  room: { to: '/protect', at: 'room', say: bi('Build a cleaner room', 'صاف کمرہ بنائیں') },
  coach: { to: '/protect', at: 'coach', say: bi('Get advice for me', 'میرے لیے مشورہ') },
  calls: { to: '/protect', at: 'call', say: bi('Who to call', 'کسے کال کریں') },
  shares: { to: '/causes', at: 'shares', say: bi('Compare the studies', 'مطالعوں کا موازنہ') },
  lid: { to: '/causes', at: 'lid', say: bi('See the lid of warm air', 'گرم ہوا کا ڈھکن دیکھیں') },
  myths: { to: '/causes', at: 'myths', say: bi('True or not?', 'درست یا غلط؟') },
  ulez: { to: '/ulez', at: 'design', say: bi('Design a zone', 'زون ڈیزائن کریں') },
  about: { to: '/about', say: bi('Where the numbers come from', 'اعداد کہاں سے آئے') },
  sky: { to: '/punjab', at: 'open', say: bi('See every district’s suns', 'ہر ضلع کے سورج دیکھیں') },
}

const ASK = {
  now: (e: District) => bi(`How is ${e.en}?`, `${e.ur} کیسا ہے؟`),
  worst: (e: District) => bi(`Worst day in ${e.en}`, `${e.ur} کا بدترین دن`),
  nov: (e: District) => bi(`${e.en} in November`, `${e.ur} نومبر میں`),
  cig: (e: District) => bi(`${e.en} in cigarettes`, `${e.ur} سگریٹ میں`),
  vs: (e: District) => {
    const t = dist(e.id === 'lahore' ? 'rawalpindi' : 'lahore')
    return bi(`${e.en} or ${t.en}?`, `${e.ur} یا ${t.ur}؟`)
  },
  dirty: bi('Dirtiest district', 'سب سے آلودہ ضلع'),
  clean: bi('Cleanest district', 'سب سے صاف ضلع'),
  out: bi('Should I go outside?', 'کیا میں باہر جاؤں؟'),
  mask: bi('Which mask works?', 'کون سا ماسک مؤثر ہے؟'),
  cause: bi('What causes smog?', 'سموگ کس وجہ سے ہے؟'),
  winter: bi('Why is winter worse?', 'سردیوں میں زیادہ کیوں؟'),
  pm: bi('What is PM2.5?', 'PM2.5 کیا ہے؟'),
  src: bi('Where is your data from?', 'ڈیٹا کہاں سے ہے؟'),
}

function oneDay(D: District, i: number, first?: Bi): Reply {
  const v = D.v[i]
  const est = ifEstimate(D, i)
  const rule = against(v)
  const when = dayName(i)
  return {
    say: bi(`${first?.en ?? ''}${D.en} averaged ${v} µg/m³ of PM2.5 on ${when.en}. ${rule.en}${est.en}`, `${first?.ur ?? ''}${when.ur} کو ${D.ur} میں PM2.5 کا اوسط ${v} مائیکروگرام تھا۔ ${rule.ur}${est.ur}`),
    card: { kind: 'days', d: D.id, i },
    src: [PAQI, v <= LIMIT ? WHO_24H : CREA],
    next: [ASK.worst(D), ASK.vs(D), ASK.cig(D)],
  }
}

function oneMonth(D: District, k: string): Reply {
  const span: Span = monthDays(k)
  const v = mean(D, span)
  const when = monthName(k)
  const partial = k === PMETA.last.slice(0, 7)
  const y = +k.slice(0, 4)
  let worst = span[0]
  for (let t = span[0]; t < span[1]; t++)
    if (D.v[t] > D.v[worst]) {
      worst = t
    }
  return {
    say: bi(
      `${D.en} averaged ${v} µg/m³ in ${when.en}${partial ? `, counting only ${span[1] - span[0]} days so far` : ''}. Its worst day was ${dayName(worst).en} at ${D.v[worst]}.`,
      `${when.ur} میں ${D.ur} کا اوسط ${v} مائیکروگرام رہا${partial ? `، ابھی صرف ${span[1] - span[0]} دن شامل ہیں` : ''}۔ بدترین دن ${dayName(worst).ur} تھا، ${D.v[worst]}۔`,
    ),
    card: { kind: 'year', d: D.id, y },
    src: [PAQI],
    next: [ASK.worst(D), ASK.vs(D), ASK.winter],
  }
}

function oneYear(D: District, y: number): Reply {
  const span: Span = yearDays(y)
  const v = mean(D, span)
  const when = yearName(y)
  let open = 0
  let over = 0
  for (let t = span[0]; t < span[1]; t++) {
    if (D.v[t] <= WHO) {
      open++
    }
    if (D.v[t] > LIMIT) {
      over++
    }
  }
  return {
    say: bi(
      `${D.en} averaged ${v} µg/m³ in ${when.en}. It was over Punjab’s daily limit of ${LIMIT} on ${over} of ${span[1] - span[0]} days, and ${open ? `had ${open} open-sky ${open === 1 ? 'day' : 'days'}` : 'had no open-sky day at all'}.`,
      `${when.ur} ${D.ur} کا اوسط ${v} مائیکروگرام رہا۔ ${span[1] - span[0]} میں سے ${over} دن پنجاب کی روزانہ حد ${LIMIT} سے اوپر تھے، اور ${open ? `کھلے آسمان کے ${open} دن تھے` : 'کھلے آسمان کا ایک دن بھی نہیں تھا'}۔`,
    ),
    card: { kind: 'year', d: D.id, y },
    src: [PAQI, CREA, WHO_24H],
    next: [ASK.worst(D), ASK.nov(D), ASK.vs(D)],
  }
}

function extreme(D: District, worst: boolean, when: When | null): Reply {
  const span: Span = when?.kind === 'month' ? monthDays(when.k) : when?.kind === 'year' ? yearDays(when.y) : [0, PN]
  let at = span[0]
  for (let n = span[0]; n < span[1]; n++)
    if (worst ? D.v[n] > D.v[at] : D.v[n] < D.v[at]) {
      at = n
    }
  const on = dayName(at)
  const est = ifEstimate(D, at)
  const within =
    when?.kind === 'month' ? bi(` in ${monthName(when.k).en}`, `${monthName(when.k).ur} میں `) : when?.kind === 'year' ? bi(` in ${when.y}`, `${when.y} میں `) : bi(' since January 2025', 'جنوری 2025 سے اب تک ')
  return {
    say: bi(
      `${D.en}’s ${worst ? 'worst' : 'cleanest'} day${within.en} was ${on.en}, at ${D.v[at]} µg/m³. ${against(D.v[at]).en}${est.en}`,
      `${within.ur}${D.ur} کا ${worst ? 'بدترین' : 'سب سے صاف'} دن ${on.ur} تھا، ${D.v[at]} مائیکروگرام۔ ${against(D.v[at]).ur}${est.ur}`,
    ),
    card: { kind: 'days', d: D.id, i: at },
    src: [PAQI, D.v[at] <= LIMIT ? WHO_24H : CREA],
    next: [worst ? bi(`Best day in ${D.en}`, `${D.ur} کا سب سے صاف دن`) : ASK.worst(D), ASK.vs(D), worst ? ASK.dirty : ASK.clean],
  }
}

function ranking(worst: boolean, when: When | null): Reply {
  const value = (e: District) => (when?.kind === 'day' ? e.v[when.i] : when?.kind === 'now' ? e.v[LAST] : mean(e, when?.kind === 'month' ? monthDays(when.k) : yearDays(when?.kind === 'year' ? when.y : Y1)))
  const rows = DISTRICTS.map((e) => ({ d: e.id, v: value(e) }))
    .sort((t, n) => (worst ? n.v - t.v : t.v - n.v))
    .slice(0, 5)
  const first = dist(rows[0].d)
  const second = dist(rows[1].d)
  const within =
    when?.kind === 'day'
      ? bi(`on ${dayName(when.i).en}`, `${dayName(when.i).ur} کو`)
      : when?.kind === 'now'
        ? bi(`on ${dayName(LAST).en}, the last day I have,`, `${dayName(LAST).ur} کو، جو میرے پاس آخری دن ہے،`)
        : when?.kind === 'month'
          ? bi(`in ${monthName(when.k).en}`, `${monthName(when.k).ur} میں`)
          : bi(`in ${yearName(when?.kind === 'year' ? when.y : Y1).en}`, yearName(when?.kind === 'year' ? when.y : Y1).ur)
  return {
    say: bi(
      `The ${worst ? 'dirtiest' : 'cleanest'} district ${within.en} was ${first.en}, averaging ${rows[0].v} µg/m³. ${second.en} came next at ${rows[1].v}.`,
      `${within.ur} سب سے ${worst ? 'آلودہ' : 'صاف'} ضلع ${first.ur} تھا، اوسط ${rows[0].v} مائیکروگرام۔ اس کے بعد ${second.ur}، ${rows[1].v}۔`,
    ),
    card: { kind: 'bars', rows, worst },
    src: [PAQI],
    go: [GO.map],
    next: [worst ? ASK.clean : ASK.dirty, ASK.now(first), ASK.vs(first)],
  }
}

function versus(ids: string[], when: When | null): Reply {
  const span: Span = when?.kind === 'day' ? [when.i, when.i + 1] : when?.kind === 'now' ? [LAST, PN] : when?.kind === 'month' ? monthDays(when.k) : yearDays(when?.kind === 'year' ? when.y : Y1)
  const rows = ids
    .slice(0, 5)
    .map((e) => ({ d: e, v: mean(dist(e), span) }))
    .sort((e, t) => e.v - t.v)
  const best = dist(rows[0].d)
  const last = dist(rows[rows.length - 1].d)
  const lo = rows[0].v
  const hi = rows[rows.length - 1].v
  const within =
    when?.kind === 'day' || when?.kind === 'now'
      ? bi(`on ${dayName(span[0]).en}`, `${dayName(span[0]).ur} کو`)
      : when?.kind === 'month'
        ? bi(`in ${monthName(when.k).en}`, `${monthName(when.k).ur} میں`)
        : bi(`in ${yearName(when?.kind === 'year' ? when.y : Y1).en}`, yearName(when?.kind === 'year' ? when.y : Y1).ur)
  return {
    say:
      lo === hi
        ? bi(`They tied. Both averaged ${lo} µg/m³ ${within.en}.`, `دونوں برابر رہے۔ ${within.ur} دونوں کا اوسط ${lo} مائیکروگرام تھا۔`)
        : bi(`${best.en} was cleaner ${within.en}: ${lo} µg/m³ against ${hi} in ${last.en}.`, `${within.ur} ${best.ur} زیادہ صاف رہا، ${lo} مائیکروگرام، جبکہ ${last.ur} میں ${hi}۔`),
    card: { kind: 'bars', rows, worst: false },
    src: [PAQI],
    go: [{ to: '/punjab', at: 'compare', say: bi('Compare month by month', 'مہینہ بہ مہینہ موازنہ') }],
    next: [ASK.worst(last), ASK.worst(best), ASK.clean],
  }
}

function goOut(D: District): Reply {
  const v = D.v[LAST]
  const band = bandOf(v).i
  const on = dayName(LAST)
  const ADVICE = [
    bi('Go outside and enjoy it.', 'باہر جائیں اور لطف اٹھائیں۔'),
    bi('Most people are fine. If smoke bothers you easily, keep outdoor exercise shorter or lighter.', 'زیادہ تر لوگوں کے لیے ٹھیک ہے۔ اگر دھواں آپ کو جلدی تنگ کرتا ہے تو باہر ورزش مختصر یا ہلکی رکھیں۔'),
    bi('Children, older people and anyone with asthma or a heart condition should make outdoor effort shorter and lighter.', 'بچے، بزرگ اور دمے یا دل کے مریض باہر کی محنت مختصر اور ہلکی کریں۔'),
    bi('Everyone should cut down on long or heavy effort outside. Sensitive people should skip it.', 'سب باہر لمبی یا بھاری مشقت کم کریں۔ حساس لوگ اس سے بچیں۔'),
    bi('Skip long or heavy effort outside. Sensitive people should do no physical activity outdoors.', 'باہر لمبی یا بھاری مشقت سے بچیں۔ حساس لوگ باہر کوئی جسمانی سرگرمی نہ کریں۔'),
    bi('Nobody should do physical activity outdoors. Sensitive people should stay in and keep activity low.', 'کوئی بھی باہر جسمانی سرگرمی نہ کرے۔ حساس لوگ اندر رہیں اور سرگرمی کم رکھیں۔'),
  ]
  return {
    say: bi(
      `I cannot see today’s air from here, so check the live estimate first. On ${on.en}, my last day, ${D.en} was at ${v} µg/m³. For a day like that: ${ADVICE[band].en} This is general advice, not your doctor’s.`,
      `میں یہاں سے آج کی ہوا نہیں دیکھ سکتا، اس لیے پہلے تازہ تخمینہ دیکھیں۔ میرے آخری دن، ${on.ur} کو، ${D.ur} میں ${v} مائیکروگرام تھا۔ ایسے دن کے لیے: ${ADVICE[band].ur} یہ عمومی مشورہ ہے، آپ کے ڈاکٹر کا نہیں۔`,
    ),
    card: { kind: 'days', d: D.id, i: LAST },
    src: ['noaa-aqi-msgs', 'epa-aqi-2024', PAQI],
    go: [GO.live, GO.coach],
    next: [ASK.mask, ASK.winter, ASK.worst(D)],
  }
}

/** What people ask that is not a number. The first four win over everything else in the question. */
const TOPICS: [RegExp, Reply][] = [
  // someone in trouble comes before everything else
  [
    /asthma attack|inhaler|can'?t breathe|cannot breathe|دمے کا دورہ|انہیلر|سانس نہیں آ/,
    {
      say: bi(
        'Sit up straight and use the reliever inhaler. Call 1122 now if they get worse, are no better after the most puffs allowed, or have no inhaler. The full steps are one tap away.',
        CHECKED.urduAsthma ? 'سیدھے بیٹھیں اور آرام دینے والا انہیلر لیں۔ حالت بگڑے، زیادہ سے زیادہ پف کے بعد بھی بہتری نہ ہو، یا انہیلر نہ ہو تو فوراً 1122 پر کال کریں۔ پورے قدم ایک ٹیپ پر ہیں۔' : 'فوراً 1122 پر کال کریں۔ اردو ہدایات ابھی جانچی جا رہی ہیں، اس لیے پورے قدم فی الحال انگریزی میں ہیں، ایک ٹیپ پر۔',
      ),
      tel: '1122',
      src: ['nhs-asthma', 'rescue-1122'],
      go: [GO.aid],
    },
  ],
  [
    /\bmasks?\b|n95|kn95|surgical|dupatta|ماسک|دوپٹہ/,
    {
      say: bi(
        'A well-fitted N95 cuts smoke particles a lot. A surgical mask sits loosely, so smoke slips around the sides. Do not rely on cloth, a dupatta or a dust mask. No N95 stops gases.',
        'اچھی طرح فٹ N95 دھوئیں کے ذرات بہت کم کرتا ہے۔ سرجیکل ماسک ڈھیلا ہوتا ہے، دھواں اطراف سے گزر جاتا ہے۔ کپڑے، دوپٹے یا ڈسٹ ماسک پر بھروسا نہ کریں۔ N95 گیسیں نہیں روکتا۔',
      ),
      src: ['epa-lungs', 'uc-masks', 'epa-reduce'],
      go: [GO.masks],
      next: [ASK.out, bi('How do I clean a room?', 'کمرے کی ہوا کیسے صاف کروں؟'), ASK.cause],
    },
  ],
  [
    /purifier|filter|clean (a|the|my) (room|air)|indoors?|inside|window|پیوریفائر|فلٹر|کمر|گھر کے اندر|kamra|ghar (ke|k) andar/,
    {
      say: bi(
        'Choose one room the whole family will stay in. Shut its windows and doors, then run an air purifier. Taping a high-efficiency filter to a box fan made in 2012 or later is a cheaper stand-in. Open up again when the air clears.',
        'ایک کمرہ چنیں جس میں پورا گھر رہے۔ کھڑکیاں دروازے بند کریں اور ایئر پیوریفائر چلائیں۔ 2012 یا بعد کے باکس فین پر اچھا فلٹر لگانا سستا متبادل ہے۔ ہوا صاف ہو تو کھول دیں۔',
      ),
      src: ['epa-reduce', 'wa-doh'],
      go: [GO.size, GO.room],
      next: [ASK.mask, ASK.out, ASK.winter],
    },
  ],
  [
    /\b(child|children|kids?|baby|babies|son|daughter)\b|bach+[aey]|بچ[ےہوا]/,
    {
      say: bi(
        'For their size, young children breathe more air than adults. WHO links dirty air in childhood to weaker lung growth, infections and worse asthma. On bad days keep hard play indoors.',
        'اپنے وزن کے لحاظ سے چھوٹے بچے بڑوں سے زیادہ ہوا اندر لیتے ہیں۔ عالمی ادارۂ صحت بچپن کی آلودہ ہوا کو پھیپھڑوں کی کمزور نشوونما، انفیکشن اور بگڑتے دمے سے جوڑتا ہے۔ خراب دنوں میں بھاگ دوڑ والا کھیل اندر رکھیں۔',
      ),
      src: ['epa-inhale', 'who-news-2021', 'noaa-aqi-msgs'],
      go: [GO.coach],
      next: [ASK.out, ASK.mask],
    },
  ],
  [
    /beijing|krak[oó]w|other cit|solved?\b|بیجنگ|کراکوف|دوسرے شہر/,
    {
      say: bi(
        'Yes, it has been done. Beijing’s yearly PM2.5 fell from 89.5 in 2013 to 27 in 2025, by the city’s own figures. Kraków’s fell 40% from 2010 to 2021. Neither did it with one rule or in one year.',
        'جی ہاں، یہ ہو چکا ہے۔ شہر کے اپنے اعداد کے مطابق بیجنگ کا سالانہ PM2.5 2013 میں 89.5 سے 2025 میں 27 پر آ گیا۔ کراکوف میں 2010 سے 2021 تک 40% کمی آئی۔ کسی نے یہ ایک قاعدے یا ایک سال میں نہیں کیا۔',
      ),
      src: ['beijing-2025', 'krakow-ban'],
      go: [GO.cities],
    },
  ],
  [
    /\b(right to|rights?|constitution|9a|fine for|fines|law)\b|آئین|حقوق|جرمان|قانون/,
    {
      say: bi(
        'Article 9A of the Constitution, added in October 2024, says every person is entitled to a clean, healthy and sustainable environment. Punjab’s 2023 smog rules also set fines for burning garbage, smoking vehicles and kilns.',
        'آئین کا آرٹیکل 9A، جو اکتوبر 2024 میں شامل ہوا، کہتا ہے کہ ہر شخص صاف، صحت مند اور پائیدار ماحول کا حقدار ہے۔ پنجاب کے 2023 کے سموگ قواعد کچرا جلانے، دھواں دیتی گاڑیوں اور بھٹوں پر جرمانے بھی رکھتے ہیں۔',
      ),
      src: ['article-9a', 'tribune-fines'],
      go: [GO.rights],
    },
  ],
  [
    /\b(heart attack|stroke|brain|dementia|pregnan\w*|what does (smog|it) do)\b|دماغ|فالج|حمل|دل کا دورہ/,
    {
      say: bi(
        'Fine particles can trigger heart attacks and strokes, irritate the lungs and are likely to slow the growth of children’s lungs. Chest pain or trouble breathing is an emergency: call 1122.',
        'باریک ذرات دل کے دورے اور فالج کا سبب بن سکتے ہیں، پھیپھڑوں میں جلن پیدا کرتے ہیں، اور ان سے بچوں کے پھیپھڑوں کی نشوونما کم ہونے کا امکان ہے۔ سینے کا درد یا سانس کی دشواری ایمرجنسی ہے: 1122 پر کال کریں۔',
      ),
      src: ['epa-heart', 'epa-course'],
      go: [GO.body],
    },
  ],
  [
    /\b(wedding|shaadi|shadi|match|party|picnic|event|exam|plan ahead)\b|شادی|میچ|تقریب|پکنک/,
    {
      say: bi(
        'Pick the month on the Your day page. It shows every real day of that month in the last two years, so you can choose a kinder one. It is a record, not a forecast.',
        '"آپ کا دن" کے صفحے پر مہینہ چنیں۔ وہ اس مہینے کا ہر اصل دن دکھاتا ہے، پچھلے دو سال کا، تاکہ آپ بہتر مہینہ چن سکیں۔ یہ ریکارڈ ہے، پیش گوئی نہیں۔',
      ),
      src: ['paqi-data'],
      go: [GO.plan],
    },
  ],
  [
    /report|complain|helpline|1373|shikayat|شکایت|ہیلپ ?لائن/,
    {
      say: bi(
        'To report burning waste, smoky kilns, vehicles or factories, call 1373, Punjab’s smog helpline, or use the Green Punjab app.',
        'جلتے کچرے، دھواں چھوڑتے بھٹوں، گاڑیوں یا فیکٹریوں کی شکایت کے لیے 1373 پر کال کریں، جو پنجاب کی سموگ ہیلپ لائن ہے، یا گرین پنجاب ایپ استعمال کریں۔',
      ),
      tel: '1373',
      src: ['green-punjab'],
      go: [GO.report, GO.calls],
    },
  ],
  [
    /india|border|easterly|wind|hawa (le|la)|بھارت|انڈیا|سرحد|مشرقی ہوا/,
    {
      say: bi(
        'People disagree. PAQI’s 2025 report says most of Pakistan’s smog is made inside its own airsheds. Punjab’s environment agency rejected that, and in November 2025 the government said easterly winds were carrying polluted air in from India.',
        'اس پر اختلاف ہے۔ PAQI کی 2025 کی رپورٹ کے مطابق زیادہ تر سموگ پاکستان کی اپنی فضا میں بنتی ہے۔ پنجاب کے ماحولیاتی ادارے نے یہ مسترد کیا، اور نومبر 2025 میں حکومت نے کہا کہ مشرقی ہوائیں بھارت سے آلودہ ہوا لا رہی ہیں۔',
      ),
      src: ['dawn-paqi', 'profit-epa-rejects', 'dailytimes-easterly'],
      go: [GO.shares],
      next: [ASK.cause, ASK.winter],
    },
  ],
  [
    /crop|stubble|farm|rice|parali|فصل|پرالی|باقیات|کسان/,
    {
      say: bi(
        'Crop fires add to the load in the burning season, but over a year they are not the largest source. FAO put farming at 20% of Punjab’s emissions. The Urban Unit put crop burning at 3.9% in Lahore.',
        'فصلوں کی آگ موسم میں اضافہ کرتی ہے، مگر پورے سال میں یہ سب سے بڑا ذریعہ نہیں۔ FAO کے مطابق پنجاب کے اخراج میں زراعت کا حصہ 20% ہے۔ اربن یونٹ کے مطابق لاہور میں فصلیں جلانے کا حصہ 3.9% ہے۔',
      ),
      src: ['fao-rsmog', 'news-urban-unit'],
      go: [GO.shares],
      next: [ASK.cause, ASK.winter],
    },
  ],
  [
    /winter|cold|inversion|sardi|سردی|سردیوں|الٹاو/,
    {
      say: bi(
        'In winter a layer of warm air can sit on top of the cold air near the ground, like a lid. The smoke has nowhere to go, so it builds up. Still air and cool nights make it worse.',
        'سردیوں میں گرم ہوا کی ایک تہہ زمین کے قریب ٹھنڈی ہوا پر ڈھکن کی طرح بیٹھ سکتی ہے۔ دھوئیں کو نکلنے کی جگہ نہیں ملتی اور وہ جمع ہوتا جاتا ہے۔ ساکن فضا اور ٹھنڈی راتیں اسے بگاڑتی ہیں۔',
      ),
      src: ['tns-smog', 'arab-pmd'],
      go: [GO.lid],
      next: [ASK.cause, ASK.dirty],
    },
  ],
  [
    /rain|barish|بارش/,
    {
      say: bi(
        'Rain gives a break, not an end. In December 2025 wind and light rain eased the smog, but an expert told The Express Tribune the season’s air was not much better overall.',
        'بارش وقفہ دیتی ہے، خاتمہ نہیں۔ دسمبر 2025 میں ہوا اور ہلکی بارش سے سموگ گھٹی، مگر ایک ماہر نے ایکسپریس ٹریبیون کو بتایا کہ مجموعی طور پر موسم کی ہوا زیادہ بہتر نہ تھی۔',
      ),
      src: ['tribune-relief'],
      next: [ASK.winter, ASK.clean],
    },
  ],
  [
    /ulez|low.?emission|clean air zone|london|یو ?لیز|لندن/,
    {
      say: bi(
        'London charges its most polluting vehicles to drive in a zone called ULEZ. This site has a page that explains it in plain words and lets you design one for Lahore.',
        'لندن سب سے آلودہ گاڑیوں سے ایک زون میں چلنے کے پیسے لیتا ہے، جسے ULEZ کہتے ہیں۔ اس سائٹ کا ایک صفحہ اسے سادہ الفاظ میں سمجھاتا ہے اور آپ لاہور کے لیے اپنا زون بنا سکتے ہیں۔',
      ),
      src: ['tfl-factsheet'],
      go: [GO.ulez],
    },
  ],
  [
    /\bdie|death|deaths|life|lives|kill|years lost|اموات|موت|زندگی|عمر|\bmaut\b|zindagi/,
    {
      say: bi(
        'PAQI’s report estimates 128,000 early deaths a year in Pakistan and an average of 3.9 years of life lost, up to seven in Lahore. These are model estimates, and others differ. Chicago’s index gave 3.7 to 4.6 years for Punjab, Islamabad and KP.',
        'PAQI کی رپورٹ کے تخمینے کے مطابق پاکستان میں سالانہ 128,000 قبل از وقت اموات ہوتی ہیں اور زندگی کے اوسطاً 3.9 برس کم ہوتے ہیں، لاہور میں سات تک۔ یہ ماڈل کے تخمینے ہیں اور دوسرے مختلف ہیں۔ شکاگو کے انڈیکس نے پنجاب، اسلام آباد اور کے پی کے لیے 3.7 سے 4.6 برس بتائے۔',
      ),
      src: ['paqi-report', 'tribune-paqi', 'aqli'],
      go: [{ to: '/causes', at: 'cost', say: bi('See the months of life', 'زندگی کے مہینے دیکھیں') }],
      next: [ASK.mask, ASK.cause],
    },
  ],
  [
    /cause|source of|who makes|who is making|why (is there|do we|so much) |blame|traffic|cars?\b|transport|factor(y|ies)|kiln|wajah|kyun|kyon|وجہ|کیوں|ٹرانسپورٹ|گاڑی|فیکٹری|بھٹ/,
    {
      say: bi(
        'Transport comes first in all three studies on this site. PAQI’s 2025 report puts Lahore’s fine particles at 35% transport, 28% industry and 17% brick kilns. The other two count different things, so their shares differ.',
        'اس سائٹ کے تینوں مطالعوں میں ٹرانسپورٹ سب سے آگے ہے۔ PAQI کی 2025 کی رپورٹ کے مطابق لاہور کے باریک ذرات میں 35% ٹرانسپورٹ، 28% صنعت اور 17% اینٹوں کے بھٹے ہیں۔ باقی دو کچھ اور گنتے ہیں، اس لیے ان کے حصے مختلف ہیں۔',
      ),
      src: ['paqi-report', 'dawn-paqi', 'fao-rsmog'],
      go: [GO.shares],
      next: [ASK.winter, bi('Is it from India?', 'کیا یہ بھارت سے آتی ہے؟'), bi('Is it the crop fires?', 'کیا یہ فصلوں کی آگ ہے؟')],
    },
  ],
  [
    /\baqi\b|اے کیو آئی|air quality index/,
    {
      say: bi(
        'AQI turns several pollutants into one score. An AQI of 300 is not 300 µg/m³, so never mix the two. My numbers are all µg/m³.',
        'AQI کئی آلودگیوں کو ایک اسکور میں بدلتا ہے۔ 300 کا AQI 300 مائیکروگرام نہیں، اس لیے دونوں کو نہ ملائیں۔ میرے تمام اعداد مائیکروگرام میں ہیں۔',
      ),
      src: ['epa-aqi-2024'],
      go: [GO.aqi],
      next: [ASK.pm, bi('What is the limit?', 'حد کیا ہے؟')],
    },
  ],
  [
    /limit|guideline|standard|safe level|\bwho\b (say|limit|guide)|حد |حد$|معیار|محفوظ/,
    {
      say: bi(
        'The WHO guideline is 15 µg/m³ of PM2.5 over a day. Punjab’s own daily limit is 35. On this site a day at 15 or less is called an open-sky day.',
        'عالمی ادارۂ صحت کی حد ایک دن میں 15 مائیکروگرام PM2.5 ہے۔ پنجاب کی اپنی روزانہ حد 35 ہے۔ اس سائٹ پر 15 یا کم والا دن کھلے آسمان کا دن کہلاتا ہے۔',
      ),
      src: [WHO_24H, CREA],
      go: [GO.sky],
      next: [ASK.clean, ASK.pm],
    },
  ],
  [
    /pm ?2|particle|پی ایم|ذرات/,
    {
      say: bi(
        'PM2.5 means particles 2.5 micrometres wide or smaller. That is small enough to reach deep into your lungs.',
        'PM2.5 سے مراد 2.5 مائیکرومیٹر یا اس سے چھوٹے ذرات ہیں۔ اتنے چھوٹے کہ پھیپھڑوں کی گہرائی تک پہنچ جاتے ہیں۔',
      ),
      src: ['fastco-pm'],
      next: [bi('What is the limit?', 'حد کیا ہے؟'), ASK.cause],
    },
  ],
  [
    /\bfog\b|what is smog|smog kya|dhund|دھند|سموگ کیا/,
    {
      say: bi(
        'Fog is water. Smog is fog mixed with pollution: nitrogen and sulphur oxides, smoke and fine particles.',
        'دھند پانی ہے۔ سموگ دھند میں ملی آلودگی ہے، یعنی نائٹروجن اور سلفر کے آکسائیڈ، دھواں اور باریک ذرات۔',
      ),
      src: ['fao-rsmog'],
      next: [ASK.cause, ASK.winter],
    },
  ],
  [
    /data|source|where.*(number|from)|trust|accurate|real|estimate|ڈیٹا|ماخذ|اعداد|تخمین|بھروس/,
    {
      say: bi(
        `My daily numbers come from the Pakistan Air Quality Initiative, for all 36 districts from 1 January 2025 to ${dayName(LAST).en}. Some days are monitor readings and the rest are PAQI’s estimates, and I tell you which.`,
        `میرے روزانہ اعداد پاکستان ایئر کوالٹی انیشی ایٹو کے ہیں، تمام 36 اضلاع کے لیے، 1 جنوری 2025 سے ${dayName(LAST).ur} تک۔ کچھ دن مانیٹر کی پیمائش ہیں اور باقی PAQI کے تخمینے، اور میں بتاتا ہوں کون سا کیا ہے۔`,
      ),
      src: [PAQI, 'smog-replay'],
      go: [GO.about],
    },
  ],
  [
    /are you (an? )?(ai|bot|robot|human|real)|who are you|your name|ghutroo|what can you|help|تم کون|آپ کون|نام کیا|غٹرو|مدد|tum kaun|aap kaun|naam kya/,
    {
      say: bi(
        'I am Ghutroo, a rooftop pigeon. I am not an AI. I look things up in this site’s own data, so I only know Punjab’s air. Give me a district and a date, or ask about masks, causes or limits.',
        'میں غٹرو ہوں، چھتوں کا کبوتر۔ میں اے آئی نہیں ہوں۔ میں اسی سائٹ کے ڈیٹا میں دیکھتا ہوں، اس لیے صرف پنجاب کی ہوا جانتا ہوں۔ کوئی ضلع اور تاریخ بتائیں، یا ماسک، وجوہات یا حدود کا پوچھیں۔',
      ),
      next: [bi('Kasur on 10 November', 'قصور 10 نومبر'), ASK.dirty, ASK.mask],
    },
  ],
  [/hungry|food|eat|grain|bhook|dana|بھوک|دانہ|کھان/, { say: bi('Always. The Feed button drops me some grain.', 'ہمیشہ۔ "دانہ ڈالیں" والا بٹن میرے لیے دانہ گراتا ہے۔'), next: [ASK.dirty, ASK.cause] }],
  [/thank|shukr|meherbani|شکری|مہربانی/, { say: bi('You are welcome. Breathe easy.', 'کوئی بات نہیں۔ کھل کر سانس لیں۔'), next: [ASK.clean, ASK.mask] }],
  [
    /^(hi|hello|hey|salam|salaam|assalam|aoa|adaab|سلام|السلام|ہیلو|آداب)\b|^(سلام|السلام|ہیلو|آداب)/,
    { say: bi('Walaikum salam! Which district are you in?', 'وعلیکم السلام! آپ کس ضلع میں ہیں؟'), next: [bi('Lahore', 'لاہور'), bi('Faisalabad', 'فیصل آباد'), bi('Multan', 'ملتان'), bi('Rawalpindi', 'راولپنڈی')] },
  ],
]

const DISTRESS = /want to die|kill (myself|my self)|suicid|end my life|dont want to live|do not want to live|self harm|marna chahta|marna chahti|khudkushi|خودکشی|مرنا چاہت|جینا نہیں/

// asthma, masks, purifier, heart and brain, report, deaths: these are asked with a place or a date in the same breath
const FIRST = [0, 1, 2, 6, 8, 14].map((e) => TOPICS[e])

const URGENT =
  /chest pain|cant breathe|cannot breathe|can not breathe|trouble breathing|struggl\w+ (to|with) breath|blue lips|difficulty breathing|hard to breathe|emergency|1122|saans nahi|sans nahi|seene (mein|me|mai) dard|سینے میں درد|سانس نہیں|سانس لینے میں|ہونٹ نیلے|ایمرجنسی/

const ELSEWHERE =
  /\b(karachi|islamabad|peshawar|quetta|hyderabad|sukkur|delhi|new delhi|mumbai|sindh|kpk|balochistan|kashmir|gilgit|abbottabad|swat|amritsar)\b|کراچی|اسلام ?آباد|پشاور|کوئٹہ|حیدر ?آباد|سندھ|بلوچستان|کشمیر|گلگت|دہلی/

export function answer(text: string, mem: Memory): Reply {
  const q = plain(text)
  const { ids, rest } = findDistricts(q)
  const when = findWhen(rest)
  const D = dist(ids[0] ?? mem.d ?? savedDistrict())
  if (ids[0]) {
    mem.d = ids[0]
  }
  if (DISTRESS.test(q))
    return {
      say: bi(
        'I am only a pigeon who knows about air, but that matters far more than air. Please tell someone you trust how you feel right now. If you might be in danger, call 1122 or go to the nearest hospital.',
        'میں تو بس ہوا کے بارے میں جاننے والا کبوتر ہوں، مگر یہ بات ہوا سے کہیں زیادہ اہم ہے۔ براہ کرم ابھی کسی ایسے شخص کو بتائیں جس پر آپ کو بھروسا ہے۔ اگر آپ خطرے میں ہو سکتے ہیں تو 1122 پر کال کریں یا قریبی ہسپتال جائیں۔',
      ),
      tel: '1122',
      src: ['rescue-1122'],
    }
  if (URGENT.test(q))
    return {
      say: bi(
        'If someone is struggling to breathe, has chest pain or has blue lips, call 1122 now. Do not wait for the air to clear.',
        'اگر کسی کو سانس لینے میں دشواری ہو، سینے میں درد ہو یا ہونٹ نیلے ہوں تو ابھی 1122 پر کال کریں۔ ہوا صاف ہونے کا انتظار نہ کریں۔',
      ),
      tel: '1122',
      src: ['rescue-1122'],
      go: [GO.calls],
    }
  if (ELSEWHERE.test(q) && !ids.length)
    return { say: bi('I only know Punjab’s 36 districts for now. The other provinces come later.', 'ابھی میں صرف پنجاب کے 36 اضلاع جانتا ہوں۔ باقی صوبے بعد میں آئیں گے۔'), next: [ASK.now(D), ASK.dirty, ASK.clean] }
  if (when?.kind === 'out')
    return {
      say: bi(
        `My district record runs from 1 January 2025 to ${dayName(LAST).en}, and that date is outside it. Lahore has an older record from 2019 on its own page.`,
        `میرا ضلعی ریکارڈ 1 جنوری 2025 سے ${dayName(LAST).ur} تک ہے، اور وہ تاریخ اس سے باہر ہے۔ لاہور کا 2019 سے پرانا ریکارڈ الگ صفحے پر ہے۔`,
      ),
      src: [PAQI],
      go: [{ to: '/ledger', say: bi('Open Lahore’s long record', 'لاہور کا طویل ریکارڈ کھولیں') }],
      next: [ASK.now(D), ASK.worst(D)],
    }
  if (/school|college|اسکول|سکول|کالج/.test(rest) && /shut|clos|open|holiday|chutti|band|بند|کھل|چھٹی/.test(rest))
    return {
      say: bi(
        'I do not follow daily orders, so I cannot say if schools are open. Check with the school or the Punjab government. I can tell you how the air has been.',
        'میں روزانہ کے احکامات نہیں دیکھتا، اس لیے نہیں بتا سکتا کہ اسکول کھلے ہیں یا نہیں۔ اسکول یا حکومت پنجاب سے پوچھیں۔ ہوا کیسی رہی، یہ میں بتا سکتا ہوں۔',
      ),
      next: [ASK.now(D), ASK.out, ASK.mask],
    }
  const first = ids.length ? undefined : FIRST.find(([e]) => e.test(rest.trim()))
  if (first) return first[1]
  const bad = /worst|dirtiest|most polluted|highest|gand[aeiy]|kharab|bura|بدترین|خراب|آلودہ|گند|زیادہ آلودگی/.test(rest)
  const good = /best|cleanest|clearest|lowest|least polluted|\bsaaf\b|\bsaf\b|صاف|بہترین|کم آلودہ/.test(rest)
  const aboutPlaces = /district|city|cities|place|where|which|zila|shehar|sheher|kaun ?s[ai]|ضلع|اضلاع|شہر|کہاں|کون سا/.test(rest)
  const aboutDays = /\bdays?\b|\bdin\b|\bdate\b|\bwhen\b|\bkab\b| دن|تاریخ|کب/.test(rest)
  if (ids.length > 1) return versus(ids, when)
  if (/\b(vs|versus|compare|than|or|ya)\b|موازنہ|مقابلہ/.test(rest) && ids.length === 1 && mem.d && savedDistrict() !== ids[0] && /vs|versus|compare|than|موازنہ|مقابلہ/.test(rest))
    return versus([savedDistrict(), ids[0]], when)
  if (/cigar|sigret|smok(e|ing) (a|how)|سگریٹ/.test(rest)) {
    const e: Span = when?.kind === 'day' ? [when.i, when.i + 1] : when?.kind === 'now' ? [LAST, PN] : when?.kind === 'month' ? monthDays(when.k) : yearDays(when?.kind === 'year' ? when.y : Y1)
    const t = mean(D, e)
    const n = (t / CIG).toFixed(1)
    const r =
      when?.kind === 'day' || when?.kind === 'now'
        ? bi(`On ${dayName(e[0]).en}`, `${dayName(e[0]).ur} کو`)
        : when?.kind === 'month'
          ? bi(`In ${monthName(when.k).en}`, `${monthName(when.k).ur} میں`)
          : bi(`In ${yearName(when?.kind === 'year' ? when.y : Y1).en}`, yearName(when?.kind === 'year' ? when.y : Y1).ur)
    return {
      say: bi(
        `${r.en}, ${D.en} averaged ${t} µg/m³. By Berkeley Earth’s rough rule that did about the harm of ${n} ${n === '1.0' ? 'cigarette' : 'cigarettes'} a day. It compares whole populations, not your own lungs.`,
        `${r.ur} ${D.ur} کا اوسط ${t} مائیکروگرام رہا۔ برکلے ارتھ کے موٹے اصول کے مطابق یہ روزانہ تقریباً ${n} سگریٹ جتنا نقصان ہے۔ یہ پوری آبادیوں کا موازنہ ہے، آپ کے پھیپھڑوں کا نہیں۔`,
      ),
      src: ['berkeley-cig', PAQI],
      go: [GO.mine],
      next: [ASK.worst(D), ASK.vs(D), ASK.mask],
    }
  }
  if ((bad || good) && /\bmonths?\b|mahin|مہین/.test(rest)) {
    const e = Object.keys(D.m)
      .filter((e) => when?.kind !== 'year' || +e.slice(0, 4) === when.y)
      .sort((e, t) => (bad ? D.m[t] - D.m[e] : D.m[e] - D.m[t]))[0]
    return {
      say: bi(
        `${D.en}’s ${bad ? 'worst' : 'cleanest'} full month${when?.kind === 'year' ? ` in ${when.y}` : ' since January 2025'} was ${monthName(e).en}, averaging ${Math.round(D.m[e])} µg/m³.`,
        `${when?.kind === 'year' ? `${when.y} میں` : 'جنوری 2025 سے اب تک'} ${D.ur} کا ${bad ? 'بدترین' : 'سب سے صاف'} مکمل مہینہ ${monthName(e).ur} تھا، اوسط ${Math.round(D.m[e])} مائیکروگرام۔`,
      ),
      card: { kind: 'year', d: D.id, y: +e.slice(0, 4) },
      src: [PAQI],
      next: [ASK.worst(D), ASK.winter, ASK.vs(D)],
    }
  }
  if ((bad || good) && ids.length && !aboutPlaces) return extreme(D, bad, when)
  if ((bad || good) && (aboutPlaces || !aboutDays) && !ids.length) return ranking(bad, when)
  if (bad || good) return ids.length || !aboutPlaces ? extreme(D, bad, when) : ranking(bad, when)
  if (/open.?sky|clean days?|good days?|how many|کھلے آسمان|کتنے دن|kitne din/.test(rest)) return { ...oneYear(D, when?.kind === 'year' ? when.y : Y1), go: [GO.sky] }
  if (/go out|go outside|outside|exercise|\brun\b|running|jog|walk|cricket|football|play|gym|school|bahar|bahir|warzish|sair|باہر|ورزش|دوڑ|چہل|سیر|کھیل|اسکول|سکول/.test(rest) && !/shut|clos|بند/.test(rest))
    return goOut(D)
  if (when?.kind === 'next')
    return {
      say: bi(
        'I only keep the past. For the next three days there is a live model estimate on the Punjab page. It is a forecast from Copernicus, not a monitor.',
        'میں صرف گزرا ہوا رکھتا ہوں۔ اگلے تین دن کے لیے پنجاب والے صفحے پر ماڈل کا تازہ تخمینہ ہے۔ یہ کوپرنیکس کی پیش گوئی ہے، مانیٹر نہیں۔',
      ),
      src: ['open-meteo'],
      go: [GO.live],
      next: [ASK.now(D), ASK.out],
    }
  const topic = !ids.length || !when ? TOPICS.find(([e]) => e.test(rest.trim())) : undefined
  return topic && !(ids.length && /^(\s|how|is|the|air|in|of|what|about|and|was|kaisa|kaisi|hai|ہے|کیسا|کیسی|ہوا|کی|کا|اور|میں)*$/.test(rest))
    ? topic[1]
    : when?.kind === 'day'
      ? oneDay(D, when.i)
      : when?.kind === 'month'
        ? oneMonth(D, when.k)
        : when?.kind === 'year'
          ? oneYear(D, when.y)
          : ids.length || when?.kind === 'now' || /how is|how was|\bair\b|smog|ہوا|سموگ|hawa|kaisa|کیسا|کیسی/.test(rest)
            ? { ...oneDay(D, LAST, bi('My latest day is not today, so check the live estimate for right now. ', 'میرا تازہ ترین دن آج کا نہیں، ابھی کے لیے تازہ تخمینہ دیکھیں۔ ')), go: [GO.live, GO.map] }
            : {
                lost: true,
                say: bi(
                  'I do not know that one. I only look things up on this site, and I would rather say so than guess. Try a district and a date.',
                  'یہ مجھے نہیں معلوم۔ میں صرف اس سائٹ میں دیکھتا ہوں، اور اندازہ لگانے سے بہتر ہے کہ صاف بتا دوں۔ کوئی ضلع اور تاریخ آزمائیں۔',
                ),
                next: [bi(`${D.en} on 1 November`, `${D.ur} 1 نومبر`), ASK.dirty, ASK.cause, ASK.mask],
              }
}

export const starters = (D: District) => [ASK.now(D), ASK.dirty, ASK.out, ASK.mask, ASK.cause]
