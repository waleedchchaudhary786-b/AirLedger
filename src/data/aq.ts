import raw from './lahore-pm25.json'

/**
 * REAL data. Daily mean PM2.5 (µg/m³) at the U.S. Consulate Lahore monitor, built from
 * preliminary EPA AirNow data. A day counts only with ≥ 18 of 24 valid hours; a month only
 * with ≥ 15 such days. Everything else is a gap. Nothing is filled in.
 */
export type Month = { m: string; mean: number | null; days: number }
export const META = raw.meta
export const DAYS = raw.days as [string, number | null][]
export const MONTHS_S = raw.months as Month[]
export const N = MONTHS_S.length
export const LAST_HOURS = raw.lastDayHours as (number | null)[]
export const LAST_DAY = META.lastComplete
export const LAST_VALUE = DAYS.find(([d]) => d === LAST_DAY)![1] as number
export const YEARS = Array.from(new Set(MONTHS_S.map((m) => +m.m.slice(0, 4))))
export const MAX_MONTH = Math.max(...MONTHS_S.map((m) => m.mean ?? 0))
export const YMAX = Math.ceil(MAX_MONTH / 50) * 50

const valid = DAYS.filter((d): d is [string, number] => d[1] != null)
export const STATS = {
  complete: valid.length,
  total: DAYS.length,
  worst: valid.reduce((a, b) => (b[1] > a[1] ? b : a)),
  best: valid.reduce((a, b) => (b[1] < a[1] ? b : a)),
  aboveWho: valid.filter((d) => d[1] > 15).length,
  mean: Math.round((valid.reduce((s, d) => s + d[1], 0) / valid.length) * 10) / 10,
}
export const dayValue = (iso: string) => DAYS.find(([d]) => d === iso)?.[1] ?? null
export const monthIndex = (iso: string) => MONTHS_S.findIndex((m) => m.m === iso.slice(0, 7))

/** Average of the monthly means for each calendar month, over the years that have one. */
export const SEASON = Array.from({ length: 12 }, (_, k) => {
  const vs = MONTHS_S.filter((m) => +m.m.slice(5) === k + 1 && m.mean != null).map((m) => m.mean as number)
  return { k, mean: vs.length ? Math.round((vs.reduce((a, b) => a + b, 0) / vs.length) * 10) / 10 : null, years: vs.length }
})

export const MONTHS_LABEL = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ur: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'],
}
export const monthLabel = (m: string, lang: 'en' | 'ur') => `${MONTHS_LABEL[lang][+m.slice(5) - 1]} ${m.slice(0, 4)}`
