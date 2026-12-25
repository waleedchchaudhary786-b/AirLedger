import { useEffect, useRef } from 'react'
import { useClarity } from '../clarity'
import { drawPigeon } from './birds'

/** Changing page puts up the pigeons: a whole roof of them bursts past, close enough to cover the page, and the new one is behind them. */
const TONES = [['#fff6e4', '#efe0c4'], ['#7f918a', '#5d6f68'], ['#fffaf0', '#c9cfc4'], ['#4a5f57', '#30463f'], ['#dfe3d8', '#93a39b']]
export function Flush({ k }: { k: string }) {
  const { reduced, calm } = useClarity()
  const cv = useRef<HTMLCanvasElement>(null), was = useRef(k)
  useEffect(() => {
    if (was.current === k) return
    was.current = k
    if (reduced || calm) return
    const c = cv.current!, x = c.getContext('2d')!, W = innerWidth, H = innerHeight, D = Math.min(W < 700 ? 1.5 : 1.25, devicePixelRatio || 1), s = document.documentElement.dir === 'rtl' ? -1 : 1
    c.width = W * D; c.height = H * D; c.style.display = 'block'
    const n = W < 700 ? 58 : 92, big = Math.min(1, W / 900)
    const B = Array.from({ length: n }, (_, i) => {
      const z = Math.pow(Math.random(), 1.7), S = (1.6 + z * 9.4) * (0.55 + 0.45 * big)
      return { S, z, t: Math.random() * 0.36 + (1 - z) * 0.06, d: 0.56 + (1 - z) * 0.22, y0: H * (0.2 + Math.random() * 1.05), up: H * (0.25 + Math.random() * 0.45), f: Math.random() * 7, r: 11 + (1 - z) * 9, c: TONES[i % 5] }
    }).sort((a, b) => a.z - b.z)
    let raf = 0; const t0 = performance.now()
    const loop = (now: number) => {
      const t = (now - t0) / 1000
      x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H)
      let live = false
      for (const b of B) {
        const p = (t - b.t) / b.d; if (p < 1) live = true; if (p <= 0 || p >= 1) continue
        const m = b.S * 26, X = -m + (W + 2 * m) * p, Y = b.y0 - b.up * p * (1.5 - 0.5 * p)
        x.save(); x.translate(s > 0 ? X : W - X, Y); x.scale(b.S * s, b.S); x.rotate(-0.34 + Math.sin(b.f + t * 5) * 0.05)
        drawPigeon(x, Math.sin(t * b.r * 2.3 + b.f), b.c[0], b.c[1], 'rgba(23,53,47,.45)', Math.min(0.6, 1.5 / b.S)); x.restore()
      }
      if (live) raf = requestAnimationFrame(loop); else { c.style.display = 'none'; c.width = c.height = 1 }
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); c.style.display = 'none' }
  }, [k, reduced, calm])
  return <canvas ref={cv} className="flush" aria-hidden="true" />
}
