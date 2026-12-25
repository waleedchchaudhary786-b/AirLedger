import { useEffect, useMemo, useRef, useState } from 'react'
import { BANDS, Glyph, bandOf } from '../bands'
import { OPEN } from '../brand'
import { DISTRICTS, pIso } from '../data/punjab'
import { MONTHS_LABEL } from '../data/months'
import { fmtDate } from '../data/sources'
import { useLang } from '../i18n'
import { useReduced } from '../motion'
import { cells, drawDab } from '../paintData'
import { playYear } from '../sound'
import { Icon } from './Bits'

/** A year as brush strokes: twelve rows of months, one stroke a day, taller and darker for dirtier air. */
export function Strokes({ sel, year, hold = 0 }: { sel: number; year: number; hold?: number }) {
  const { l, t, lang } = useLang()
  const reduced = useReduced()
  const box = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const list = useMemo(() => cells(DISTRICTS[sel], year), [sel, year])
  const [at, setAt] = useState<number | null>(null)
  const atR = useRef<number | null>(null)
  atR.current = at
  const geo = useRef({ cw: 10, ch: 20, W: 0 })
  const paint = useRef<(p: number) => void>(() => {})
  const first = useRef(true)
  const playing = useRef<null | (() => void)>(null)
  const [on, setOn] = useState(false)
  const hush = () => { playing.current?.(); playing.current = null; setOn(false) }
  useEffect(() => hush, [sel, year])
  const listen = () => {
    if (playing.current) return hush()
    playing.current = playYear(list.map((k) => ({ v: k.v, first: k.d === 1 })), (i) => setAt(i), () => { playing.current = null; setOn(false); setAt(null); paint.current(Infinity) })
    setOn(true)
  }

  useEffect(() => setAt(null), [sel, year])
  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!
    let raf = 0, stop = () => {}
    const still = document.createElement('canvas'); let kept = false
    const draw = (ms: number) => {
      const { cw, ch, W } = geo.current
      if (ms === Infinity && kept) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.drawImage(still, 0, 0); x.restore(); mark(); return }
      x.clearRect(0, 0, W, ch * 12)
      list.forEach((k, n) => {
        const p = ms === Infinity ? 1 : Math.min(1, Math.max(0, (ms - (k.d * 14 + k.m * 40)) / 420))
        drawDab(x, k.v, (k.d - 1) * cw, k.m * ch, cw, ch, n, p >= 1 ? 1 : 1 - Math.pow(1 - p, 3))
      })
      if (!c.width || !c.height) return
      if (ms === Infinity) { still.width = c.width; still.height = c.height; still.getContext('2d')!.drawImage(c, 0, 0); kept = true; mark() }
    }
    // the finished year is kept as one picture, so moving over it only redraws one day
    const mark = () => {
      const { cw, ch } = geo.current, h = atR.current
      if (h != null && playing.current) { const k = list[h]; x.fillStyle = '#fff6e4'; x.fillRect((k.d - 1) * cw, k.m * ch, cw, ch); drawDab(x, k.v, (k.d - 1) * cw - cw * 0.35, k.m * ch - ch * 0.12, cw * 1.7, ch * 1.2, h, 1) }
      if (h != null) { const k = list[h]; x.strokeStyle = '#17352f'; x.lineWidth = 1.5; x.strokeRect((k.d - 1) * cw + 1, k.m * ch + 1, cw - 2, ch - 1) }
    }
    paint.current = draw
    const size = () => {
      if (!box.current) return
      const W = box.current!.clientWidth, D = Math.min(2, devicePixelRatio || 1), cw = W / 31, ch = W < 520 ? 34 : 42
      geo.current = { cw, ch, W }
      c.width = Math.round(W * D); c.height = Math.round(ch * 12 * D); c.style.height = `${ch * 12}px`
      box.current!.parentElement!.style.setProperty('--ch', `${ch}px`)
      x.setTransform(D, 0, 0, D, 0, 0); kept = false
    }
    size()
    if (reduced) draw(Infinity)
    else {
      let t0 = 0
      draw(0)
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !t0) { t0 = performance.now() + (first.current ? hold : 0); first.current = false; raf = requestAnimationFrame(loop); io.disconnect() } }, { threshold: 0.25 })
      const loop = (n: number) => { const ms = n - t0; if (ms > 31 * 16 + 12 * 44 + 440) { draw(Infinity); return } draw(Math.max(0, ms)); raf = requestAnimationFrame(loop) }
      io.observe(c); stop = () => io.disconnect()
    }
    let w = box.current!.clientWidth
    const ro = new ResizeObserver(() => { if (box.current && box.current.clientWidth !== w) { w = box.current.clientWidth; stop(); cancelAnimationFrame(raf); size(); draw(Infinity) } })
    ro.observe(box.current!)
    return () => { stop(); cancelAnimationFrame(raf); ro.disconnect() }
  }, [list, reduced, hold])
  useEffect(() => { if (at != null) paint.current(Infinity) }, [at])

  const k = at == null ? null : list[at]
  const basis = k && k.v != null ? DISTRICTS[sel].basis[k.i] === 'm' : false
  const say = !k ? '' : k.v == null ? l({ en: 'No data yet', ur: 'ابھی ڈیٹا نہیں' }) : k.v <= OPEN ? l({ en: 'An open-sky day', ur: 'کھلے آسمان کا دن' }) : t(BANDS[bandOf(k.v).i].nameKey)
  const move = (n: number) => { let z = Math.min(list.length - 1, Math.max(0, (at ?? 0) + n)); while (z > 0 && list[z].v == null) z--; setAt(z) }
  return (
    <div className="strokes">
      <div className="strokes-m mono" dir="ltr" aria-hidden="true">{MONTHS_LABEL[lang].map((m) => <span key={m}><b>{lang === 'ur' ? m : m}</b><i>{lang === 'ur' ? m : m[0]}</i></span>)}</div>
      <div ref={box} className="min-w-0" dir="ltr">
        <canvas ref={cv} tabIndex={0} role="slider" aria-label={l({ en: 'A year of days. Use the arrow keys to read a day.', ur: 'سال کے دن۔ کوئی دن پڑھنے کے لیے تیر والے بٹن استعمال کریں۔' })} aria-valuemin={1} aria-valuemax={list.length} aria-valuenow={(at ?? 0) + 1} aria-valuetext={k ? `${fmtDate(pIso(k.i), lang)}, ${k.v ?? ''} ${say}` : undefined}
          onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(), d = Math.floor((e.clientX - r.left) / geo.current.cw) + 1, m = Math.floor((e.clientY - r.top) / geo.current.ch), z = list.findIndex((q) => q.m === m && q.d === d); if (z >= 0 && z !== atR.current) setAt(z) }}
          onPointerDown={(e) => { const r = e.currentTarget.getBoundingClientRect(), d = Math.floor((e.clientX - r.left) / geo.current.cw) + 1, m = Math.floor((e.clientY - r.top) / geo.current.ch), z = list.findIndex((q) => q.m === m && q.d === d); if (z >= 0) setAt(z) }}
          onKeyDown={(e) => { const s = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: 31, ArrowUp: -31 } as Record<string, number>)[e.key]; if (s) { e.preventDefault(); move(s) } }} />
      </div>
      <p className="strokes-say" aria-live={on ? 'off' : 'polite'}>
        {k ? <><strong>{fmtDate(pIso(k.i), lang)}</strong>{k.v != null && <><span className="num" dir="ltr">{basis ? '' : '≈'}{k.v}</span>{k.v > OPEN && <Glyph i={bandOf(k.v).i} size={18} />}</>}<span>{say}{k.v != null && !basis ? l({ en: ', estimated', ur: '، تخمینہ' }) : ''}</span></> : <span>{l({ en: 'Point at a stroke, or tap one, to read that day.', ur: 'کسی دن کو پڑھنے کے لیے لکیر پر جائیں یا اسے دبائیں۔' })}</span>}
      </p>
      <div className="strokes-ear"><button className="btn btn-ghost btn-sm" onClick={listen} aria-pressed={on}><Icon name={on ? 'pause' : 'play'} size={17} /><span>{on ? l({ en: 'Stop', ur: 'روکیں' }) : l({ en: 'Listen to this year', ur: 'یہ سال سنیں' })}</span></button><p>{l({ en: 'One note for each day. The cleaner the air, the higher the note. A drum marks each new month.', ur: 'ہر دن کا ایک سُر۔ ہوا جتنی صاف، سُر اتنا اونچا۔ ہر نئے مہینے پر ڈھول بجتا ہے۔' })}</p></div>
    </div>
  )
}

const KEY: { v: number; t: { en: string; ur: string } }[] = [
  { v: 10, t: { en: 'Open-sky day, 15 or less', ur: 'کھلے آسمان کا دن، 15 یا کم' } }, { v: 25, t: { en: 'to 35', ur: '35 تک' } }, { v: 45, t: { en: 'to 55', ur: '55 تک' } }, { v: 90, t: { en: 'to 125', ur: '125 تک' } }, { v: 170, t: { en: 'to 225', ur: '225 تک' } }, { v: 300, t: { en: 'over 225', ur: '225 سے زیادہ' } },
]
export function StrokesKey() {
  const { l } = useLang()
  const refs = useRef<(HTMLCanvasElement | null)[]>([])
  useEffect(() => refs.current.forEach((c, i) => { if (!c) return; const x = c.getContext('2d')!; x.setTransform(2, 0, 0, 2, 0, 0); drawDab(x, KEY[i].v, 0, 0, 14, 30, i) }), [])
  return <ul className="strokes-key">{KEY.map((k, i) => <li key={k.v}><canvas ref={(e) => { refs.current[i] = e }} width={28} height={60} aria-hidden="true" />{l(k.t)}</li>)}</ul>
}
