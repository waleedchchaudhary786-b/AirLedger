import { drawPigeon } from './components/birds'

/** The flock that crosses the screen at a page change. Eighteen drawings of a wingbeat are made once, in five colours, then only stamped. */
const TONES = [['#fff6e4', '#efe0c4'], ['#8a9b94', '#66786f'], ['#fffaf0', '#d3d7cb'], ['#566a62', '#3a5049'], ['#e3e6dc', '#a3aba2']]
const FR = 18, K = 5.2, CW = 190, CH = 230
/** Seconds from the first bird in to the last bird out. */
export const FLOCK_S = 1.7
type Cv = OffscreenCanvas | HTMLCanvasElement
type Cx = CanvasRenderingContext2D
const make = (w: number, h: number): Cv => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }))
let sharp: Cv | null = null, soft: Cv | null = null
export function drawSprites() {
  if (sharp) return
  sharp = make(CW * FR, CH * TONES.length)
  const x = sharp.getContext('2d') as Cx
  TONES.forEach(([a, b], r) => { for (let i = 0; i < FR; i++) { x.save(); x.translate(i * CW + CW / 2, r * CH + CH / 2); x.scale(K, K); drawPigeon(x, Math.cos((i / FR) * Math.PI * 2), a, b, 'rgba(23,53,47,.35)', 0.28); x.restore() } })
  // the nearest birds are a little out of focus
  soft = make(sharp.width / 2, sharp.height / 2)
  const y = soft.getContext('2d') as Cx
  try { y.filter = 'blur(1.6px)' } catch { /* sharp ones will do */ }
  y.drawImage(sharp, 0, 0, soft.width, soft.height)
}
/** One crossing. The returned function draws a moment of it and says whether anyone is still on screen. */
export function crossing(W: number, H: number, dir: number) {
  const n = W < 700 ? 46 : 74, big = 0.6 + 0.4 * Math.min(1, W / 1100)
  const B = Array.from({ length: n }, (_, i) => {
    const z = ((i + 0.5) / n) ** 1.9, q = (i * 0.618) % 1
    return { z, s: (0.24 + z * 1.05) * big, t: 0.02 + ((i * 0.381) % 1) * 0.5, d: 1.16 - z * 0.34, y: H * (0.1 + q * 1.02), up: H * (0.2 + ((i * 0.27) % 1) * 0.3), f: (i * 0.73) % 1, r: 2.5 - z * 0.9, c: i % TONES.length, bend: ((i * 0.47) % 1) * 2 - 1 }
  })
  return (x: Cx, D: number, T: number) => {
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H)
    let live = false
    for (const b of B) {
      const p = (T - b.t) / b.d
      if (p < 1) live = true
      if (p <= 0 || p >= 1) continue
      const e = p + Math.sin(p * Math.PI * 2 + Math.PI) * 0.045, w = CW * b.s, X = -w + (W + 2 * w) * e, Y = b.y - b.up * e + Math.sin(e * Math.PI) * b.bend * H * 0.09
      const beat = T * b.r + b.f, fr = Math.sin(b.f * 9 + T * 2) > 0.7 ? 3 : Math.floor((beat % 1) * FR) // some glide
      const far = b.z > 0.62 && soft, img = (far ? soft : sharp)!, k = far ? 0.5 : 1, a = -0.2 + Math.cos(e * Math.PI) * b.bend * 0.14, c = Math.cos(a), s = Math.sin(a)
      x.setTransform(D * dir * c, D * s, -D * dir * s, D * c, D * (dir > 0 ? X : W - X), D * Y)
      x.drawImage(img, fr * CW * k, b.c * CH * k, CW * k, CH * k, -w / 2, (-CH * b.s) / 2, w, CH * b.s)
    }
    return live
  }
}
