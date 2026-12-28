import { useMemo, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { DISTRICTS, PMETA, pIndex, savedDistrict, type District } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang } from '../i18n'
import { Icon, SourceChip } from './Bits'
import { DistrictSelect } from './DistrictBits'
import { useLive } from './Live'
import { pkNow } from './Desk'

const polar = (r: number, a: number) => [250 + r * Math.sin(a), 250 - r * Math.cos(a)]
const petal = (a: number, r0: number, r1: number, w: number) => { // a rounded leaf of paper from the hub outwards
  const [x0, y0] = polar(r0, a - w * 0.72), [x1, y1] = polar(r1 - 12, a - w), [xt, yt] = polar(r1 + 6, a), [x2, y2] = polar(r1 - 12, a + w), [x3, y3] = polar(r0, a + w * 0.72)
  return `M${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}Q${xt.toFixed(1)} ${yt.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}L${x3.toFixed(1)} ${y3.toFixed(1)}Z`
}
const BLANK = Array.from({ length: 24 }, (_, i) => ({ t: `2026-01-01T${String(i).padStart(2, '0')}:00`, v: 0 }))

/** THE NEXT 24 HOURS as a paper flower. Noon is at the top, midnight at the bottom. A short petal is a cleaner hour. */
export function DayDial() {
  const { l, t, lang } = useLang()
  const ref = useRef<HTMLDivElement>(null), seen = useInView(ref, { once: true, margin: '0px 0px -18% 0px' })
  const [sel, setSel] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict())), [hot, setHot] = useState<number | null>(null)
  const { state, rows, again } = useLive(), r = state === 'ok' && rows[sel]?.hours.length > 3 ? rows[sel] : null, now = pkNow()
  const hours = r?.hours ?? BLANK, hi = Math.max(60, ...hours.map((h) => h.v))
  const best = useMemo(() => { let b = { i: 0, v: Infinity }; for (let i = 0; i + 2 < hours.length; i++) { const m = (hours[i].v + hours[i + 1].v + hours[i + 2].v) / 3; if (m < b.v) b = { i, v: m } } return b }, [hours])
  const loc = lang === 'ur' ? 'ur-PK' : 'en-GB', clock = (iso: string, add = 0) => { const h = new Date(Date.parse(iso + ':00Z') + add * 3600e3).getUTCHours(), n = h % 12 || 12; return lang === 'ur' ? `${h < 4 || h > 19 ? 'رات' : h < 12 ? 'صبح' : h < 16 ? 'دوپہر' : 'شام'} ${n} بجے` : `${n} ${h < 12 ? 'am' : 'pm'}` }
  const ang = (iso: string) => ((+iso.slice(11, 13) + 0.5 - 12) / 24) * 2 * Math.PI
  const show = r && hot != null ? hours[hot] : null, D = DISTRICTS[sel], a0 = clock(hours[best.i].t), a1 = clock(hours[best.i].t, 3)
  return (
    <div className="dial" ref={ref} data-seen={seen}>
      <div className="dial-c">
        <svg viewBox="0 0 500 500" role="img" aria-label={r ? l({ en: `The next 24 hours in ${D.en}. The lowest three hours start at ${a0}.`, ur: `${D.ur} میں اگلے 24 گھنٹے۔ سب سے کم تین گھنٹے ${a0} سے۔` }) : l({ en: 'The forecast has not loaded', ur: 'پیش گوئی لوڈ نہیں ہوئی' })}>
          <circle cx="250" cy="250" r="236" fill="var(--t5)" /><path d="M14 250A236 236 0 0 0 486 250Q430 268 370 252T250 256T130 252T14 250Z" fill="#17323f" />
          {[196, 140].map((q) => <circle key={q} cx="250" cy="250" r={q} fill="none" stroke="#fffaf0" strokeOpacity=".35" strokeDasharray="2 8" strokeWidth="2" strokeLinecap="round" />)}
          {hours.map((h, i) => {
            const R1 = r ? 96 + (h.v / hi) * 112 : 118 + 22 * Math.sin(i * 1.3), on = r && i >= best.i && i < best.i + 3, d = petal(ang(h.t), 72, R1, 0.118)
            return <g key={h.t} className="petal" style={{ ['--i' as string]: i }} data-on={!!on} data-hot={hot === i} onPointerEnter={() => setHot(i)} onPointerLeave={() => setHot(null)} onClick={() => setHot(i)}><path d={d} fill="#120906" opacity=".2" transform="translate(3 5)" /><path d={d} fill={r ? BANDS[bandOf(h.v).i].color : '#fffaf0'} opacity={r ? 1 : 0.28} />{r && <path d={d} fill={`url(#band-${bandOf(h.v).i})`} opacity=".7" />}<path d={d} fill="none" stroke="#fffaf0" strokeWidth={on ? 5 : 1.6} strokeOpacity={on ? 1 : 0.7} strokeLinejoin="round" /></g>
          })}
          <circle cx="253" cy="256" r="78" fill="#120906" opacity=".22" /><circle cx="250" cy="250" r="78" fill="#fffaf0" />
          <g transform="translate(250 36)"><circle r="12" fill="#c9702c" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -17V-22" stroke="#c9702c" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g>
          <path d="M243 452A14 14 0 1 0 260 471A17 17 0 0 1 243 452Z" fill="#fff1cc" />
          <g transform={`rotate(${((now.h + now.m / 60 - 12) / 24) * 360} 250 250)`}><path d="M250 32L238 6H262Z" fill="#c9403c" stroke="#fffaf0" strokeWidth="2.5" strokeLinejoin="round" /></g>
        </svg>
        <div className="dial-mid">{show ? <><b className="num">{Math.round(show.v)}</b><span>{clock(show.t)}</span></> : r ? <><b className="num">{a0}</b><span>{l({ en: 'best start', ur: 'بہتر وقت' })}</span></> : <span>{state === 'wait' ? l({ en: 'Loading', ur: 'لوڈ ہو رہا ہے' }) : l({ en: 'No forecast', ur: 'پیش گوئی نہیں' })}</span>}</div>
      </div>
      <div className="dial-say">
        <div className="max-w-xs"><DistrictSelect id="dial-d" sel={sel} onSel={setSel} label={{ en: 'District', ur: 'ضلع' }} /></div>
        {r && <>
          <p className="display dial-big">{bandOf(best.v).i < 2 ? l({ en: `Go out between ${a0} and ${a1}.`, ur: `${a0} سے ${a1} تک باہر جائیں۔` }) : l({ en: `If you must go out, go between ${a0} and ${a1}.`, ur: `جانا ضروری ہو تو ${a0} سے ${a1} تک جائیں۔` })}</p>
          <p className="mt-3 max-w-[46ch]">{l({ en: `The model expects about ${Math.round(best.v)} µg/m³ then, the lowest three hours of the next 24. That is still “${t(BANDS[bandOf(best.v).i].nameKey)}”, so follow the advice above for that level.`, ur: `ماڈل کے مطابق تب تقریباً ${Math.round(best.v)} مائیکروگرام ہوگا، اگلے 24 گھنٹوں میں سب سے کم۔ یہ پھر بھی "${t(BANDS[bandOf(best.v).i].nameKey)}" ہے، اس لیے اوپر اسی درجے کا مشورہ مانیں۔` })}</p>
          <ul className="dial-days">{r.days.map((d) => <li key={d.d}><Glyph i={bandOf(d.v).i} size={24} /><span>{new Date(d.d + 'T00:00:00Z').toLocaleDateString(loc, { weekday: 'long', timeZone: 'UTC' })}</span><b className="num" dir="ltr">{Math.round(d.v)}</b></li>)}</ul>
        </>}
        {state === 'fail' && <>
          <p className="display dial-big">{l({ en: 'The forecast did not load.', ur: 'پیش گوئی لوڈ نہیں ہو سکی۔' })}</p>
          <p className="mt-2 max-w-[46ch]">{l({ en: 'It comes live from another service, and this connection did not allow it. Everything else on this page works without it.', ur: 'یہ ایک اور سروس سے براہ راست آتی ہے، اور اس کنکشن نے اجازت نہیں دی۔ باقی صفحہ اس کے بغیر چلتا ہے۔' })}</p>
          <button className="btn btn-glaze mt-4" onClick={again}><Icon name="reset" size={18} /><span>{l({ en: 'Try again', ur: 'دوبارہ کوشش کریں' })}</span></button>
        </>}
        <LastYear D={D} />
        <p className="desk-note mt-5">{l({ en: 'Each petal is one hour, and a short petal is cleaner air. It is a model estimate for squares about 45 km wide, not a monitor. The red pointer is the time in Pakistan now.', ur: 'ہر پتی ایک گھنٹہ ہے، اور چھوٹی پتی صاف تر ہوا۔ یہ تقریباً 45 کلومیٹر کے خانوں کا ماڈل تخمینہ ہے، مانیٹر نہیں۔ سرخ نشان پاکستان کا موجودہ وقت ہے۔' })}</p>
        <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="open-meteo" /><SourceChip id="paqi-data" /></div>
      </div>
    </div>
  )
}

/** The same seven dates one year ago, from the record. Real days, so it works with no connection. */
function LastYear({ D }: { D: District }) {
  const { l, t, lang } = useLang()
  const day = pkNow().day, back = `${+day.slice(0, 4) - 1}${day.slice(4)}`.replace('-02-29', '-02-28'), i0 = pIndex(back)
  if (i0 < 3 || i0 + 3 >= D.v.length) return null
  const w = Array.from({ length: 7 }, (_, k) => ({ v: D.v[i0 - 3 + k], m: D.basis[i0 - 3 + k] === 'm', d: new Date(Date.parse(back + 'T00:00:00Z') + (k - 3) * 864e5).toISOString().slice(0, 10) })), hi = Math.max(80, ...w.map((x) => x.v))
  return (
    <div className="ly">
      <p className="font-semibold">{l({ en: `This week, one year ago in ${D.en}`, ur: `ایک سال پہلے یہی ہفتہ، ${D.ur}` })}</p>
      <ul dir="ltr">{w.map((x, k) => { const B = BANDS[bandOf(x.v).i]; return <li key={x.d} data-now={k === 3} title={`${fmtDate(x.d, lang)}: ${x.v}, ${t(B.nameKey)}`}><b>{x.m ? '' : '≈'}{x.v}</b><i style={{ height: `${Math.max(16, (x.v / hi) * 96)}px`, background: B.color, ['--i' as string]: k }}><Glyph i={B.i} size={16} /></i><span>{+x.d.slice(8)}</span></li> })}</ul>
      <p className="desk-note">{l({ en: 'Daily PM2.5, µg/m³. ≈ marks an estimate by PAQI.', ur: 'روزانہ PM2.5، مائیکروگرام۔ ≈ کا مطلب PAQI کا تخمینہ۔' })}</p>
    </div>
  )
}
