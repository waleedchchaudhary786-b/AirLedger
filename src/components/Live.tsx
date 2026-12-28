import { useCallback, useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { DISTRICTS } from '../data/punjab'
import { useLang } from '../i18n'
import { Icon, SourceChip } from './Bits'

/**
 * LIVE MODEL ESTIMATE. Asked for by the reader's own browser from Open-Meteo, which serves the
 * Copernicus CAMS global forecast. No key, no cookie, and only the 36 district centres are sent.
 * It is a coarse model (about 45 km), so it is always labelled and never mixed into the record.
 */
export type Row = { cur: number; at: string; hours: { t: string; v: number }[]; days: { d: string; v: number }[] }
let cache: { rows: Row[]; got: number } | null = null

type Api = { current?: { time: string; pm2_5: number | null }; hourly?: { time: string[]; pm2_5: (number | null)[] } }
export async function load(signal: AbortSignal) {
  if (cache && Date.now() - cache.got < 20 * 60e3) return cache
  const q = new URLSearchParams({ latitude: DISTRICTS.map((d) => d.lat.toFixed(2)).join(), longitude: DISTRICTS.map((d) => d.lon.toFixed(2)).join(), current: 'pm2_5', hourly: 'pm2_5', timezone: 'Asia/Karachi', forecast_days: '4' })
  const r = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${q}`, { signal })
  if (!r.ok) throw new Error(String(r.status))
  const js = (await r.json()) as Api[]
  if (!Array.isArray(js) || js.length !== DISTRICTS.length) throw new Error('shape')
  const rows = js.map((j) => {
    if (!j.current || j.current.pm2_5 == null || !j.hourly) throw new Error('empty')
    const at = j.current.time
    const all = j.hourly.time.map((t, i) => ({ t, v: j.hourly!.pm2_5[i] })).filter((h): h is { t: string; v: number } => h.v != null)
    const by = new Map<string, number[]>()
    all.forEach((h) => { const d = h.t.slice(0, 10); if (d > at.slice(0, 10)) by.set(d, [...(by.get(d) ?? []), h.v]) })
    return { cur: j.current.pm2_5, at, hours: all.filter((h) => h.t >= at.slice(0, 13)).slice(0, 24), days: [...by].filter(([, a]) => a.length === 24).slice(0, 3).map(([d, a]) => ({ d, v: a.reduce((s, n) => s + n, 0) / 24 })) }
  })
  cache = { rows, got: Date.now() }
  return cache
}

/** The same estimate for other parts of the site. It asks once and shares the answer. */
export function useLive(want = true) {
  const [state, setState] = useState<'wait' | 'ok' | 'fail'>(cache ? 'ok' : 'wait'), [rows, setRows] = useState<Row[]>(cache?.rows ?? [])
  const go = useCallback(() => {
    const ac = new AbortController(), id = setTimeout(() => ac.abort(), 12000)
    setState('wait'); load(ac.signal).then((c) => { setRows(c.rows); setState('ok') }).catch(() => setState('fail')).finally(() => clearTimeout(id))
  }, [])
  useEffect(() => { if (want) go() }, [want, go])
  return { state, rows, again: go }
}

export function Live({ sel, onSel }: { sel: number; onSel: (i: number) => void }) {
  const { l, t, lang } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const near = useInView(ref, { once: true, margin: '300px' })
  const [state, setState] = useState<'wait' | 'ok' | 'fail'>('wait')
  const [rows, setRows] = useState<Row[]>([])
  const go = useCallback(() => {
    const ac = new AbortController()
    const id = setTimeout(() => ac.abort(), 12000)
    setState('wait')
    load(ac.signal).then((c) => { setRows(c.rows); setState('ok') }).catch(() => setState('fail')).finally(() => clearTimeout(id))
  }, [])
  useEffect(() => { if (near) go() }, [near, go])

  const r = rows[sel]
  const loc = lang === 'ur' ? 'ur-PK' : 'en-GB'
  const hour = (iso: string) => new Date(iso + ':00Z').toLocaleTimeString(loc, { hour: 'numeric', hour12: true, timeZone: 'UTC' })
  const dayN = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
  const best = r?.hours.length ? r.hours.reduce((a, b) => (b.v < a.v ? b : a)) : null
  const hi = r ? Math.max(60, ...r.hours.map((h) => h.v)) : 1
  const top = rows.map((x, i) => ({ i, v: x.cur })).sort((a, b) => b.v - a.v).slice(0, 5)

  return (
    <div ref={ref} className="panel p-5 sm:p-8" aria-busy={state === 'wait'}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip sample">{l({ en: 'Model estimate, not a monitor', ur: 'ماڈل کا تخمینہ، مانیٹر نہیں' })}</span>
        <SourceChip id="open-meteo" />
      </div>
      {state === 'wait' && <div className="live-wait" role="status"><i /><i /><i /><span className="sr-only">{l({ en: 'Loading', ur: 'لوڈ ہو رہا ہے' })}</span></div>}
      {state === 'fail' && (
        <div className="py-8">
          <p className="display text-[1.6rem]">{l({ en: 'The live estimate did not load.', ur: 'تازہ تخمینہ لوڈ نہیں ہو سکا۔' })}</p>
          <p className="mt-2 max-w-[56ch]">{l({ en: 'It comes straight from another service, so it needs a connection that allows it. The record above still works without it.', ur: 'یہ براہ راست ایک اور سروس سے آتا ہے، اس لیے ایسا کنکشن چاہیے جو اس کی اجازت دے۔ اوپر کا ریکارڈ اس کے بغیر بھی چلتا ہے۔' })}</p>
          <button className="btn btn-ghost mt-5" onClick={go}><Icon name="reset" size={18} /><span>{l({ en: 'Try again', ur: 'دوبارہ کوشش کریں' })}</span></button>
        </div>
      )}
      {state === 'ok' && r && (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
          <div className="min-w-0">
            <p className="mono !normal-case">{l(DISTRICTS[sel])} · {hour(r.at)}</p>
            <p className="flex items-end gap-3" dir={lang === 'ur' ? 'rtl' : 'ltr'}><span className="num text-[clamp(4.4rem,15vw,8rem)]">{Math.round(r.cur)}</span><span className="mono mb-3 !normal-case">µg/m³</span></p>
            <div className="live-hours" dir="ltr" role="img" aria-label={l({ en: `Estimated PM2.5 for the next 24 hours, from ${Math.round(Math.min(...r.hours.map((h) => h.v)))} to ${Math.round(hi)}`, ur: 'اگلے 24 گھنٹوں کا تخمینی PM2.5' })}>
              {r.hours.map((h, i) => <span key={h.t} title={`${hour(h.t)} · ${Math.round(h.v)}`} data-best={h === best}><i style={{ height: `${Math.max(3, (h.v / hi) * 100)}%`, background: BANDS[bandOf(h.v).i].color, animationDelay: `${i * 22}ms` }} /></span>)}
            </div>
            <div className="mono mt-2 flex justify-between !normal-case !tracking-normal" dir="ltr"><span>{hour(r.hours[0].t)}</span><span>{hour(r.hours[Math.floor(r.hours.length / 2)].t)}</span><span>{hour(r.hours[r.hours.length - 1].t)}</span></div>
            {best && <p className="mt-4 max-w-[54ch] text-[1.05rem]">{l({ en: `The model expects the lowest air pollution of the next 24 hours at about ${hour(best.t)}, near ${Math.round(best.v)} µg/m³. If an errand can wait, that is the hour to aim for.`, ur: `ماڈل کے مطابق اگلے 24 گھنٹوں میں سب سے کم آلودگی تقریباً ${hour(best.t)} ہوگی، لگ بھگ ${Math.round(best.v)} مائیکروگرام۔ اگر باہر کا کام ٹل سکتا ہے تو یہی وقت بہتر ہے۔` })}</p>}
          </div>
          <div>
            <p className="mono">{l({ en: 'Next three days, daily average', ur: 'اگلے تین دن، روزانہ اوسط' })}</p>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {r.days.map((d) => <li key={d.d} className="flex items-center gap-3 rounded-md border border-[var(--color-line)] px-4 py-2.5"><Glyph i={bandOf(d.v).i} size={26} /><span className="min-w-0 flex-1 leading-tight"><strong className="block">{dayN(d.d)}</strong><span className="text-[0.86rem]">{t(BANDS[bandOf(d.v).i].nameKey)}</span></span><span className="num text-[2rem]">{Math.round(d.v)}</span></li>)}
            </ul>
            <p className="mono mt-6">{l({ en: 'Highest in Punjab right now', ur: 'اس وقت پنجاب میں سب سے زیادہ' })}</p>
            <div className="mt-2 flex flex-wrap gap-2">{top.map((x) => <button key={x.i} className="pick" aria-pressed={x.i === sel} onClick={() => onSel(x.i)}>{l(DISTRICTS[x.i])} <b dir="ltr">{Math.round(x.v)}</b></button>)}</div>
          </div>
        </div>
      )}
      <p className="mt-6 border-t border-[var(--color-line)] pt-4 text-[0.92rem]">{l({ en: 'This model sees the air in squares about 45 km wide, so it can miss a smoky street or a whole local peak. Use it for the trend across the day, not for an exact reading. Your browser asks for the 36 district centres only, never for where you are.', ur: 'یہ ماڈل ہوا کو تقریباً 45 کلومیٹر چوڑے خانوں میں دیکھتا ہے، اس لیے دھواں بھری گلی یا مقامی چوٹی اس سے چھوٹ سکتی ہے۔ اسے دن بھر کے رجحان کے لیے استعمال کریں، درست ریڈنگ کے لیے نہیں۔ آپ کا براؤزر صرف 36 اضلاع کے مراکز مانگتا ہے، آپ کا مقام کبھی نہیں۔' })}</p>
    </div>
  )
}
