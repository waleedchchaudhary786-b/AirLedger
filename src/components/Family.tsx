import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { SAY, WHO } from '../data/advice'
import { DISTRICTS, PN, savedDistrict } from '../data/punjab'
import { useLang } from '../i18n'
import { useReduced } from '../motion'
import { Icon, SourceChip } from './Bits'
import { useLive } from './Live'
import { person } from './Sheet'

const DOLL = [person(60, 118, '#76549a', '#b9764a'), person(60, 78, '#d98a2e', '#c68a5c'), person(60, 108, '#8f3158', '#c68a5c', '#f4cdb2'), person(60, 120, '#2f7f7c', '#a8683f'), person(60, 116, '#3e5c8a', '#b9764a', '#e0566a')]
const KEY = 'lal-family'
/** THE FAMILY: one paper doll for each person at home, and what each of them should do at this level. It is kept on this device only. */
export function Family() {
  const { l, t } = useLang(), reduced = useReduced(), { state, rows } = useLive()
  const [who, setWho] = useState<number[]>(() => { try { const a = JSON.parse(localStorage.getItem(KEY) ?? ''); return Array.isArray(a) && a.every((n) => WHO[n]) ? a.slice(0, 8) : [1, 2, 4] } catch { return [1, 2, 4] } }), [mine, setMine] = useState<number | null>(null)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(who)) } catch { /* private mode */ } }, [who])
  const i = DISTRICTS.findIndex((d) => d.id === savedDistrict()), b = mine ?? bandOf(state === 'ok' && rows[i] ? rows[i].cur : DISTRICTS[i].v[PN - 1]).i
  return (
    <div className="fam">
      <div className="fam-top">
        <div className="fam-add" role="group" aria-label={l({ en: 'Add a person', ur: 'فرد شامل کریں' })}>{WHO.map((w, k) => <button key={k} className="pick" disabled={who.length > 7} onClick={() => setWho([...who, k])}>+ {l(w.t)}</button>)}</div>
        <div className="desk-bands" role="group" aria-label={l({ en: 'Air level', ur: 'ہوا کا درجہ' })}>{BANDS.map((x) => <button key={x.i} aria-pressed={x.i === b} aria-label={t(x.nameKey)} title={t(x.nameKey)} onClick={() => setMine(x.i)} style={{ ['--b' as string]: x.color }}><Glyph i={x.i} size={26} /></button>)}</div>
        <p className="font-semibold" aria-live="polite">{l({ en: 'When the air is', ur: 'جب ہوا ہو' })}: {t(BANDS[b].nameKey)}</p>
      </div>
      <ul className="fam-row">
        <AnimatePresence>
          {who.map((k, n) => { const a = SAY[b][WHO[k].s ? 's' : 'e'], stay = WHO[k].s ? b > 3 : b > 4; return (
            <motion.li key={`${n}-${k}`} layout={!reduced} initial={{ rotateX: reduced ? 0 : -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: reduced ? 0 : -90, opacity: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
              <span className="fam-d" data-stay={stay} aria-hidden="true">{stay && <svg className="fam-home" viewBox="0 0 120 134"><path d="M8 134V58L60 12 112 58V134Z" fill="var(--t4)" /><path d="M0 62L60 6 120 62" fill="none" stroke="var(--t1)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /></svg>}<svg viewBox="0 0 120 134" dangerouslySetInnerHTML={{ __html: DOLL[k] }} /></span>
              <span className="fam-s"><b>{l(WHO[k].t)}</b><span>{l(a[0])}</span></span>
              <button className="fam-x" aria-label={l({ en: `Remove ${WHO[k].t.en}`, ur: `${WHO[k].t.ur} ہٹائیں` })} onClick={() => setWho(who.filter((_, m) => m !== n))}><Icon name="cross" size={14} /></button>
            </motion.li>
          ) })}
        </AnimatePresence>
      </ul>
      <p className="desk-note">{l({ en: 'Your family list stays on this device. Nothing is sent anywhere.', ur: 'آپ کے گھر والوں کی فہرست اسی آلے پر رہتی ہے۔ کہیں نہیں بھیجی جاتی۔' })}</p>
      <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="noaa-aqi-msgs" /></div>
    </div>
  )
}

/* ------------------------------ AQI to PM2.5 ------------------------------ */
const BP = [[0, 50, 0, 9], [51, 100, 9.1, 35.4], [101, 150, 35.5, 55.4], [151, 200, 55.5, 125.4], [201, 300, 125.5, 225.4], [301, 500, 225.5, 325.4]]
/** The app on your phone says 180. What is that in the units on this site? The U.S. EPA's 2024 table, read backwards. */
export function AqiTurn() {
  const { l, t } = useLang(), [q, setQ] = useState(180), r = BP.find((x) => q <= x[1]) ?? BP[5], pm = ((Math.max(q, r[0]) - r[0]) / (r[1] - r[0])) * (r[3] - r[2]) + r[2], b = BANDS[BP.indexOf(r)]
  const ang = (q / 500) * 180 - 90
  return (
    <div className="aq">
      <div className="aq-fan" dir="ltr"><svg viewBox="0 0 400 226" aria-hidden="true">
        {BANDS.map((x, i) => { const a0 = Math.PI * (BP[i][0] / 500 - 1), a1 = Math.PI * (BP[i][1] / 500 - 1) + (i < 5 ? 0.006 : 0), P = (R: number, a: number) => `${(200 + R * Math.cos(a)).toFixed(1)} ${(206 + R * Math.sin(a)).toFixed(1)}`, on = b.i === i, R = on ? 196 : 180; return <g key={i} className="aq-leaf"><path d={`M${P(66, a0)}L${P(R, a0)}A${R} ${R} 0 0 1 ${P(R, a1)}L${P(66, a1)}A66 66 0 0 0 ${P(66, a0)}Z`} fill={x.color} stroke="#fffaf0" strokeWidth={on ? 5 : 2.5} strokeLinejoin="round" /></g> })}
        <g className="aq-hand" style={{ transform: `rotate(${ang}deg)`, transformOrigin: '200px 206px' }}><path d="M192 206L200 40 208 206Z" fill="#120906" opacity=".25" transform="translate(3 4)" /><path d="M192 206L200 40 208 206Z" fill="#fffaf0" /></g><circle cx="200" cy="206" r="17" fill="#fffaf0" /><circle cx="200" cy="206" r="7" fill="#17352f" />
      </svg></div>
      <div>
        <label className="slide !mt-0" htmlFor="aq-i"><span>{l({ en: 'My app says AQI', ur: 'میری ایپ کہتی ہے AQI' })} <b className="num text-[2.6rem]" dir="ltr">{q}</b></span><input id="aq-i" type="range" min={0} max={500} value={q} onChange={(e) => setQ(+e.target.value)} /></label>
        <p className="aq-out" aria-live="polite"><Glyph i={b.i} size={42} /><span><b className="num" dir="ltr">{pm < 10 ? pm.toFixed(1) : Math.round(pm)}</b> <bdi dir="ltr">µg/m³</bdi><br />{t(b.nameKey)}</span></p>
        <p className="desk-note">{l({ en: 'AQI is a score, µg/m³ is an amount. This uses the U.S. EPA’s 2024 table for PM2.5. An app using an older or a national scale will not match, and the score may be about another pollutant. The table stops at 500.', ur: 'AQI ایک اسکور ہے، µg/m³ ایک مقدار۔ یہاں امریکی EPA کا PM2.5 کا 2024 کا جدول استعمال ہوا ہے۔ پرانا یا قومی پیمانہ استعمال کرنے والی ایپ کا عدد نہیں ملے گا، اور اسکور کسی اور آلودگی کا بھی ہو سکتا ہے۔ جدول 500 پر رک جاتا ہے۔' })}</p>
        <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="cfr-aqi" /><SourceChip id="epa-aqi-2024" /></div>
      </div>
    </div>
  )
}
