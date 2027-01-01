import { useEffect, useRef, useState } from 'react'
import { useClarity } from '../clarity'
import { FLOCK_S, crossing, drawSprites } from '../flock'

/** Changing page puts up the pigeons: a flock crosses in front of the paper sheets as they close and open. It is drawn on another thread where the browser can. */
export function Flush({ k }: { k: string }) {
  const { reduced, calm } = useClarity()
  const box = useRef<HTMLDivElement>(null), was = useRef(k), worker = useRef<Worker | null>(null), cv = useRef<HTMLCanvasElement | null>(null)
  useEffect(() => {
    if (reduced) return
    const id = window.setTimeout(() => {
      const c = document.createElement('canvas')
      c.className = 'flush'; c.setAttribute('aria-hidden', 'true'); box.current?.append(c); cv.current = c
      try {
        if (!('transferControlToOffscreen' in c)) throw 0
        const w = new Worker(new URL('../flock.worker.ts', import.meta.url), { type: 'module' })
        w.onerror = () => { w.terminate(); worker.current = null; const n = document.createElement('canvas'); n.className = 'flush'; c.replaceWith(n); cv.current = n; drawSprites() }
        w.onmessage = () => { if (cv.current) cv.current.style.display = 'none' }
        const off = c.transferControlToOffscreen()
        w.postMessage({ canvas: off }, [off]); worker.current = w
      } catch { drawSprites() }
    }, 900)
    return () => { clearTimeout(id); worker.current?.terminate(); worker.current = null; cv.current?.remove(); cv.current = null }
  }, [reduced])
  const [call, setCall] = useState(0), last = useRef(0)
  useEffect(() => { const f = () => setCall((n) => n + 1); addEventListener('lal:flock', f); return () => removeEventListener('lal:flock', f) }, []) // the moon in the footer sends them up too
  useEffect(() => {
    if (was.current === k && last.current === call) return
    was.current = k; last.current = call
    const c = cv.current
    if (reduced || calm || !c) return
    const W = innerWidth, H = innerHeight, D = Math.min(W < 700 ? 1.6 : 1.25, devicePixelRatio || 1), dir = document.documentElement.dir === 'rtl' ? -1 : 1
    c.style.display = 'block'
    if (worker.current) {
      worker.current.postMessage({ go: { W, H, D, dir } })
      const id = window.setTimeout(() => { c.style.display = 'none' }, FLOCK_S * 1000 + 900)
      return () => clearTimeout(id)
    }
    c.width = W * D; c.height = H * D
    const x = c.getContext('2d')!, draw = crossing(W, H, dir), t0 = performance.now()
    let raf = 0
    const loop = (now: number) => { if (draw(x, D, (now - t0) / 1000)) raf = requestAnimationFrame(loop); else c.style.display = 'none' }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [k, call, reduced, calm])
  return <div ref={box} aria-hidden="true" />
}
