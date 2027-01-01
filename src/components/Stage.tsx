import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useClarity } from '../clarity'
import { ART, TONE, dome, layer, ring, tree } from './cutPaper'
import { geo, halves, hill, papers, type World } from './world'

/**
 * THE STAGE: every page opens as a paper theatre. Two dark sheets stand in front with an opening cut in them, and the page's own scene is behind,
 * in layers with real distance between them. The sheets slide apart when you arrive, they part a little as you move, and as you scroll you travel
 * in through the opening until the scene fills the screen and the first page sheet comes up over it.
 * Each layer is drawn once and then only moved.
 */
type Depth = { k: number; d: number; y: number }
// how much each layer grows as you go in, how far it follows the pointer, and how far it sinks
const DEPTHS: Depth[] = [{ k: 0.1, d: 4, y: 0 }, { k: 0.2, d: 8, y: 0 }, { k: 0.34, d: 13, y: 10 }, { k: 0.52, d: 20, y: 26 }, { k: 0.8, d: 27, y: 60 }, { k: 1.55, d: 36, y: 0 }, { k: 2.5, d: 48, y: 0 }]

export function Stage({ world, children }: { world: World; children: ReactNode }) {
  const { reduced, calm } = useClarity()
  const box = useRef<HTMLElement>(null), say = useRef<HTMLDivElement>(null), layers = useRef<(HTMLDivElement | null)[]>([])
  const [g, setG] = useState(() => geo(document.documentElement.clientWidth, Math.max(520, innerHeight), document.documentElement.dir === 'rtl'))
  const [open, setOpen] = useState(false)
  const t = TONE[world]

  useLayoutEffect(() => {
    const el = box.current!
    const size = () => { const W = el.clientWidth, H = el.clientHeight, rtl = document.documentElement.dir === 'rtl'; setG((o) => (o.W === W && Math.abs(o.H - H) < 2 && (o.cx > W / 2) === (W >= 860 && !rtl) ? o : geo(W, H, rtl))) }
    const ro = new ResizeObserver(size); ro.observe(el); size()
    const mo = new MutationObserver(size); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] })
    dispatchEvent(new Event('lal:stage')) // the page change can let go: this stage starts shut, in the same colour
    return () => { ro.disconnect(); mo.disconnect() }
  }, [])
  useEffect(() => { const id = window.setTimeout(() => setOpen(true), 60); return () => clearTimeout(id) }, [])

  useEffect(() => {
    const el = box.current!
    let raf = 0, px = 0, py = 0, tx = 0, ty = 0, sy = scrollY, off = false
    const still = reduced || calm
    const put = () => {
      raf = 0
      const H = el.clientHeight, p = Math.min(1.12, Math.max(0, scrollY / H)), gone = p >= 1.1
      if (gone !== off) { off = gone; el.style.visibility = gone ? 'hidden' : ''; el.classList.toggle('zz', gone) }
      if (gone) return
      const go2 = p > 0.03; if ((el.dataset.go === '1') !== go2) el.dataset.go = go2 ? '1' : '0' // while you travel in, the small moving parts hold still
      px += (tx - px) * 0.09; py += (ty - py) * 0.09; sy += (scrollY - sy) * 0.24
      const q = still ? 0 : Math.min(1.12, Math.max(0, sy / H)), e = q * q * (1.7 - 0.7 * q)
      layers.current.forEach((l, i) => { if (!l) return; const D = DEPTHS[i]; if (i > 4) { const z = (1 + e * D.k) * (i > 5 ? 1.16 : 1) * 0.86, X = (Math.max(g.cx, g.W - g.cx) + 50) / (g.rx * z), Y = Math.max(g.cy, g.H * (1 - p) - g.cy) / (g.ry * z), out = !still && X * X + Y * Y < 1; if (out !== (l.style.visibility === 'hidden')) l.style.visibility = out ? 'hidden' : ''; if (out) return } l.style.transform = `translate3d(${(-px * D.d).toFixed(2)}px,${(-py * D.d * 0.6 + e * D.y).toFixed(2)}px,0) scale(${(1 + e * D.k).toFixed(4)})` })
      if (say.current) { say.current.style.transform = `translate3d(${(px * 5).toFixed(2)}px,${(-q * H * 0.3).toFixed(1)}px,0)`; say.current.style.opacity = String(Math.max(0, 1 - p * 2.1)); say.current.style.visibility = p > 0.5 ? 'hidden' : '' }
      if (!still && (Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002 || Math.abs(scrollY - sy) > 0.3)) raf = requestAnimationFrame(put)
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(put) }
    const move = (e: PointerEvent) => { if (still || off || e.pointerType !== 'mouse') return; tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; go() }
    let b0: number | null = null, c0 = 0
    const tilt = (e: DeviceOrientationEvent) => { if (still || off || e.gamma == null || e.beta == null) return; b0 ??= e.beta; c0 ||= e.gamma; tx = Math.max(-1, Math.min(1, (e.gamma - c0) / 22)); ty = Math.max(-1, Math.min(1, (e.beta - b0) / 22)); go() }
    addEventListener('scroll', go, { passive: true }); addEventListener('pointermove', move, { passive: true }); addEventListener('deviceorientation', tilt, { passive: true }); put()
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('pointermove', move); removeEventListener('deviceorientation', tilt) }
  }, [reduced, calm, g])

  const art = useMemo(() => {
    const w = t[9], d = t[10], dark = t[8]
    return [
      ring(286, w, d, t[4], 0) + ring(212, w, d, t[5], 1),
      ring(148, w, d, t[6], 2),
      tree(-64, 206, 104, dark) + tree(-150, 210, 78, dark) + dome(-250, 200, 26, dark) + tree(650, 208, 112, dark) + tree(742, 212, 82, dark) + dome(850, 202, 28, dark) + layer(hill(198, 11, 1), t[7]) + tree(28, 220, 72, dark) + tree(572, 218, 76, dark) + layer(hill(215, 8, 2.6), dark),
      ART[world],
      layer(hill(225, 7, 0.4), t[1]) + layer(hill(239, 6, 3.3), t[0]),
    ]
  }, [world, t])
  const s1 = useMemo(() => halves(g, 1, t[9], t[10] * 0.9, 0.6), [g, t]), s2 = useMemo(() => halves(g, 1.16, Math.max(3, Math.round(t[9] * 0.6)), t[10] * 1.1, 2.2), [g, t])
  const css = papers(world)
  return (
    <header ref={box} className="stage" data-open={open} data-world={world} style={{ ...css, background: t[3] }}>
      <div className="st-scene" aria-hidden="true" dir="ltr">
        {art.map((h, i) => (
          <div key={i} className="st-lay" ref={(e) => { layers.current[i] = e }} style={{ transformOrigin: `${g.cx}px ${g.cy}px` }}>
            <svg className={`st-in st-a${i} ks cut`} data-run={open ? '1' : '0'} viewBox="0 0 600 260" style={{ left: g.cx - 300 * g.S, top: g.cy + g.ry * 0.66 - 212 * g.S, width: 600 * g.S, height: 260 * g.S, ['--s' as string]: `${g.S}` }} dangerouslySetInnerHTML={{ __html: h }} />
          </div>
        ))}
        {[{ s: s1, c: t[2], n: 5 }, { s: s2, c: t[0], n: 6 }].map(({ s, c, n }) => (
          <div key={n} className="st-lay" ref={(e) => { layers.current[n] = e }} style={{ transformOrigin: `${g.cx}px ${g.cy}px` }}>
            {(['l', 'r'] as const).map((q) => (
              <svg key={q} className={`st-half st-${q} st-h${n}`} width={g.W} height={g.H} viewBox={`0 0 ${g.W} ${g.H}`} style={{ ['--shut' as string]: `${q === 'l' ? s.shut : -s.shut}px` }}>
                <path d={s[q]} fill="#120906" opacity=".26" transform="translate(9 12)" />
                <path d={s[q]} fill={c} />
                <path d={q === 'l' ? s.le : s.re} fill="none" stroke="#fff6e4" strokeOpacity=".2" strokeWidth="1.6" />
              </svg>
            ))}
          </div>
        ))}
        <i className="st-grain" />
      </div>
      <div ref={say} className="st-say wrap">{children}</div>
    </header>
  )
}
