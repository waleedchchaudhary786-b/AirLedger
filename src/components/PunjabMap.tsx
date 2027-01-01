import { memo, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import { BANDS, Glyph, bandOf } from '../bands'
import { useClarity } from '../clarity'
import { DISTRICTS, PMETA } from '../data/punjab'
import { useLang } from '../i18n'
import { onFrame } from '../ticker'

/** Values are pushed in with set(), so playing the map touches 36 fills and never re-renders React. */
export type MapApi = { set: (values: number[], est: boolean[]) => void; hit: (x: number, y: number) => number }

const puff = () => {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(92,80,60,.5)'); g.addColorStop(0.55, 'rgba(104,92,72,.2)'); g.addColorStop(1, 'rgba(110,98,78,0)')
  x.fillStyle = g; x.fillRect(0, 0, 64, 64)
  return c
}

export const PunjabMap = memo(function PunjabMap({ api, sel, onSel, smoke = true, uid = 'pm' }: { api: Ref<MapApi>; sel: number; onSel: (i: number) => void; smoke?: boolean; uid?: string }) {
  const { l, t } = useLang()
  const { reduced, calm } = useClarity()
  const fills = useRef<(SVGPathElement | null)[]>([])
  const ests = useRef<(SVGPathElement | null)[]>([])
  const marks = useRef<(SVGUseElement | null)[]>([])
  const vals = useRef<number[]>([])
  const estR = useRef<boolean[]>([])
  const bands = useRef<number[]>([])
  const cv = useRef<HTMLCanvasElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [hov, setHov] = useState<number | null>(null)
  const hovR = useRef<number>(sel)
  const tipV = useRef<HTMLSpanElement>(null)
  const show = hov ?? sel
  hovR.current = show
  const tip = () => { const v = vals.current[hovR.current]; if (tipV.current && v != null) tipV.current.textContent = `${estR.current[hovR.current] ? '≈ ' : ''}${Math.round(v)}` }
  useEffect(tip)

  useImperativeHandle(api, () => ({
    set(values, est) {
      values.forEach((v, i) => {
        const b = bandOf(v).i
        if (bands.current[i] !== b) {
          bands.current[i] = b
          fills.current[i]?.setAttribute('fill', BANDS[b].color)
          marks.current[i]?.setAttribute('href', `#${uid}-g${b}`)
        }
        if (estR.current[i] !== est[i]) ests.current[i]?.setAttribute('display', est[i] ? 'inline' : 'none')
      })
      vals.current = values
      estR.current = est.slice()
      tip()
    },
    hit(x, y) {
      return fills.current.findIndex((p) => { const pt = (p!.ownerSVGElement as SVGSVGElement).createSVGPoint(); pt.x = x; pt.y = y; return p!.isPointInFill(pt) })
    },
  }), [uid])

  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (reduced || calm) return
    const o = DISTRICTS[sel]
    fills.current.forEach((p, i) => {
      const g = p?.parentElement, d = Math.hypot(DISTRICTS[i].x - o.x, DISTRICTS[i].y - o.y)
      g?.animate([{ transform: 'none' }, { transform: `translateY(${-26 * Math.max(0.25, 1 - d / 900)}px)`, offset: 0.35 }, { transform: 'none' }], { duration: 620, delay: d * 0.75, easing: 'cubic-bezier(.3,0,.3,1)' })
    })
  }, [sel]) // eslint-disable-line react-hooks/exhaustive-deps

  // drifting smoke over the map: 36 x 3 small sprites on a small canvas, only while on screen
  useEffect(() => {
    if (reduced || !smoke || calm) return
    const c = cv.current!, x = c.getContext('2d')!, s = puff(), k = c.width / (PMETA.w * 1.24), ox = PMETA.w * 0.12, oy = PMETA.h * 0.12
    const stop = onFrame(c, (now) => {
      x.clearRect(0, 0, c.width, c.height)
      DISTRICTS.forEach((d, i) => {
        const v = vals.current[i]
        if (v == null || v < 35) return
        const a = Math.min(1, (v - 35) / 260)
        for (let j = 0; j < 3; j++) {
          const p = (now / 5200 + j / 3 + i * 0.137) % 1
          const r = (46 + 74 * p) * (0.75 + a * 0.7) * k
          x.globalAlpha = Math.sin(p * Math.PI) * (0.16 + 0.42 * a)
          x.drawImage(s, (d.x + ox) * k - r + Math.sin(i * 2.1 + j * 2 + now / 2600) * 14 * k, (d.y + oy) * k - r - (p * 92 - 14) * k, r * 2, r * 2)
        }
      })
    }, 30)
    return () => { stop(); x.clearRect(0, 0, c.width, c.height) }
  }, [reduced, smoke, calm])

  const D = DISTRICTS[show]
  return (
    <div ref={box} className="pmap" dir="ltr" onPointerLeave={() => setHov(null)}>
      <svg viewBox={`-8 -8 ${PMETA.w + 16} ${PMETA.h + 16}`} role="img" aria-label={l({ en: 'Map of Punjab’s 36 districts, coloured and marked by PM2.5 band. Choose a district from the list to read its value.', ur: 'پنجاب کے 36 اضلاع کا نقشہ، PM2.5 کے درجے کے رنگ اور نشان کے ساتھ۔ قدر پڑھنے کے لیے فہرست سے ضلع چنیں۔' })}>
        <defs>
          {BANDS.map((b) => <symbol key={b.i} id={`${uid}-g${b.i}`} viewBox="0 0 24 24"><Glyph i={b.i} size={24} /></symbol>)}
          <pattern id={`${uid}-est`} width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="13" stroke="#fff" strokeWidth="4.5" strokeOpacity=".5" /></pattern>
        </defs>
        <g className="pmap-shadow" aria-hidden="true">{DISTRICTS.map((d) => <path key={d.id} d={d.d} />)}</g>
        {DISTRICTS.map((d, i) => (
          <g key={d.id} className="pmap-d" style={{ animationDelay: `${(d.y / PMETA.h) * 0.7}s` }}>
            <path ref={(e) => { fills.current[i] = e }} d={d.d} fill="#cfd3cb" className="pmap-f" data-i={i} onClick={() => onSel(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setHov(i)} />
            <path ref={(e) => { ests.current[i] = e }} d={d.d} fill={`url(#${uid}-est)`} display="none" pointerEvents="none" />
          </g>
        ))}
        {hov != null && hov !== sel && <path d={DISTRICTS[hov].d} className="pmap-hov" />}
        <path key={sel} d={DISTRICTS[sel].d} className="pmap-sel" pathLength={1} />
      </svg>
      <canvas ref={cv} width={340} height={Math.round((340 * PMETA.h) / PMETA.w)} aria-hidden="true" />
      <svg viewBox={`-8 -8 ${PMETA.w + 16} ${PMETA.h + 16}`} className="pmap-marks" aria-hidden="true">
        {DISTRICTS.map((d, i) => (
          <g key={d.id}><circle cx={d.x} cy={d.y} r="19" fill="#fffaf0" fillOpacity=".92" /><use ref={(e) => { marks.current[i] = e }} x={d.x - 14} y={d.y - 14} width="28" height="28" color="#17352f" /></g>
        ))}
      </svg>
      <div className="pmap-tip" style={{ left: `${((D.x + 8) / (PMETA.w + 16)) * 100}%`, top: `${((D.y + 8) / (PMETA.h + 16)) * 100}%` }} data-side={D.x > 560 ? 'l' : 'r'}>
        <strong>{l(D)}</strong><span className="num" ref={tipV} /><span className="sr-only">{t('today.scale')}</span>
      </div>
    </div>
  )
})

export function MapLegend() {
  const { t, l } = useLang()
  return (
    <ul className="pmap-legend">
      {BANDS.map((b) => <li key={b.i}><i style={{ background: b.color }} /><Glyph i={b.i} size={17} />{t(b.nameKey)}</li>)}
      <li><i className="est" />{l({ en: '≈ and stripes: PAQI’s estimate, no full monitor day', ur: '≈ اور دھاریاں: PAQI کا تخمینہ، مانیٹر کا پورا دن نہیں' })}</li>
    </ul>
  )
}
