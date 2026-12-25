import { useMemo } from 'react'
import { BANDS, bandOf } from '../bands'
import { DAYS } from '../data/aq'
import { BY_ID, PMETA, pIndex } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang } from '../i18n'
import { Seen } from '../motion'

const US = new Map(DAYS)
const LHR = BY_ID.get('lahore')!
/** One record per window, never a mix: the U.S. monitor up to 17 Feb 2025, PAQI's Lahore average after it. */
const SWITCH = '2025-02-10'
const add = (iso: string, k: number) => new Date(Date.parse(iso + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10)

export function EventWindow({ date }: { date: string }) {
  const { l, lang } = useLang()
  const us = date <= SWITCH
  const pts = useMemo(() => Array.from({ length: 15 }, (_, k) => { const d = add(date, k - 7); return { k: k - 7, d, v: us ? US.get(d) ?? null : LHR.v[pIndex(d)] ?? null } }), [date, us])
  const mean = (a: typeof pts) => { const v = a.filter((p) => p.v != null).map((p) => p.v as number); return v.length >= 4 ? Math.round(v.reduce((s, n) => s + n, 0) / v.length) : null }
  const before = mean(pts.filter((p) => p.k < 0)), after = mean(pts.filter((p) => p.k > 0))
  if (pts.every((p) => p.v == null)) return <p className="ew text-[0.9rem]">{l({ en: `After our last day of data, ${fmtDate(PMETA.last, 'en')}.`, ur: `ہمارے ڈیٹا کے آخری دن، ${fmtDate(PMETA.last, 'ur')}، کے بعد۔` })}</p>
  const hi = Math.max(100, ...pts.map((p) => p.v ?? 0))
  return (
    <Seen className="ew">
      <div className="ew-bars" dir="ltr" role="img" aria-label={l({ en: `Daily PM2.5 in Lahore for seven days before and after ${fmtDate(date, 'en')}. Average before ${before ?? 'not available'}, after ${after ?? 'not available'}.`, ur: `${fmtDate(date, 'ur')} سے سات دن پہلے اور بعد لاہور کا روزانہ PM2.5۔` })}>
        {pts.map((p) => (
          <span key={p.k} className="ew-col" data-day={p.k === 0} title={`${fmtDate(p.d, lang)} · ${p.v ?? '–'}`}>
            {p.v == null ? <i className="ew-gap" /> : <i className="grow" style={{ height: `${Math.max(4, (p.v / hi) * 100)}%`, background: BANDS[bandOf(p.v).i].color, ['--d' as string]: `${(p.k + 7) * 35}ms` }} />}
          </span>
        ))}
      </div>
      <p className="mt-4 flex flex-wrap justify-between gap-x-4 text-[0.86rem]">
        <span>{l({ en: '7 days before', ur: '7 دن پہلے' })}: <strong><bdi dir="ltr">{before ?? '–'} µg/m³</bdi></strong></span>
        <span>{l({ en: '7 days after', ur: '7 دن بعد' })}: <strong><bdi dir="ltr">{after ?? '–'} µg/m³</bdi></strong></span>
      </p>
      <p className="mt-1 text-[0.82rem] opacity-85">{us ? l({ en: 'Lahore, U.S. Consulate monitor', ur: 'لاہور، امریکی قونصل خانے کا مانیٹر' }) : l({ en: 'Lahore, PAQI network average', ur: 'لاہور، PAQI نیٹ ورک کا اوسط' })}</p>
    </Seen>
  )
}
