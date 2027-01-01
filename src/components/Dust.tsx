import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useClarity } from '../clarity'

/**
 * A page title made of what the site is about. A few thousand specks blow in as brown dust, find their places and become the words.
 * The real text is always in the page; the canvas on top is thrown away when it has settled. Lines are read from the browser, so it works for Nastaliq.
 */
export function Dust({ text, delay = 0, className = '' }: { text: string; delay?: number; className?: string }) {
  const { reduced, calm } = useClarity()
  const still = reduced || calm
  const box = useRef<HTMLSpanElement>(null), word = useRef<HTMLSpanElement>(null)
  const [done, setDone] = useState(still)
  useEffect(() => { setDone(still) }, [text, still])
  useLayoutEffect(() => {
    if (still) return
    let raf = 0, dead = false, cv: HTMLCanvasElement | null = null
    const T = word.current!, B = box.current!
    const end = () => { if (dead) return; cv?.remove(); cv = null; T.style.opacity = ''; setDone(true) }
    const safety = window.setTimeout(end, 5000 + delay * 1000)
    T.style.opacity = '0'
    const start = () => {
      if (dead) return
      const cs = getComputedStyle(T), fs = parseFloat(cs.fontSize), rtl = cs.direction === 'rtl', o = B.getBoundingClientRect(), node = T.firstChild as Text
      const padX = Math.min(170, innerWidth * 0.3), padY = fs * 0.9, W = Math.ceil(o.width + padX * 2), H = Math.ceil(o.height + padY * 2)
      const c = document.createElement('canvas'); c.width = W; c.height = H
      const x = c.getContext('2d', { willReadFrequently: true })!
      x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left'; x.fillStyle = '#000'
      if ('letterSpacing' in x && cs.letterSpacing !== 'normal') (x as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing
      const asc = x.measureText(text).fontBoundingBoxAscent
      let i = 0
      for (const w of text.split(' ')) {
        const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + w.length); i += w.length + 1
        const q = r.getClientRects()[0]; if (!q) continue
        x.fillText(w, (rtl ? q.right : q.left) - o.left + padX, q.top - o.top + padY + asc)
      }
      const px = x.getImageData(0, 0, W, H).data
      let step = Math.max(2, fs / 30), pts: number[] = []
      for (let tries = 0; tries < 6; tries++) { pts = []; for (let y = 0; y < H; y += step) for (let X = 0; X < W; X += step) if (px[((y | 0) * W + (X | 0)) * 4 + 3] > 120) pts.push(X, y); if (pts.length < 11000) break; step *= 1.18 }
      const n = pts.length / 2, R = new Float32Array(n * 4), wind = rtl ? -1 : 1
      for (let k = 0; k < n; k++) { R[k * 4] = 90 + Math.random() * 260; R[k * 4 + 1] = (Math.random() - 0.62) * 190; R[k * 4 + 2] = (rtl ? 1 - pts[k * 2] / W : pts[k * 2] / W) * 0.3 + Math.random() * 0.24; R[k * 4 + 3] = Math.random() * 6.28 }
      const D = Math.min(1.5, devicePixelRatio || 1)
      cv = document.createElement('canvas'); cv.width = W * D; cv.height = H * D; cv.setAttribute('aria-hidden', 'true'); cv.className = 'dust-c'
      cv.style.cssText = `width:${W}px;height:${H}px;left:${-padX}px;top:${-padY}px`; B.appendChild(cv)
      const g = cv.getContext('2d')!; g.scale(D, D)
      const t0 = performance.now() + delay * 1000, L = 0.92, ink = cs.color
      const loop = (now: number) => {
        if (dead || !cv) return
        const t = (now - t0) / 1000
        if (t < 0) { raf = requestAnimationFrame(loop); return }
        const out = Math.max(0, Math.min(1, (t - 1.34) / 0.3))
        T.style.opacity = String(Math.min(1, out * 1.6)); g.clearRect(0, 0, W, H)
        if (out >= 1) { end(); return }
        const fade = 1 - out
        for (let pass = 0; pass < 3; pass++) {
          g.fillStyle = pass === 0 ? '#8a7a62' : pass === 1 ? '#5d5142' : ink; g.globalAlpha = fade * (pass === 0 ? 0.6 : pass === 1 ? 0.85 : 1)
          for (let k = 0; k < n; k++) {
            const p = Math.min(1, (t - R[k * 4 + 2]) / L); if (p <= 0) continue
            if ((p < 0.45 ? 0 : p < 0.82 ? 1 : 2) !== pass) continue
            const e = 1 - Math.pow(1 - p, 3), q = 1 - e, a = R[k * 4 + 3], s = step * (0.72 + 0.5 * e) + 0.3
            g.fillRect(pts[k * 2] - wind * R[k * 4] * q + Math.sin(a + p * 7) * 26 * q, pts[k * 2 + 1] + R[k * 4 + 1] * q + Math.cos(a + p * 6) * 18 * q, s, s)
          }
        }
        raf = requestAnimationFrame(loop)
      }
      raf = requestAnimationFrame(loop)
    }
    const f = getComputedStyle(T)
    Promise.race([document.fonts.load(`${f.fontWeight} ${f.fontSize} ${f.fontFamily.split(',')[0]}`, text), new Promise((r) => setTimeout(r, 1200))]).then(() => requestAnimationFrame(start), start)
    return () => { dead = true; clearTimeout(safety); cancelAnimationFrame(raf); cv?.remove(); T.style.opacity = '' }
  }, [text, still]) // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={box} className={`dust ${className}`} data-done={done}><span ref={word}>{text}</span></span>
}
