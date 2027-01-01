import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { useClarity } from '../clarity'
import { Icon, SourceChip } from '../components/Bits'
import { BY_ID, PN, pIso, savedDistrict } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang, type Bi } from '../i18n'
import { SETTLE } from '../motion'
import { answer, starters, type CardData, type Go, type Memory, type Reply } from './answers'

/** THE TALK. It lives as long as the page is open and is not sent or stored anywhere. */
type Line = { id: number; you?: string; bird?: Reply }
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** A small chart under an answer. Slide along it to read every bar. */
function Card({ card }: { card: CardData }) {
  const { l, lang, t } = useLang()
  const bars = (() => {
    if (card.kind === 'bars') return card.rows.map((e) => ({ v: e.v, label: l({ en: BY_ID.get(e.d)!.en, ur: BY_ID.get(e.d)!.ur }), est: false }))
    const t = BY_ID.get(card.d)!
    if (card.kind === 'year')
      return MON.map((t, n) => ({ k: `${card.y}-${String(n + 1).padStart(2, '0')}`, m: t }))
        .filter((e) => t.m[e.k] != null)
        .map((e) => ({ v: Math.round(t.m[e.k]), label: new Date(e.k + '-15').toLocaleString(lang === 'ur' ? 'ur-PK-u-nu-latn' : 'en', { month: 'long', year: 'numeric' }), est: false }))
    const i = Math.max(0, Math.min(PN - 15, card.i - 7))
    return Array.from({ length: 15 }, (e, n) => ({ v: t.v[i + n], label: fmtDate(pIso(i + n), lang), est: t.basis[i + n] !== 'm' }))
  })()
  const start = card.kind === 'days' ? card.i - Math.max(0, Math.min(PN - 15, card.i - 7)) : card.kind === 'year' ? bars.reduce((e, t, n) => (t.v > bars[e].v ? n : e), 0) : 0
  const [on, setOn] = useState(start)
  const max = Math.max(...bars.map((e) => e.v), 40)
  const now = bars[on]
  const band = bandOf(now.v).i
  if (card.kind === 'bars')
    return (
      <ol className="ch-rank">
        {bars.map((e) => (
          <li key={e.label}>
            <span>{e.label}</span>
            <i aria-hidden="true">
              <b style={{ width: `${(e.v / max) * 100}%`, background: BANDS[bandOf(e.v).i].color }} />
            </i>
            <bdi className="num">{e.v}</bdi>
          </li>
        ))}
      </ol>
    )
  const point = (e: React.PointerEvent<HTMLElement>) => {
    const t = e.currentTarget.getBoundingClientRect()
    setOn(Math.max(0, Math.min(bars.length - 1, Math.floor(((e.clientX - t.left) / t.width) * bars.length))))
  }
  return (
    <div className="ch-card">
      <p className="ch-read">
        <bdi className="num">{now.v}</bdi>
        <span>
          <Glyph i={band} size={16} /> {t(BANDS[band].nameKey)}
          <br />
          {now.label}
          {now.est ? l({ en: ', estimate', ur: '، تخمینہ' }) : ''}
        </span>
      </p>
      <div
        className="ch-bars"
        dir="ltr"
        role="slider"
        tabIndex={0}
        aria-label={l({ en: 'Read each bar, µg/m³', ur: 'ہر بار پڑھیں، مائیکروگرام' })}
        aria-valuemin={0}
        aria-valuemax={bars.length - 1}
        aria-valuenow={on}
        aria-valuetext={`${now.label}: ${now.v}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          point(e)
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' || e.buttons) {
            point(e)
          }
        }}
        onKeyDown={(e) => {
          const t = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
          if (t) {
            e.preventDefault()
            setOn((e) => Math.max(0, Math.min(bars.length - 1, e + t)))
          }
        }}
      >
        {bars.map((e, t) => (
          <i key={t} data-on={t === on} data-est={e.est}>
            <b style={{ height: `${Math.max(4, (e.v / max) * 100)}%`, background: BANDS[bandOf(e.v).i].color, animationDelay: `${t * 22}ms` }} />
          </i>
        ))}
      </div>
    </div>
  )
}

let talk: Line[] = [], lastId = 0
const memory: Memory = {}
type Props = {
  first: Reply; stay: boolean
  /** whether his mask is on, or null on a day when he needs none */
  mask: boolean | null
  onAsk: () => void; onAnswer: (r: Reply) => void; onGo: (g: Go) => void; onFeed: () => void; onBrush: () => void; onDress: () => void; onHide: () => void; onClose: () => void; onStay: () => void; onMask: () => void
}
export function Chat({ first, stay, mask, onAsk, onAnswer, onGo, onFeed, onBrush, onDress, onHide, onClose, onStay, onMask }: Props) {
  const { l } = useLang()
  const { calm, reduced } = useClarity()
  const [log, setLog] = useState(talk)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  const say = (e: { you?: string; bird?: Reply }) => {
    talk = [...talk.slice(-40), { ...e, id: ++lastId }]
    setLog(talk)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const e = list.current
    if (!e) return
    const t = e.querySelectorAll<HTMLElement>('.ch-you')
    const n = t[t.length - 1]
    e.scrollTo({ top: n ? n.offsetTop - 14 : 0, behavior: calm || reduced ? 'auto' : 'smooth' })
  }, [log, busy, calm, reduced])
  const ask = (e: string) => {
    const t = e.trim().slice(0, 200)
    if (t && !busy) {
      say({ you: t })
      setText('')
      setBusy(true)
      onAsk()
      timer.current = window.setTimeout(
        () => {
          const e = answer(t, memory)
          say({ bird: e })
          setBusy(false)
          onAnswer(e)
        },
        calm || reduced ? 120 : 780,
      )
    }
  }
  const last = [...log].reverse().find((e) => e.bird)?.bird
  const chips = (last ? last.next : undefined) ?? starters(BY_ID.get(memory.d ?? savedDistrict())!)
  const bird = (e: Reply, t: React.Key) => (
    <motion.div key={t} className="ch-bird" initial={!reduced && { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: SETTLE }}>
      <p>{l(e.say)}</p>
      {e.card && <Card card={e.card} />}
      {e.tel && (
        <a className="btn btn-sm" href={`tel:${e.tel}`}>
          <Icon name="phone" size={18} />
          {l({ en: `Call ${e.tel}`, ur: `${e.tel} پر کال کریں` })}
        </a>
      )}
      {e.go && (
        <div className="ch-row">
          {e.go.map((e) => (
            <button key={e.to + (e.at ?? '')} className="pick" onClick={() => onGo(e)}>
              {l(e.say)}
            </button>
          ))}
        </div>
      )}
      {e.src && (
        <div className="ch-row ch-src">
          {e.src.map((e) => (
            <SourceChip key={e} id={e} />
          ))}
        </div>
      )}
    </motion.div>
  )
  const tool = (e: 'spark' | 'reset' | 'pencil', t: Bi, n: () => void) => (
    <button type="button" className="ch-tool" aria-label={l(t)} title={l(t)} onClick={n}>
      {e === 'spark' ? (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <ellipse cx="7" cy="9" rx="2.4" ry="3.6" transform="rotate(-30 7 9)" />
          <ellipse cx="15" cy="7" rx="2.4" ry="3.6" transform="rotate(20 15 7)" />
          <ellipse cx="12" cy="16" rx="2.4" ry="3.6" transform="rotate(70 12 16)" />
        </svg>
      ) : e === 'reset' ? (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 20C5 11 12 4 20 4c0 8-7 14-14 13M4 20l7-7M9 9l1 5M13 6l1 5" />
        </svg>
      ) : (
        <Icon name={e} size={20} />
      )}
      <span>{l(t)}</span>
    </button>
  )
  return (
    <>
      <div className="ch-tools">
        {tool('spark', { en: 'Feed', ur: 'دانہ' }, onFeed)}
        {tool('reset', { en: 'Brush', ur: 'صفائی' }, onBrush)}
        {tool('pencil', { en: 'Dress up', ur: 'سجائیں' }, onDress)}
        <button type="button" className="me-x" aria-label={l({ en: 'Close', ur: 'بند کریں' })} onClick={onClose}>
          ×
        </button>
      </div>
      <div className="ch-list" ref={list} role="log" aria-live="polite">
        {bird(first, 'first')}
        {mask !== null && (
          <div className="ch-row !mt-0">
            <button type="button" className="pick" aria-pressed={!mask} onClick={onMask}>
              {l(mask ? { en: 'Take his mask off', ur: 'اس کا ماسک اتاریں' } : { en: 'Put his mask back on', ur: 'اسے ماسک پہنائیں' })}
            </button>
          </div>
        )}
        {log.map((e) =>
          e.you ? (
            <p key={e.id} className="ch-you" dir="auto">
              {e.you}
            </p>
          ) : (
            bird(e.bird!, e.id)
          ),
        )}
        {busy && (
          <p className="ch-think" aria-hidden="true">
            <i />
            <i />
            <i />
          </p>
        )}
        {log.length > 0 && <div className="ch-end" />}
      </div>
      <div className="ch-ask">
        <div className="ch-chips">
          {chips.map((e) => (
            <button key={e.en} type="button" className="pick" disabled={busy} onClick={() => ask(l(e))}>
              {l(e)}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            ask(text)
          }}
        >
          <input
            className="field"
            value={text}
            maxLength={200}
            dir="auto"
            enterKeyHint="send"
            autoComplete="off"
            aria-label={l({ en: 'Ask Ghutroo', ur: 'غٹرو سے پوچھیں' })}
            placeholder={l({ en: 'Kasur on 10 November?', ur: 'قصور 10 نومبر؟' })}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="ch-send" aria-label={l({ en: 'Send', ur: 'بھیجیں' })} disabled={!text.trim() || busy}>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path d="M3 11 21 3 15 21 11 13Z" fill="currentColor" />
            </svg>
          </button>
        </form>
        <p className="ch-note">
          <span>{l({ en: 'Not an AI. Answers come from this site’s data.', ur: 'یہ اے آئی نہیں۔ جواب اسی سائٹ کے ڈیٹا سے۔' })}</span>{' '}
          <button type="button" onClick={onStay}>
            {l(stay ? { en: 'Let him follow', ur: 'ساتھ اڑنے دیں' } : { en: 'Keep him in his corner', ur: 'کونے میں رکھیں' })}
          </button>{' '}
          <button type="button" onClick={onHide}>
            {l({ en: 'Hide him', ur: 'چھپائیں' })}
          </button>
        </p>
      </div>
    </>
  )
}
