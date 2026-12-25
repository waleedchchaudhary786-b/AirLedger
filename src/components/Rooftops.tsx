import { useEffect, useRef } from 'react'
import { useClarity } from '../clarity'
import { drawKite } from '../paint'
import { paintOn } from '../painter'
import { onFrame } from '../ticker'
import { drawPigeon } from './birds'

/**
 * The end of every page: rooftops at first light. Windows come on one by one and the pigeons go up.
 * Point near them, or tap, and the whole flock takes off, wheels round and settles again. Decoration only.
 */
type Bird = { x: number; y: number; vx: number; vy: number; hx: number; hy: number; s: number; f: number; c: string; up: number; a: number }
const COLS = ['#fff6e4', '#5d6f68', '#fff6e4', '#8c9a92', '#3b4f48']
export function Rooftops({ roofs = true, className = '' }: { roofs?: boolean; className?: string }) {
  const { reduced, calm } = useClarity()
  const base = useRef<HTMLCanvasElement>(null), cv = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null)
  const still = reduced || calm
  useEffect(() => {
    const el = box.current!, c = cv.current!, x = c.getContext('2d')!
    let W = 0, H = 0, D = 1, rest = 0, seen = 0, fly: number[][] = [], on = false, birds: Bird[] = [], win: number[][] = [], idle = 0
    const size = async () => {
      if (!box.current || el.clientWidth === W) return
      W = el.clientWidth; H = el.clientHeight; D = Math.min(1.5, devicePixelRatio || 1)
      c.width = W * D; c.height = H * D; x.setTransform(D, 0, 0, D, 0, 0)
      let tops: number[][] = []
      if (roofs) { const w0 = W; tops = await paintOn(base.current!, { kind: 'roofs', w: W, h: H, far: 104, near: 60 }); if (!box.current || W !== w0) return; base.current!.classList.add('in') }
      win = tops.flatMap(([a, y, w], i) => (w > 50 ? [[a + w * 0.24, y + 15, i], [a + w * 0.58, y + 15, i + 3.3], ...(i % 3 ? [] : [[a + w * 0.24, y + 34, i + 5.1]])] : []))
      // two people on the roofs, each with a kite up
      const wide = tops.filter(([a, , w]) => w > 40 && a > 20 && a + w < W - 20)
      fly = wide.length ? [0.22, 0.74].slice(0, W < 600 ? 1 : 2).map((f, i) => { const t = wide[Math.min(wide.length - 1, Math.floor(wide.length * f))]; return [t[0] + t[2] * 0.5, t[1], i] }) : []
      const n = W < 600 ? 15 : 28
      birds = Array.from({ length: n }, (_, i) => {
        const t = tops.length ? tops[Math.floor(((i * 0.618) % 1) * tops.length)] : null
        const hx = t ? t[0] + t[2] * (0.12 + ((i * 0.37) % 1) * 0.76) : W * ((i * 0.618) % 1), hy = t ? t[1] - 1 : H * (0.3 + ((i * 0.37) % 1) * 0.3)
        return { x: hx, y: hy, hx, hy, vx: 0, vy: 0, s: 0.8 + ((i * 0.71) % 1) * 0.5, f: i * 1.7, c: COLS[i % 5], up: t ? 0 : 1e9, a: i }
      })
      draw(performance.now())
    }
    const bird = (b: Bird, t: number) => {
      const k = b.s * (W < 600 ? 0.85 : 1), fly = b.up > 0, d = b.vx < 0 ? -1 : 1
      x.save(); x.translate(b.x, b.y); x.scale(d * k * (fly ? 0.82 : 1), k * (fly ? 0.82 : 1))
      if (fly) x.rotate(Math.max(-0.5, Math.min(0.5, b.vy * d * 0.004)))
      x.fillStyle = b.c; x.strokeStyle = 'rgba(23,53,47,.55)'; x.lineWidth = 0.8
      if (fly) {
        drawPigeon(x, Math.sin(t * 0.017 + b.f) * (b.vy > 14 ? 0.4 : 1), b.c, b.c === '#fff6e4' ? '#e4dcc6' : b.c, 'rgba(23,53,47,.5)')
      } else {
        const n = Math.sin(t * 0.004 + b.f * 3) > 0.86 ? 2.4 : 0
        x.beginPath(); x.moveTo(-10, -1); x.quadraticCurveTo(-3, -8.5, 3, -8); x.quadraticCurveTo(7, -4, 2, -0.5); x.quadraticCurveTo(-3, 0.8, -10, -1); x.fill(); x.stroke()
        x.beginPath(); x.arc(5.5 + n * 0.5, -9.5 + n, 2.7, 0, 7); x.fill(); x.stroke()
      }
      x.restore()
    }
    const draw = (t: number) => {
      x.clearRect(0, 0, W, H)
      win.forEach(([a, y, i]) => {
        const p = still ? 0.8 : Math.min(1, Math.max(0, (t - seen - 300 - ((i * 0.618) % 1) * 3800) / 500))
        if (seen === 0 && !still) return
        x.fillStyle = `rgba(247,196,120,${(p * (0.8 + (still ? 0 : 0.14 * Math.sin(t * 0.002 + i * 4)))).toFixed(3)})`; x.fillRect(a, y, 6, 9)
      })
      fly.forEach(([a, y, i]) => {
        const q = t * 0.001 + i * 2.4, pull = still ? 0 : Math.max(0, Math.sin(q * 2.2)) * Math.max(0, Math.sin(q * 0.5)), dir = i ? -1 : 1
        const kx = a + dir * (88 + Math.sin(q * 0.8) * 20), ky = y - 128 - Math.sin(q * 1.1) * 13 - pull * 20, hx = a + dir * (7 + pull * -3), hy = y - 17 + pull * 6
        x.strokeStyle = 'rgba(23,53,47,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(hx, hy); x.quadraticCurveTo((hx + kx) / 2 - dir * 6, (hy + ky) / 2 + 26 - pull * 24, kx, ky); x.stroke()
        drawKite(x, kx, ky, 11, i ? 3 : 0, dir * 0.2 + Math.sin(q * 1.6) * 0.18 + pull * 0.3 * dir)
        // the flyer: legs, kurta, head, arms working the line
        x.strokeStyle = '#1d322c'; x.lineCap = 'round'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(a - 2, y - 7); x.lineTo(a - 3.4, y); x.moveTo(a + 2, y - 7); x.lineTo(a + 3.6, y); x.stroke()
        x.fillStyle = i ? '#e9a06b' : '#fff6e4'; x.beginPath(); x.moveTo(a - 3.4, y - 19); x.lineTo(a + 3.4, y - 19); x.lineTo(a + 5, y - 6); x.lineTo(a - 5, y - 6); x.fill()
        x.lineWidth = 2; x.beginPath(); x.moveTo(a + dir * 2, y - 17); x.lineTo(hx, hy); x.moveTo(a - dir * 2, y - 16.5); x.lineTo(a + dir * 4, y - 11 - pull * 3); x.stroke()
        x.fillStyle = '#1d322c'; x.beginPath(); x.arc(a, y - 23, 3.6, 0, 7); x.fill()
      })
      birds.forEach((b) => bird(b, t))
    }
    const lift = (px?: number) => { idle = 0; birds.forEach((b, i) => { if (b.up <= 0) { b.up = 9 + (i % 7); b.vy = -90 - (i % 5) * 18; b.vx = (px == null ? (i % 2 ? 1 : -1) : b.x < px ? -1 : 1) * (50 + (i % 6) * 16) } else if (px != null) { b.vx += (b.x < px ? -1 : 1) * 130; b.vy -= 60 } }) }
    const step = (t: number, dt: number) => {
      const T = t / 1000, cx = W * (0.5 + 0.34 * Math.sin(T * 0.42)), cy = H * (0.24 + 0.1 * Math.sin(T * 0.93))
      let up = 0
      birds.forEach((b, i) => {
        if (b.up <= 0) return
        up++; b.up -= dt
        const home = b.up < 4 && b.hy > H * 0.3 && roofs, a = T * (1.1 + (i % 4) * 0.12) + i * 0.9, R = 46 + (i % 6) * 19
        const tx = home ? b.hx : cx + Math.cos(a) * R * 1.9, ty = home ? b.hy : cy + Math.sin(a) * R * 0.62, dx = tx - b.x, dy = ty - b.y, L = Math.hypot(dx, dy)
        const sp = home ? Math.min(190, 24 + L * 1.7) : 165, f = Math.min(1, dt * (home ? 4 : 2.1))
        b.vx += ((dx / (L + 1)) * sp - b.vx) * f; b.vy += ((dy / (L + 1)) * sp - b.vy) * f
        b.x += b.vx * dt; b.y += b.vy * dt
        if (home && L < 5) { b.x = b.hx; b.y = b.hy; b.up = 0; b.vy = 0 } else if (home) b.up = Math.max(b.up, 0.1)
      })
      if (!up) { idle += dt; if (idle > 16) lift() }
    }
    size()
    const ro = new ResizeObserver(() => { size() }); ro.observe(el)
    if (still) return () => ro.disconnect()
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (e.intersectionRatio > 0.45 && !seen) { seen = performance.now(); setTimeout(() => lift(), 700) } }, { threshold: [0, 0.5] }); io.observe(el)
    const stop = onFrame(el, (n, dt) => {
      step(n, dt)
      // everyone sitting still: a slow frame now and then is enough for nodding heads
      if (!fly.length && n - seen > 5000 && !birds.some((b) => b.up > 0)) { if (n - rest < 160) return; rest = n }
      draw(n)
    })
    const go = (e: PointerEvent) => { if (!on) return; const r = el.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; if (Y < 0 || Y > H) return; const hit = birds.some((b) => Math.hypot(b.x - X, b.y - Y) < (e.type === 'pointerdown' ? 120 : 46)); if (hit && (e.type === 'pointerdown' || birds.some((b) => b.up <= 0))) lift(X) }
    addEventListener('pointermove', go, { passive: true }); addEventListener('pointerdown', go, { passive: true })
    return () => { stop(); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', go); removeEventListener('pointerdown', go) }
  }, [roofs, still])
  return <div ref={box} className={`roofs ${className}`} aria-hidden="true">{roofs && <canvas ref={base} />}<canvas ref={cv} /></div>
}
