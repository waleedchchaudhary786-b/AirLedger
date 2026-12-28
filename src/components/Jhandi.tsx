import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useClarity } from '../clarity'
import { useLang, type Key } from '../i18n'
import { TONE, cutScene } from './cutPaper'
import { papers, worldOf } from './world'

/**
 * THE JHANDIYAN: the menu is a string of paper flags, like the ones strung across a street for a wedding or Independence Day.
 * The string is real enough to play with. Every flag is a small pendulum tied to its neighbours, so a push travels along the line.
 * Scrolling is the wind, the pointer brushes past, a click sends a wave from that flag, and now and then a breeze comes by. At rest nothing runs.
 */
export type Item = { to: string; k: Key; say?: Key; end?: boolean }
export function Jhandi({ items }: { items: Item[] }) {
  const { t, lang } = useLang()
  const { reduced, calm } = useClarity()
  const loc = useLocation()
  const box = useRef<HTMLElement>(null), path = useRef<SVGPathElement>(null), shade = useRef<SVGPathElement>(null), bead = useRef<SVGGElement>(null), li = useRef<(HTMLLIElement | null)[]>([])
  const push = useRef<(i: number, f: number) => void>(() => {}), [hot, setHot] = useState<string | null>(null), wait = useRef(0)
  const still = reduced || calm

  useLayoutEffect(() => {
    const el = box.current!, n = items.length, th = new Float32Array(n), w = new Float32Array(n), dy = new Float32Array(n), vy = new Float32Array(n)
    let x: number[] = [], W = 0, raf = 0, last = 0, wind = 0, sy = scrollY, quiet = 0
    const sag = (q: number) => 9 + 15 * (1 - (2 * q - 1) ** 2)
    const measure = () => { W = el.clientWidth; x = li.current.map((e) => (e ? e.offsetLeft + e.offsetWidth / 2 : 0)); draw() }
    const draw = () => {
      if (!W) return // on a phone the string is not hung
      const pts: [number, number][] = [[-14, 6], ...x.map((q, i): [number, number] => [q, sag(q / W) + dy[i]]), [W + 14, 6]].sort((a, b) => a[0] - b[0]) as [number, number][]
      let d = `M${pts[0][0]} ${pts[0][1]}`
      for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, e] = pts[i]; d += `C${(a + (c - a) * 0.5).toFixed(1)} ${(b + 1.5).toFixed(1)} ${(a + (c - a) * 0.5).toFixed(1)} ${(e + 1.5).toFixed(1)} ${c.toFixed(1)} ${e.toFixed(1)}` }
      path.current?.setAttribute('d', d); shade.current?.setAttribute('d', d)
      li.current.forEach((e, i) => { if (e) e.style.transform = `translate3d(0,${(sag(x[i] / W) + dy[i]).toFixed(2)}px,0) rotate(${th[i].toFixed(4)}rad)` })
      const p = Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)), rtl = document.documentElement.dir === 'rtl', X = 16 + (rtl ? 1 - p : p) * (W - 32)
      let k = 1; while (k < pts.length - 1 && pts[k][0] < X) k++
      const [a, b] = pts[k - 1], [c, e] = pts[k], u = Math.max(0, Math.min(1, (X - a) / (c - a || 1))), s = u * u * (3 - 2 * u)
      bead.current?.setAttribute('transform', `translate(${X.toFixed(1)} ${(b + (e - b) * s).toFixed(1)}) rotate(${(X * 2).toFixed(0)})`)
    }
    const step = (now: number) => {
      raf = 0
      const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016); last = now
      let e = 0
      for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) {
        const a = th[i], L = i ? th[i - 1] : 0, R = i < n - 1 ? th[i + 1] : 0
        w[i] += (-62 * a - 2.5 * w[i] + 46 * (L + R - 2 * a) * 0.5 + wind * (1 + 0.35 * Math.sin(i * 1.9))) * dt * 0.5; th[i] = Math.max(-1.1, Math.min(1.1, a + w[i] * dt * 0.5))
        const yl = i ? dy[i - 1] : 0, yr = i < n - 1 ? dy[i + 1] : 0
        vy[i] += (-120 * dy[i] - 5 * vy[i] + 150 * (yl + yr - 2 * dy[i]) * 0.5) * dt * 0.5; dy[i] += vy[i] * dt * 0.5
        e += Math.abs(th[i]) + Math.abs(w[i]) * 0.2 + Math.abs(dy[i]) * 0.05
      }
      wind *= 0.9; draw()
      quiet = e < 0.02 && Math.abs(wind) < 0.05 ? quiet + 1 : 0
      if (quiet < 6) raf = requestAnimationFrame(step); else last = 0
    }
    const wake = () => { quiet = 0; if (W && !raf && !still && !document.hidden) raf = requestAnimationFrame(step) }
    push.current = (i, f) => { w[i] += f; vy[i] += Math.abs(f) * 16; wake() }
    const scroll = () => { const v = scrollY - sy; sy = scrollY; if (still) { draw(); return } wind += Math.max(-26, Math.min(26, v * 0.55)); wake() }
    let mx = 0, mt = 0
    const move = (ev: PointerEvent) => { // brushing past: only the flags under the pointer feel it
      if (ev.pointerType !== 'mouse') return
      const v = (ev.clientX - mx) / Math.max(6, ev.timeStamp - mt); mx = ev.clientX; mt = ev.timeStamp
      if (Math.abs(v) < 0.05 || Math.abs(v) > 12) return
      const r = el.getBoundingClientRect(); x.forEach((q, i) => { const d = Math.abs(ev.clientX - r.left - q); if (d < 60) w[i] -= Math.max(-3, Math.min(3, v)) * 0.55 * (1 - d / 60) }); wake()
    }
    const ro = new ResizeObserver(measure); ro.observe(el); li.current.forEach((e) => e && ro.observe(e)); document.fonts?.ready.then(measure); measure()
    addEventListener('scroll', scroll, { passive: true }); el.addEventListener('pointermove', move, { passive: true })
    let gust = 0
    const breeze = () => { if (!still && !document.hidden && el.offsetWidth) for (let i = 0; i < n; i++) window.setTimeout(() => push.current(i, 0.9 + 0.5 * Math.sin(i * 2.1)), i * 70); gust = window.setTimeout(breeze, 7000 + Math.random() * 7000) }
    gust = window.setTimeout(breeze, 1400)
    return () => { cancelAnimationFrame(raf); clearTimeout(gust); ro.disconnect(); removeEventListener('scroll', scroll); el.removeEventListener('pointermove', move) }
  }, [items, still, lang])

  // a new page: the wave starts at its flag
  const was = useRef(loc.pathname)
  useEffect(() => { if (was.current === loc.pathname) return; was.current = loc.pathname; setHot(null); const i = items.findIndex((q) => q.to === loc.pathname); if (i >= 0) push.current(i, i % 2 ? 7 : -7) }, [loc.pathname, items])
  const over = (to: string) => { clearTimeout(wait.current); wait.current = window.setTimeout(() => setHot(to), hot ? 60 : 280) }
  const out = () => { clearTimeout(wait.current); wait.current = window.setTimeout(() => setHot(null), 140) }

  return (
    <nav ref={box} className="jh" aria-label="Primary" onPointerLeave={out}>
      <svg className="jh-line" aria-hidden="true"><path ref={shade} className="jh-sh" /><path ref={path} /><g ref={bead} className="jh-bead"><circle r="7.5" fill="#efa04e" stroke="#fffaf0" strokeWidth="2.4" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0-10V-13" stroke="#efa04e" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${i * 60})`} />)}</g></svg>
      <ol>
        {items.map((q, i) => {
          const w = worldOf(q.to)
          return (
            <li key={q.to} ref={(e) => { li.current[i] = e }} data-cut={i % 4} style={papers(w)} onPointerEnter={(e) => e.pointerType === 'mouse' && over(q.to)}>
              <NavLink to={q.to} end={q.end} className="jh-a" onClick={() => { clearTimeout(wait.current); setHot(null); push.current(i, i % 2 ? 9 : -9) }}><span>{t(q.k)}</span></NavLink>
              {hot === q.to && loc.pathname !== q.to && q.say && !still && (
                <span className="jh-pop" data-end={i > items.length - 3 ? 'end' : i < 1 ? 'start' : undefined} aria-hidden="true"><i /><i /><span className="jh-card" style={{ background: TONE[w][0] }}><svg viewBox="110 0 380 236" preserveAspectRatio="xMidYMax slice" className="ks cut" data-run="1" dangerouslySetInnerHTML={{ __html: cutScene(w) }} /><span>{t(q.say)}</span></span></span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
