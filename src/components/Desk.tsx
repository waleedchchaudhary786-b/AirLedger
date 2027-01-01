import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { AIR, MASK, MASK_CHILD, MASK_HEART, SAY, WHO, level } from '../data/advice'
import { DISTRICTS, PMETA, PN, saveDistrict, savedDistrict } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang, type Bi } from '../i18n'
import { useReduced } from '../motion'
import { Icon, SourceChip, type IconName } from './Bits'
import { DistrictSelect } from './DistrictBits'
import { useLive } from './Live'

/** Today's date and hour in Pakistan, wherever the reader is. */
export const pkNow = () => { const d = new Date(Date.now() + 5 * 3600e3).toISOString(); return { day: d.slice(0, 10), h: +d.slice(11, 13), m: +d.slice(14, 16) } }

/** A paper window that does what the advice says: open in clean air, half shut when it turns, shut when it is bad, with the smoke waiting outside. */
function DeskWindow({ b, q }: { b: number; q: number }) {
  const leaf = 'M130 262V96C130 70 170 62 210 30V262Z', slats = [120, 146, 172, 198, 224].map((y) => `M144 ${y}H198`).join('')
  const wing = (k: 'l' | 'r') => <g className={`dw-${k}`}><g transform={k === 'r' ? 'translate(420 0) scale(-1 1)' : undefined}><path d={leaf} fill="#120906" opacity=".2" transform="translate(4 6)" /><path d={leaf} fill="#b8323a" /><path d="M170 262V76C188 60 202 46 210 30V262Z" fill="#120906" opacity=".12" /><path d={slats} stroke="#fff6e4" strokeWidth="7" strokeLinecap="round" /></g></g>
  return (
    <div className="dw" data-shut={q} style={{ ['--k' as string]: b }} aria-hidden="true" dir="ltr">
      <svg viewBox="0 0 420 300">
        <defs><clipPath id="dw-c"><path d="M130 262V96C130 70 170 62 210 30C250 62 290 70 290 96V262Z" /></clipPath></defs>
        <path d="M112 274V92C112 58 164 50 210 8C256 50 308 58 308 92V274Z" fill="#120906" opacity=".18" transform="translate(6 9)" /><path d="M112 274V92C112 58 164 50 210 8C256 50 308 58 308 92V274Z" fill="var(--t4)" />
        <g clipPath="url(#dw-c)">
          <rect className="dw-sky" x="120" y="20" width="180" height="250" fill={['#8fc7bb', '#e9d9a2', '#e8bd86', '#cf9a78', '#a58291', '#6d5a5c'][b]} /><circle cx="236" cy="112" r="26" fill="#f0a63c" /><path d="M120 226Q160 204 210 218T300 208V270H120Z" fill="#5d8f68" />
          <g className="dw-smoke"><path d="M110 150Q130 128 156 142Q176 116 206 136Q232 114 256 138Q284 124 312 150V300H110Z" fill="#a28b67" /><path d="M110 188Q138 164 168 182Q196 160 224 180Q256 162 312 190V300H110Z" fill="#7f6a4e" /></g>
        </g>
        {wing('l')}{wing('r')}
        <path d="M96 262H324V280H96Z" fill="var(--t2)" /><path d="M96 274H324V280H96Z" fill="#120906" opacity=".18" />
        <path d="M44 262C44 238 40 222 50 200M58 262C60 236 70 224 74 206M50 262C46 244 30 236 24 220" stroke="#2d6b45" strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="50" cy="196" r="9" fill="#e86a7c" /><circle cx="76" cy="202" r="8" fill="#e7a03c" /><circle cx="22" cy="215" r="8" fill="#c25468" /><path d="M30 252H76L70 288H36Z" fill="#c9653f" /><path d="M53 252H76L70 288H53Z" fill="#120906" opacity=".14" />
      </svg>
    </div>
  )
}

/** THE DESK: where you are, who it is for, and what to do about it. The whole answer in one place. */
export function Desk({ full = false }: { full?: boolean }) {
  const { l, t } = useLang()
  const reduced = useReduced()
  const [sel, setS] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict())), [who, setWho] = useState(1), [mine, setMine] = useState<number | null>(null)
  const { state, rows, again } = useLive()
  const pick = useCallback((i: number) => { setS(i); setMine(null); saveDistrict(DISTRICTS[i].id) }, [])
  const D = DISTRICTS[sel], live = state === 'ok' ? rows[sel] : null, v = live ? live.cur : D.v[PN - 1], est = !live && D.basis[PN - 1] !== 'm'
  const b = mine ?? bandOf(v).i, W = WHO[who], a = SAY[b][W.s ? 's' : 'e'], q = level(b, W.s)
  const mask = q === 0 ? MASK[0] : who === 1 ? MASK_CHILD : who === 0 ? MASK_HEART : MASK[q]
  const from: Bi = live ? { en: 'Model estimate for this hour', ur: 'اس گھنٹے کا ماڈل تخمینہ' } : state === 'wait' ? { en: 'Asking for this hour’s estimate', ur: 'اس گھنٹے کا تخمینہ منگوا رہے ہیں' } : { en: `Not today. This is ${fmtDate(PMETA.last, 'en')}, the last day on record. Look outside, or pick the level yourself.`, ur: `یہ آج نہیں۔ یہ ریکارڈ کا آخری دن ${fmtDate(PMETA.last, 'ur')} ہے۔ باہر دیکھیں، یا درجہ خود چنیں۔` }
  const out: { icon: IconName; k: Bi; v: Bi }[] = [
    { icon: 'child', k: { en: 'Outside', ur: 'باہر' }, v: a[1] },
    { icon: 'mask', k: { en: 'Mask', ur: 'ماسک' }, v: mask },
    { icon: 'home', k: { en: 'Windows', ur: 'کھڑکیاں' }, v: AIR[q] },
  ]
  return (
    <div className="desk">
      <div className="desk-ask">
        <DistrictSelect id={full ? 'desk-d' : 'desk-h'} sel={sel} onSel={pick} label={{ en: 'Where are you?', ur: 'آپ کہاں ہیں؟' }} />
        <p className="mono desk-q">{l({ en: 'Who is it for?', ur: 'کس کے لیے؟' })}</p>
        <div className="desk-who">{WHO.map((w, i) => <button key={i} className="who" aria-pressed={i === who} onClick={() => setWho(i)}><Icon name={w.icon} size={22} /><span>{l(w.t)}</span></button>)}</div>
        <p className="mono desk-q">{l({ en: 'How is the air? Change it if your own monitor or app disagrees.', ur: 'ہوا کیسی ہے؟ آپ کا مانیٹر یا ایپ کچھ اور کہے تو بدل لیں۔' })}</p>
        <div className="desk-bands" role="group">{BANDS.map((x) => <button key={x.i} aria-pressed={x.i === b} aria-label={t(x.nameKey)} title={t(x.nameKey)} onClick={() => setMine(x.i)} style={{ ['--b' as string]: x.color }}><Glyph i={x.i} size={28} /></button>)}</div>
        <DeskWindow b={b} q={q} />
      </div>
      <div className="desk-say" style={{ ['--b' as string]: BANDS[b].color }} aria-live="polite">
        <div className="desk-now">
          <span className="desk-g"><Glyph i={b} size={46} /></span>
          <div className="min-w-0">
            <p className="desk-name">{t(BANDS[b].nameKey)}</p>
            <p className="desk-from">{mine != null ? l({ en: 'The level you picked', ur: 'آپ کا چنا ہوا درجہ' }) : <><bdi dir="ltr"><b>{est ? '≈' : ''}{Math.round(v)}</b> µg/m³</bdi> <span>{l(from)}</span></>}</p>
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${b}${who}`} className="desk-fold" initial={{ opacity: 0, rotateX: reduced ? 0 : -82 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ type: 'spring', stiffness: 150, damping: 17 }}>
            {!live && <p className="desk-if">{l({ en: 'When the air is like this', ur: 'جب ہوا ایسی ہو' })}</p>}
            <p className="display desk-big">{l(a[0])}</p>
            <ul className="desk-do">{out.map((r) => <li key={r.icon}><Icon name={r.icon} size={26} /><span><b>{l(r.k)}</b>{l(r.v)}</span></li>)}</ul>
          </motion.div>
        </AnimatePresence>
        <div className="desk-end">
          {!full && <Link to="/today" className="btn"><span>{l({ en: 'Plan the whole day', ur: 'پورا دن طے کریں' })}</span></Link>}
          {state === 'fail' && <button className="btn btn-ghost" onClick={again}><Icon name="reset" size={16} /><span>{l({ en: 'Try the live estimate', ur: 'تازہ تخمینہ لائیں' })}</span></button>}
        </div>
        <div className="desk-src"><SourceChip id="noaa-aqi-msgs" /><SourceChip id="epa-lungs" /><SourceChip id="wa-doh" />{live ? <SourceChip id="open-meteo" /> : <SourceChip id="paqi-data" />}</div>
        <p className="desk-note">{l({ en: 'General advice, not medical advice. Your own doctor comes first. Trouble breathing, chest pain or blue lips: call 1122 now.', ur: 'عمومی مشورہ ہے، طبی مشورہ نہیں۔ پہلے آپ کے ڈاکٹر کی بات۔ سانس میں دشواری، سینے میں درد یا نیلے ہونٹ ہوں تو فوراً 1122 پر کال کریں۔' })}</p>
      </div>
    </div>
  )
}
