import { useEffect, useRef, type ReactNode } from 'react'
import { useClarity } from '../clarity'
import { onFrame } from '../ticker'
import { KiteShape, type KiteKind } from './KiteShapes'

/** The figure in a page header. It drifts in, rides the wind and can be pulled about. Only the kite game's one is on a string, with a ribbon. */
const STRUNG: KiteKind[] = ['fly']
const VW = 440, VH = 400, BASE = { x: 262, y: 150 }, END = { x: 96, y: 400 }, N = 13
export function HeadKite({ kind, children }: { kind: KiteKind; children?: ReactNode }) {
  const { reduced, calm } = useClarity()
  const box = useRef<HTMLDivElement>(null), body = useRef<SVGSVGElement>(null), str = useRef<SVGPathElement>(null), tail = useRef<SVGPathElement>(null)
  const still = reduced || calm
  const st = useRef({ x: 60, y: 430, vx: 0, vy: 0, r: 0, hold: null as null | { x: number; y: number }, pts: Array.from({ length: N }, () => ({ x: 60, y: 430 })) })

  useEffect(() => {
    const s = st.current, strung = STRUNG.includes(kind)
    let k = 1 // css px per unit of the drawing
    const ro = new ResizeObserver(() => { k = (box.current?.clientWidth ?? VW) / VW; put() }); ro.observe(box.current!)
    const put = () => {
      // moved as a layer, not redrawn
      if (body.current) body.current.style.transform = `translate3d(${((s.x - BASE.x) * k).toFixed(2)}px, ${((s.y - BASE.y) * k).toFixed(2)}px, 0) rotate(${s.r.toFixed(2)}deg)`
      if (!strung) return
      const sag = Math.max(14, 90 - Math.hypot(s.x - END.x, s.y - END.y) * 0.18)
      str.current?.setAttribute('d', `M${s.x.toFixed(1)} ${s.y.toFixed(1)}Q${((s.x + END.x) / 2 + sag * 0.5).toFixed(1)} ${((s.y + END.y) / 2 + sag).toFixed(1)} ${END.x} ${END.y}`)
      const p = s.pts
      let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`
      for (let i = 1; i < N - 1; i++) d += `Q${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)} ${((p[i].x + p[i + 1].x) / 2).toFixed(1)} ${((p[i].y + p[i + 1].y) / 2).toFixed(1)}`
      tail.current?.setAttribute('d', d)
    }
    const step = (t: number, dt: number) => {
      const w = Math.sin(t * 0.7) + 0.5 * Math.sin(t * 1.9 + 1), h = s.hold
      const tx = h ? h.x : BASE.x + w * 13, ty = h ? h.y : BASE.y + Math.sin(t * 1.05 + 0.6) * 10
      const stiff = h ? 120 : 15, c = h ? 17 : 4.6
      s.vx += ((tx - s.x) * stiff - s.vx * c) * dt; s.vy += ((ty - s.y) * stiff - s.vy * c) * dt
      s.x += s.vx * dt; s.y += s.vy * dt
      s.r += (Math.max(-32, Math.min(32, s.vx * 0.11 + w * 3.4)) - s.r) * Math.min(1, dt * 6)
      const a = (s.r * Math.PI) / 180, p = s.pts
      p[0].x = s.x - Math.sin(a) * 68; p[0].y = s.y + Math.cos(a) * 68
      for (let i = 1; i < N; i++) {
        const q = p[i], o = p[i - 1], f = Math.min(1, dt * 20)
        q.x += (o.x + 3.4 + Math.sin(t * 4.2 - i * 0.62) * (2 + i * 0.62) - q.x) * f; q.y += (o.y + 9.5 - q.y) * f
      }
    }
    if (still) {
      s.x = BASE.x; s.y = BASE.y; s.r = 6; s.vx = s.vy = 0
      s.pts.forEach((p, i) => { p.x = BASE.x - 6 + Math.sin(i * 0.7) * 6 + i * 2; p.y = BASE.y + 68 + i * 9 })
      put(); return () => ro.disconnect()
    }
    put()
    const t0 = performance.now() + 260
    const off = onFrame(box.current!, (n, dt) => {
      if (n < t0) return
      while (dt > 0) { const q = Math.min(dt, 0.017); step(n / 1000, q); dt -= q }
      put()
    })
    return () => { off(); ro.disconnect() }
  }, [still, kind])

  const at = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * VW, y: ((e.clientY - r.top) / r.height) * VH } }
  const drop = () => { st.current.hold = null }
  return (
    <div className="hk" ref={box} aria-hidden="true" dir="ltr" style={{ aspectRatio: `${VW} / ${VH}` }}>
      {STRUNG.includes(kind) && (
        <svg viewBox={`0 0 ${VW} ${VH}`}>
          <defs><linearGradient id="hk-s" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="230" y2="400"><stop offset="0" stopColor="#17352f" stopOpacity=".7" /><stop offset="1" stopColor="#17352f" stopOpacity="0" /></linearGradient></defs>
          <path ref={str} fill="none" stroke="url(#hk-s)" strokeWidth="1.7" /><path ref={tail} fill="none" stroke="#b8323a" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      <svg ref={body} viewBox={`0 0 ${VW} ${VH}`} className="ks hk-fig" data-run={still ? '0' : '1'} style={{ transformOrigin: `${(BASE.x / VW) * 100}% ${(BASE.y / VH) * 100}%` }}>
        <g transform={`translate(${BASE.x} ${BASE.y})`} className="hk-b" onPointerDown={(e) => { if (still) return; e.currentTarget.setPointerCapture(e.pointerId); st.current.hold = at(e) }} onPointerMove={(e) => { if (st.current.hold) st.current.hold = at(e) }} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop}>
          <circle r="100" fill="transparent" />
          <g transform="scale(1.5)">{children ?? <KiteShape kind={kind} />}</g>
        </g>
      </svg>
    </div>
  )
}
