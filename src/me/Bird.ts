import { CLOTHS, WEAR, type Look } from './look'
import META_ from './art/meta.json'

/**
 * GHUTROO, PAINTED. He looks three dimensional and is not. Every piece of him (body, head, single feathers, legs, clothes) is a flat picture
 * that was sculpted and lit once, offline (art/). Here the pieces are only placed, turned and layered on a plain 2D canvas, so he needs no
 * graphics chip and one drawing of him takes well under a millisecond.
 *
 * Two things keep him smooth at any frame rate:
 *  - Between two painted views, each picture is bent the last few degrees by the depth of the shape in it, then the two are blended.
 *    So a turn has no steps, although only eleven views of a quarter turn exist.
 *  - The feathers of an open wing are placed by their true positions in space, one by one, for the exact moment being drawn.
 * Units: x forward, y up, z to his side, feet at 0. He is about 2.6 tall.
 */
type V3 = [number, number, number]
type V2 = [number, number]
type Cut = [number, number, number, number, number, number]
type Img = CanvasImageSource
const META = META_ as unknown as { px: number; qpx: number; mpx: number; files: Record<string, string> } & Record<string, Record<string, Cut>>
const ART = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' })

export type Pose = {
  yaw: number; pitch: number; roll: number; open: number; flap: number; tip: number; hy: number; hp: number; hr: number; hx: number; fan: number; tuck: number
  sweep: number; twist: number; hand: number; flip: number; blink: number; puff: number; gx: number; gy: number; gl: number; lean: number; squash: number; soot: number; size: number
}
export const REST: Pose = { yaw: 0.5, pitch: 0, roll: 0, open: 0, flap: 0, tip: 0, hy: 0, hp: 0, hr: 0, hx: 0, fan: 0, tuck: 0, sweep: 0, twist: 0, hand: 0, flip: 0, blink: 0, puff: 0, gx: 0, gy: 0, gl: 0, lean: 0, squash: 1, soot: 0, size: 1 }
/** Width of the canvas in his units, and where his feet are, measured up from the bottom. */
export const SPAN = 6.8, FEET = 0.27

const PALS = 5, TINTED = ['topi', 'muffler', 'letter'], NECK = ['muffler', 'garland', 'letter'], PX = META.px
const FRONT = -Math.PI / 2, KEYS = [-0.4, -0.65, -0.9, -1.15, -1.36, FRONT]
/** The painted views: how far he is turned (from nearly side on to facing you) and how far his head is bowed or raised. */
const YAW = Array.from({ length: 11 }, (_, i) => (i % 2 ? (KEYS[(i - 1) / 2] + KEYS[(i + 1) / 2]) / 2 : KEYS[i / 2])), PIT = [-0.55, -0.1, 0.35]
/** Seen from the front his eyes are cheated forward, as animators do, so that he can look at you. */
const PHI = [0, 0, 0, 0.05, 0.1, 0.17, 0.24, 0.32, 0.4, 0.43, 0.46]

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), mix = (a: number, b: number, t: number) => a + (b - a) * t
const S = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const m3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]
const rx = (p: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c] }
const ry = (p: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c] }
const rz = (p: V3, a: number): V3 => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]] }

/* ---------------------------------- pictures ---------------------------------- */
const sheets = new Map<string, { img: Img | null }>(), waiting = new Set<HTMLCanvasElement>()
/** Fired on window, and as `again` on every canvas of his, when more of him has loaded. */
export const ART_EVENT = 'lal:art'
const tell = () => { waiting.forEach((c) => c.dispatchEvent(new Event('again'))); dispatchEvent(new Event(ART_EVENT)) }
function sheet(name: string): Img | null {
  const had = sheets.get(name); if (had) return had.img
  const s: { img: Img | null } = { img: null }, im = new Image(); sheets.set(name, s)
  im.src = ART[`./art/${META.files[name]}`]
  // decoded off the page's own thread, and as a bitmap where possible, so that his first flap does not wait for it
  im.decode().then(async () => { s.img = 'createImageBitmap' in window ? await createImageBitmap(im).catch(() => im) : im; tell() }, () => { setTimeout(() => { sheets.delete(name); tell() }, 4000) })
  return null
}
/** Dyed cloth: the same garment was photographed once in white and once in black, and any colour lies between the two. */
function dyed(name: string, cloth: number): Img | null {
  const key = `${name}|${cloth}`, had = sheets.get(key); if (had) return had.img
  const w = sheet(name + 'w') as ImageBitmap | null, k = sheet(name + 'k') as ImageBitmap | null; if (!w || !k) return null
  const c = document.createElement('canvas'); c.width = w.width; c.height = w.height
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(w, 0, 0); const A = g.getImageData(0, 0, c.width, c.height); g.clearRect(0, 0, c.width, c.height); g.drawImage(k, 0, 0)
  const B = g.getImageData(0, 0, c.width, c.height), h = CLOTHS[cloth] ?? CLOTHS[0], q = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  for (let i = 0; i < A.data.length; i += 4) for (let j = 0; j < 3; j++) A.data[i + j] = B.data[i + j] + (A.data[i + j] - B.data[i + j]) * q[j]
  // back onto a fresh canvas: one that has been read from stays slow to draw
  const out = document.createElement('canvas'); out.width = c.width; out.height = c.height; out.getContext('2d')!.putImageData(A, 0, 0)
  sheets.set(key, { img: out }); return out
}

/* ---------------------------------- depth ---------------------------------- */
/**
 * How near to you the surface of a picture is at x, for a shape turned by yaw. Each shape is an egg standing on his axis; its middle and its
 * half length and half width were measured from the outlines of the painted views. `reach` is something thin beyond the egg, along its length:
 * the tail behind the body, the beak before the head. All of it is continuous, or strips of a picture would tear.
 */
type Egg = { x: number; a: number; b: number; tail?: number; beak?: number }
const EGGS: Record<string, Egg> = { body: { x: 0.12, a: 0.9, b: 0.7, tail: 1.3 }, head: { x: 0.8, a: 0.55, b: 0.54, beak: 0.79 }, mask: { x: 1.33, a: 0.215, b: 0.31 } }, PIVOT = 0.52
type Depth = (x: number) => number
function depthOf(e: Egg, yaw: number, pivot: number): Depth {
  const c = Math.cos(yaw), s = Math.sin(yaw), a = e.a ** 2, b = e.b ** 2, xx = a * c * c + b * s * s, xz = (b - a) * s * c, R = Math.sqrt(xx), k = Math.sqrt(Math.max(0, a * s * s + b * c * c - (xz * xz) / xx)), x0 = e.x * c, z0 = (pivot - e.x) * s, slope = c > 0.05 ? -s / c : 0
  return (x) => {
    const d = x - x0, i = clamp(d, -R, R); let z = (xz / xx) * i + k * Math.sqrt(Math.max(0, 1 - (i * i) / xx))
    if (e.tail && d < -R) z += Math.max(-e.tail, d + R) * slope
    if (e.beak && d > 0 && e.beak * c > R) z = Math.max(z, Math.min(d * slope, -e.beak * s))
    return z0 + z
  }
}
const DEPTH = { body: YAW.map((y) => depthOf(EGGS.body, y, 0)), head: YAW.map((y) => depthOf(EGGS.head, y, PIVOT)), mask: YAW.map((y) => depthOf(EGGS.mask, y, PIVOT)) }
const STRIPS = 8
/** Room for the head and what he wears on it, measured from the joint of his neck: left, top, width, height. And the bands it is laid down in. */
const HEADBOX = [-1.15, -1.75, 2.5, 2.95], BANDS = 9, NECKS = 14

/* ---------------------------------- the wing ---------------------------------- */
const through = (T: number[][], u: number) => {
  const n = T.length - 1, x = clamp(u * n, 0, n - 1e-6), k = Math.floor(x), t = x - k, p = (i: number) => T[clamp(i, 0, n)], [a, b, c, d] = [p(k - 1), p(k), p(k + 1), p(k + 2)]
  return b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))
}
/** fr/ft: root and tip when folded. or/ot: when open. fw/ow: half width. span: 0 at the shoulder, 1 at the wing tip. */
type Feather = { fr: V3; ft: V3; or: V3; ot: V3; fw: number; ow: number; span: number; pic: string; bake: number }
const FLANK: V3 = [0.02, 0.3, 0.95], UP: V3 = [0, 1, 0]
const QUILLS: Feather[] = Array.from({ length: 17 }, (_, k) => {
  const s = k < 8, t = s ? k / 7 : (k - 8) / 8
  const fr: V3 = s ? [mix(0.05, 0, t), mix(1.24, 0.82, t), mix(0.49, 0.6, t)] : [mix(-0.12, -0.2, t), mix(0.8, 0.68, t), mix(0.57, 0.56, t)], ft: V3 = s ? [mix(-0.78, -0.98, t), mix(0.98, 0.66, t), mix(0.33, 0.32, t)] : [mix(-1.02, -1.5, t), mix(0.7, 0.6, t), mix(0.29, 0.15, t)]
  const g = s ? mix(-0.04, 0.12, t) : mix(0.2, 1.36, Math.pow(t, 0.92)), L = s ? mix(0.86, 0.98, t) : 1.04 + 0.42 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.62), or: V3 = s ? [mix(0.1, 0.36, t), 1.17 - k * 0.003, mix(0.36, 1.08, t)] : [mix(0.38, 0.5, t), 1.15 - k * 0.004, mix(1.16, 1.56, t)]
  return { fr, ft, or, ot: [or[0] - Math.cos(g) * L, or[1] - (s ? 0.07 : 0.1), or[2] + Math.sin(g) * L], fw: s ? 0.13 : 0.09, ow: s ? 0.125 : mix(0.125, 0.095, t), span: s ? mix(0.05, 0.42, t) : mix(0.55, 1, t), pic: s ? 's' : t < 0.3 ? 'p0' : t < 0.7 ? 'p1' : 'p2', bake: s ? 0.14 : 0.083 }
})
const FOLD = [[0.5, 0.98, 0.53, 0.36, 1.42, 0.4], [0.32, 0.7, 0.66, 0.12, 1.44, 0.43], [0.02, 0.55, 0.68, -0.2, 1.33, 0.44], [-0.26, 0.53, 0.63, -0.42, 1.16, 0.42], [-0.46, 0.61, 0.55, -0.52, 0.95, 0.4]]
const OPEN = [[0.5, 1.22, 0.3, -0.24, 1.19, 0.3], [0.64, 1.27, 0.72, -0.2, 1.19, 0.74], [0.72, 1.29, 1.1, -0.08, 1.185, 1.14], [0.68, 1.28, 1.4, 0.14, 1.185, 1.5], [0.54, 1.25, 1.66, 0.34, 1.19, 1.74]]
const on = (T: number[][], u: number, v: number): V3 => { const e = through(T, u); return [mix(e[0], e[3], v), mix(e[1], e[4], v), mix(e[2], e[5], v)] }
const COVERTS: Feather[] = [[0.86, 10, 0.44], [0.6, 11, 0.36], [0.36, 12, 0.3], [0.14, 13, 0.24]].flatMap(([v, n, L], r) => Array.from({ length: n }, (_, j) => {
  const u = (j + (r % 2 ? 0.5 : 0.1)) / n, a = on(FOLD, u, v), b = on(OPEN, u, v), out = 0.75 * S(0.55, 1, u), d = unit([-1, -0.05, out]), e = unit([-1, -0.16 + 0.25 * v, -0.12]), hump = 1 - (2 * v - 1) ** 2
  a[2] += 0.12 * hump * (1 - u * 0.7) + 0.02; b[1] += 0.05 * hump + 0.015 * r
  return { fr: a, ft: [a[0] + e[0] * L, a[1] + e[1] * L, a[2] + e[2] * L] as V3, or: b, ot: [b[0] + d[0] * L, b[1] + d[1] * L, b[2] + d[2] * L] as V3, fw: L * 0.38, ow: L * 0.38, span: u, pic: r === 0 && u < 0.62 ? 'cb' : 'c', bake: 0.33 }
}))
const SHOULDER: V3 = [0.3, 1.2, 0.34], WRIST: V3 = [0.22, -0.02, 0.78]
/** Shoulder and wrist: the hand (k) turns about the wrist, then the whole arm about the shoulder. `vec` is a direction, not a place. */
function bend(p: V3, s: Pose, k: number, vec = false): V3 {
  let q: V3 = vec ? p : [p[0] - SHOULDER[0], p[1] - SHOULDER[1], p[2] - SHOULDER[2]]
  const o: V3 = vec ? [0, 0, 0] : WRIST, m = s.open
  if (k > 0) { q = ry(rx([q[0] - o[0], q[1] - o[1], q[2] - o[2]], -s.tip * k), -s.hand * k); q = [q[0] + o[0], q[1] + o[1], q[2] + o[2]] }
  q = rx(ry(rz(q, s.twist * m), s.sweep * m), -s.flap * m)
  return vec ? q : [q[0] + SHOULDER[0], q[1] + SHOULDER[1], q[2] + SHOULDER[2]]
}

/** Turned past the front he is his own mirror image: the same eleven views, drawn the other way round. */
function fold(y: number): V2 {
  y = Math.atan2(Math.sin(y), Math.cos(y)); if (y > Math.PI / 2) y -= 2 * Math.PI
  return y >= FRONT ? [Math.min(-0.2, y), 1] : [Math.min(-0.2, -Math.PI - y), -1]
}
/** The two painted views on either side of a turn, and how much of the second to show. */
function between(y: number): [number, number] { let i = 0; while (i < YAW.length - 2 && YAW[i + 1] > y) i++; const t = S(0.25, 0.75, (y - YAW[i]) / (YAW[i + 1] - YAW[i])); return t < 0.02 ? [i, 0] : t > 0.98 ? [i + 1, 0] : [i, t] }

/** The nearest angle at which one painted view is shown alone. He comes to rest there, so he is always sharp when he stands still. */
export function crisp(y: number) {
  const [f, m] = fold(y); let i = 0; while (i < YAW.length - 2 && YAW[i + 1] > f) i++
  const t = (f - YAW[i]) / (YAW[i + 1] - YAW[i]); if (t <= 0.24 || t >= 0.76) return y
  return y + ((t < 0.5 ? 0.24 : 0.76) - t) * (YAW[i + 1] - YAW[i]) * m
}

export class Bird {
  canvas: HTMLCanvasElement
  /** Small pictures for thumbnails: one view of each colour, 20 KB for all five. */
  mini = false
  private g: CanvasRenderingContext2D
  private aside: HTMLCanvasElement | null = null
  private beside: HTMLCanvasElement | null = null
  private f = 0
  /** a little over one pixel of the screen, in his units: how far strips lap over each other */
  private lap = 0.03
  private bow = 1; private bowed = 1; private t0 = -1e9; private drawn = -1e9; private wait = 0
  constructor(canvas: HTMLCanvasElement) { this.canvas = canvas; this.g = canvas.getContext('2d')!; waiting.add(canvas) }
  end() { waiting.delete(this.canvas); clearTimeout(this.wait) }
  size(px: number) { if (this.canvas.width !== px) { this.canvas.width = px; this.canvas.height = px } }

  /** One picture, in the place it was painted, bent by `turn` more radians round the axis it stands on. `ax` is that axis in the picture. */
  private pic(name: string, img: Img, id: string, depth?: Depth, turn = 0) {
    const small = this.mini && name === 'p', q = small ? META.mini?.[`${id}_${this.f}`] : META[name]?.[id], P = small ? META.mpx : PX, g = this.g
    if (!q) return
    const [sx, sy, sw, sh, ox, oy] = q
    if (!depth || Math.abs(turn) < 0.004) { g.drawImage(img, sx, sy, sw, sh, ox / P, oy / P, sw / P, sh / P); return }
    let a = 0, x0 = ox / P + turn * depth(ox / P)
    for (let k = 1; k <= STRIPS; k++) {
      const b = Math.round((sw * k) / STRIPS), at = (ox + b) / P, x1 = at + turn * depth(at), more = k < STRIPS && g.globalAlpha > 0.99 ? this.lap : 0, cut = more * P * (b - a) / Math.max(1e-6, (x1 - x0) * P) // lapped, so no seam shows
      g.drawImage(img, sx + a, sy, b - a + cut, sh, x0, oy / P, x1 - x0 + more, sh / P); a = b; x0 = x1
    }
  }
  /** The same picture from the two nearest views, each bent to the exact turn, one over the other. */
  private view(name: string, img: Img, id: (i: number) => string, i: number, t: number, yaw: number, D: Depth[] | null, alpha = 1) {
    const g = this.g
    g.globalAlpha = alpha; this.pic(name, img, id(i), D?.[i], yaw - YAW[i])
    if (t) { g.globalAlpha = alpha * t; this.pic(name, img, id(i + 1), D?.[i + 1], yaw - YAW[i + 1]) }
    g.globalAlpha = 1
  }
  /** A feather between two points of the screen: its length lies along a, its width along b. */
  private blade(img: Img, id: string, root: V3, a: V2, b: V2, bake: number) {
    const q = META.p[id], g = this.g, k = 1 / META.qpx; if (!q) return
    g.save(); g.transform(a[0], -a[1], b[0] / bake, -b[1] / bake, root[0], -root[1]); g.drawImage(img, q[0], q[1], q[2], q[3], q[4] * k, q[5] * k, q[2] * k, q[3] * k); g.restore()
  }
  private wing(img: Img, s: Pose, yaw: number, z: number) {
    const m = s.open, big = 1 + 0.14 * m, face = S(0.7, 0.98, Math.abs(Math.sin(yaw))), rise = (0.4 * face + 0.24 * (1 - face) * S(0.3, -0.1, s.flap)) * m // how far above him we stand
    const o = ry([0.3, 0, 0], yaw), flat = unit(m3(FLANK, UP, m))
    const place = (p: V3): V3 => { const q = rx(ry([p[0] - 0.3, p[1] - 1.2, p[2] * z], yaw), rise); return [q[0] * big + o[0], q[1] * big + 1.2, q[2]] }, aim = (p: V3) => rx(ry([p[0], p[1], p[2] * z], yaw), rise)
    const put = (f: Feather) => {
      const k = S(0.36, 0.62, f.span) * m, r0 = m3(f.fr, f.or, m), t0 = m3(f.ft, f.ot, m), w0 = unit(cross(unit([t0[0] - r0[0], t0[1] - r0[1], t0[2] - r0[2]]), flat)), W = mix(f.fw, f.ow, m)
      const r = place(bend(r0, s, k)), t = place(bend(t0, s, k)), w = aim(bend(w0, s, k, true)), a: V2 = [t[0] - r[0], t[1] - r[1]], b: V2 = [w[0] * W, w[1] * W]
      const under = (a[0] * b[1] - a[1] * b[0]) * z > 0 && m > 0.4 // which side of it we see
      this.blade(img, 'q_' + (under ? (f.pic === 'cb' ? 'c' : f.pic) + 'u' : f.pic), r, a, b, f.bake)
    }
    for (let i = QUILLS.length - 1; i >= 0; i--) put(QUILLS[i])
    COVERTS.forEach(put)
  }
  private tail(img: Img, fan: number, yaw: number) {
    for (const k of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const t = (k - 4) / 4, g = mix(t * 0.09, t * 0.8, fan), L = mix(0.98 - Math.abs(t) * 0.04, 1.06, fan), y = 0.72 - Math.abs(t) * 0.05, r0: V3 = [-0.6, y, t * 0.08], t0: V3 = [-0.66 - Math.cos(g) * L, y - 0.3 * L, t * mix(0.06, 0.1, fan) + Math.sin(g) * L]
      const r = ry(r0, yaw), e = ry(t0, yaw), w = ry(unit(cross(unit([t0[0] - r0[0], t0[1] - r0[1], t0[2] - r0[2]]), UP)), yaw), a: V2 = [e[0] - r[0], e[1] - r[1]]
      let b: V2 = [w[0] * 0.105, w[1] * 0.105]
      const l = Math.hypot(a[0], a[1]) || 1, across = Math.abs(a[0] * b[1] - a[1] * b[0]) / l; if (across < 0.035) b = [b[0] - (a[1] / l) * 0.035, b[1] + (a[0] / l) * 0.035] // never thinner than its own edge
      this.blade(img, 'q_t', r, a, b, 0.1)
    }
  }

  /** Draw one moment. Returns false while something he needs is still loading. */
  draw(s: Pose, look: Look, mask: boolean): boolean {
    const W = this.canvas.width, g = this.g; this.f = look.feather % PALS
    const img = sheet(this.mini ? 'mini' : 'p' + this.f), legs = sheet('legs')
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); if (!img || !legs) return false
    const wear = WEAR[look.wear] ?? 'none', tinted = TINTED.includes(wear), cloth = wear === 'none' ? null : tinted ? dyed(wear, look.cloth) : sheet(wear), wname = tinted ? wear + 'w' : wear, mimg = mask ? sheet('mask') : null
    const [yb, mb] = fold(s.yaw), [ib, tb] = this.mini ? [2, 0] : between(yb), cy = Math.cos(yb) * mb, yaw = mb > 0 ? yb : -Math.PI - yb
    const u = (W / SPAN) * s.size; this.lap = 1.6 / u
    const q = s.squash, turn = (a: number, x: number, y: number) => { g.translate(x, -y); g.rotate(a); g.translate(-x, y) }
    const fine = s.open > 0.5 && u / PX > 0.5 ? 'low' : 'medium' // beating wings need no second look
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = this.mini ? 'high' : fine
    g.setTransform(u * (1 + (1 - q) * 0.5), 0, 0, u * q, W / 2, W * (1 - FEET))
    turn(-s.pitch * cy - s.flip + s.roll * Math.sin(yb) * 0.9, 0, 0.95)

    // legs: they stay under him when he bows, and swing back in the air
    g.save(); g.scale(mb, 1)
    if (s.tuck) { const x = 0.08 * Math.cos(yb); g.translate(x, -0.52); g.rotate(1.2 * s.tuck * Math.cos(yb)); g.scale(1, 1 - Math.max(0, s.tuck) * (0.25 + 0.45 * (1 - Math.cos(yb)))); g.translate(-x, 0.52) }
    this.view('legs', legs, (i) => 'legs' + i, ib, tb, yb, null); g.restore()
    turn(-s.lean * cy, 0.1 * cy, 0.55)

    const o = s.open, front = Math.abs(cy) < 0.42, near = mb > 0 ? 1 : -1
    const chest = () => { g.scale(mb, 1); if (s.puff) { const x = 0.35 * Math.cos(yb); g.translate(x, -1); g.scale(1 + 0.05 * s.puff, 1 + 0.035 * s.puff); g.translate(-x, 1) } }
    const body = (kind: string, alpha = 1) => { g.save(); chest(); this.view('p', img, (i) => kind + i, ib, tb, yb, DEPTH.body, alpha); g.restore() }
    if (o > 0.02) {
      this.wing(img, s, yaw, -near); if (front) this.wing(img, s, yaw, near)
      this.tail(img, s.fan, yaw); body('fly'); if (!front) this.wing(img, s, yaw, near)
      if (o < 0.22) body('body', 1 - S(0.03, 0.22, o)) // the folded wing fades in over the feathers as they close
    } else { if (s.fan > 0.04) this.tail(img, s.fan * 0.9, yaw); body('body') }

    /* the head */
    const [yh, mh] = fold(s.yaw + s.hy), [ih, th] = this.mini ? [2, 0] : between(yh), hp = s.hp - 0.08, side = Math.cos(yh) * mh, facing = -Math.sin(yh)
    // three painted bows. When the nearest one changes, the old melts into the new in a blink.
    const now = performance.now(), fresh = now - this.drawn > 200; this.drawn = now
    if (this.mini) this.bow = 1
    else { let b = fresh ? 1 : this.bow; PIT.forEach((v, i) => { if (Math.abs(v - hp) < Math.abs(PIT[b] - hp) - (fresh ? 0 : 0.035)) b = i }); if (b !== this.bow) { this.bowed = this.bow; this.bow = b; this.t0 = fresh ? -1e9 : now - 8 } }
    const melt = Math.min(1, (now - this.t0) / 110)
    if (melt < 1) { clearTimeout(this.wait); this.wait = window.setTimeout(() => this.canvas.dispatchEvent(new Event('again')), 20) }
    const both = th ? [[ih, 1], [ih + 1, th]] : [[ih, 1]], yy = this.mini ? YAW[2] : yh
    const paint = (j: number, alpha: number) => {
      const on = (y: number, f: () => void) => { const g = this.g; g.save(); g.translate(-PIVOT * Math.cos(y), 1.5); f(); g.restore() }
      const views = (name: string, im: Img, id: string) => { for (const [i, a] of both) on(YAW[i], () => { this.g.globalAlpha = a * alpha; this.pic(name, im, `${id}${i}${j}`, (id === 'mask' ? DEPTH.mask : DEPTH.head)[i], yh - YAW[i]) }) }
      views('p', img, 'head')
      on(yy, () => { this.g.globalAlpha = alpha; this.eyes(s, yy, PIT[j], mh) })
      if (s.blink > 0.03) { this.g.save(); this.g.translate(-PIVOT * Math.cos(yy), 1.5); this.shut(s.blink, yy, PIT[j]); this.g.translate(PIVOT * Math.cos(yy), -1.5); views('p', img, 'lid'); this.g.restore() }
      if (cloth && (wear === 'topi' || wear === 'goggles')) views(wname, cloth, wear)
      if (mimg) views('mask', mimg, 'mask')
    }
    const head = (j: number, alpha: number) => {
      const rest = clamp(hp - PIT[j], -0.35, 0.35), nod = rest * facing, roll = -s.hr * (0.25 + 0.75 * facing) * mh * 0.8, bow = -rest * side, by = s.hx * side
      if (this.mini) { g.save(); g.translate(0.52 * cy, -1.5); g.scale(mh, 1); paint(j, alpha); g.restore(); return }
      // The head is painted aside and laid down in bands. A nod towards you moves what is nearest the most, and his neck bends instead of turning
      // like a board: its lowest feathers stay on his chest.
      const [l, t, w, h] = HEADBOX, c = this.aside ??= document.createElement('canvas'), pw = Math.ceil(w * u), ph = Math.ceil(h * u)
      if (c.width < pw || c.height < ph) { c.width = pw + 8; c.height = ph + 8 }
      const a = c.getContext('2d')!; a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, c.width, c.height); a.setTransform(u, 0, 0, u, -l * u, -t * u); a.imageSmoothingEnabled = true; a.imageSmoothingQuality = 'medium'
      this.g = a; try { paint(j, 1) } finally { this.g = g }
      g.imageSmoothingQuality = 'low' // it is laid down at its own size, and finer sampling would cost more than all the rest of him
      const lift = (y: number) => y - nod * 0.52 * Math.sqrt(Math.max(0, 1 - ((y + 0.56) / 0.62) ** 2))
      // Where his eyes truly are at this moment, and where this picture has them. The picture is moved to agree, so changing pictures moves nothing.
      let dx = 0, dy = 0, sum = 0
      for (const z of [1, -1]) {
        const q = this.socket(yy, PIT[j], z), k = Math.max(0, q.n[2]) ** 2; if (!k) continue
        const T = this.socket(yy, PIT[j] + rest, z).c, X = q.c[0] - PIVOT * Math.cos(yy), Y = lift(1.5 - q.c[1]), A = bow * mh, C = Math.cos(A), N = Math.sin(A)
        dx += k * (T[0] - PIVOT * Math.cos(yy) - (X * C - Y * N)); dy += k * (1.5 - T[1] - (X * N + Y * C)); sum += k
      }
      if (sum) { dx = (dx / sum) * mh; dy /= sum }
      const band = (y0: number, y1: number, k: number, lap: number, from = c) => {
        if (alpha < 0.99) lap = 0 // laps would show through
        g.save(); g.globalAlpha = alpha; g.translate(0.52 * cy + by * k, -1.5); g.rotate(roll * k); g.translate(dx * k, dy * k); g.rotate(bow * k); g.scale(mh, 1)
        g.drawImage(from, 0, (y0 - t) * u, pw, (y1 - y0 + lap) * u, l, y0, pw / u, y1 - y0 + lap); g.restore()
      }
      if (Math.abs(nod) < 0.01) band(t, 0, 1, this.lap)
      else { // the nod is laid out straight first, and turned once: many turned pieces cost far more than many straight ones
        const e = this.beside ??= document.createElement('canvas'); if (e.width !== c.width || e.height !== c.height) { e.width = c.width; e.height = c.height }
        const q = e.getContext('2d')!; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, e.width, e.height)
        for (let k = -1; k <= BANDS; k++) {
          const y0 = k < 0 ? t : (-1.18 * (BANDS - k)) / BANDS, y1 = k < 0 ? -1.18 : k === BANDS ? 0.06 : (-1.18 * (BANDS - k - 1)) / BANDS, d0 = lift(y0), d1 = lift(y1)
          q.drawImage(c, 0, (y0 - t) * u, pw, (y1 - y0) * u + 1, 0, (d0 - t) * u, pw, (d1 - d0) * u + 1)
        }
        band(t, 0, 1, this.lap, e)
      }
      const N = Math.min(NECKS, 3 + Math.ceil(30 * (Math.abs(roll) + Math.abs(bow)))) // the more it bends, the finer
      for (let k = 0; k < N; k++) band((0.72 * k) / N, (0.72 * (k + 1)) / N, 1 - S(-0.05, 1, (k + 0.5) / N), this.lap * 1.5)
      band(0.72, 1.2, 0, 0)
    }
    if (melt < 1) { head(this.bowed, 1); head(this.bow, melt) } else head(this.bow, 1)
    g.imageSmoothingQuality = fine
    // what he wears round his neck lies over the feathers of the throat
    if (cloth && NECK.includes(wear)) { g.save(); turn(-clamp(hp, -0.7, 0.2) * 0.5 * side, 0.45 * cy, 1.2); chest(); this.view(wname, cloth, (i) => `${wear}${i}0`, ib, tb, yb, DEPTH.body); g.restore() }
    if (s.soot > 0.02) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; const G = g.createLinearGradient(0, W * 0.28, 0, W * 0.66); G.addColorStop(0, `rgba(58,48,38,${0.44 * s.soot})`); G.addColorStop(1, 'rgba(58,48,38,0)'); g.fillStyle = G; g.fillRect(0, 0, W, W); g.restore() }
    return (wear === 'none' || !!cloth) && (!mask || !!mimg)
  }

  /** From a point on his resting head to the screen, for any turn. `dir` is a direction, `side` the eye it belongs to. */
  private socket(yaw: number, pit: number, side: number) {
    let i = 0; while (i < YAW.length - 2 && YAW[i + 1] > yaw) i++
    const phi = mix(PHI[i], PHI[i + 1], clamp((yaw - YAW[i]) / (YAW[i + 1] - YAW[i]), 0, 1)), out = 0.162 * Math.pow(phi, 1.5), C = Math.cos(phi), N = Math.sin(phi)
    const place = (p: V3, dir = false): V3 => {
      let q: V3 = dir ? [p[0] * C + p[2] * side * N, p[1], side * (p[2] * side * C - p[0] * N)] : [0.62 + (p[0] - 0.62) * C + (p[2] * side + out) * N, p[1], side * ((p[2] * side + out) * C - (p[0] - 0.62) * N)]
      if (!dir) q = [q[0] + (q[0] - 0.64) * 0.3 - PIVOT, q[1] + (q[1] - 2) * 0.3 - 1.5, q[2] * 1.3]
      q = rz(q, pit); return ry(dir ? q : [q[0] + PIVOT, q[1] + 1.5, q[2]], yaw)
    }
    return { phi, place, c: place([0.78, 2.17, side * 0.335]), n: place([0, 0, side], true) }
  }
  /** Lids come up from below: everything above the line is cut away. */
  private shut(b: number, yaw: number, pit: number) {
    if (b >= 0.97) return
    const g = this.g, r = 0.185 * 1.3 * 1.16; g.beginPath()
    for (const z of [1, -1]) { const { c, n } = this.socket(yaw, pit, z); if (n[2] < 0.1) continue; const y = -c[1] + r - 2 * r * b, w = r * 1.4; g.moveTo(c[0] - w, -c[1] + r * 1.3); g.lineTo(c[0] - w, y + r * 0.35); g.quadraticCurveTo(c[0], y - r * 0.35, c[0] + w, y + r * 0.35); g.lineTo(c[0] + w, -c[1] + r * 1.3); g.closePath() }
    g.clip()
  }
  /** The pupils are painted live, so that they can look at you. gx is forwards, gy up, gl to the side when he faces you. */
  private eyes(s: Pose, yaw: number, pit: number, mh: number) {
    if (s.blink >= 0.97) return
    const g = this.g, R = 0.185 * 1.3, H = 0.105 * 1.3
    for (const z of [1, -1]) {
      const { phi, place, c, n } = this.socket(yaw, pit, z); if (n[2] < 0.1) continue
      const ax = place([1, 0, 0], true), ay = place([0, 1, 0], true)
      // the pupil slides over the dome of the eye
      const x = clamp(clamp(s.gx, -1, 1) * 0.31 * (1 - phi * 1.3) + phi * 0.75 - z * mh * clamp(s.gl, -1, 1) * Math.sin(phi) * 0.6, -0.55, 0.55), y = clamp(s.gy, -1, 1) * 0.28 + phi * 0.03, h = Math.sqrt(1 - x * x - y * y)
      const at = (a: number, b: number, w: number): V2 => [c[0] + (ax[0] * a + ay[0] * b) * R + n[0] * H * w, -(c[1] + (ax[1] * a + ay[1] * b) * R + n[1] * H * w)]
      const X = unit([ax[0] - n[0] * x * 0.5, ax[1] - n[1] * x * 0.5, ax[2] - n[2] * x * 0.5]), Y = unit([ay[0] - n[0] * y * 0.5, ay[1] - n[1] * y * 0.5, ay[2] - n[2] * y * 0.5])
      const disc = (o: V2, r: number, fill: string | CanvasGradient) => { g.save(); g.transform(X[0], -X[1], Y[0], -Y[1], o[0], o[1]); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = fill; g.fill(); g.restore() }
      g.save(); g.beginPath() // the outline of the dome
      for (const w of [0.25, 0.45, 0.65, 0.82, 0.93]) for (let i = 0, k = 0.95 * Math.sqrt(1 - w * w); i <= 28; i++) { const t = (i / 28) * 2 * Math.PI, o = at(Math.cos(t) * k, Math.sin(t) * k, w); if (i) g.lineTo(o[0], o[1]); else g.moveTo(o[0], o[1]) }
      g.clip()
      const p = at(x, y, h), r = R * 0.62; disc(p, r * 1.1, 'rgba(70,20,8,.4)'); disc(p, r, '#0c0d11')
      const G = g.createRadialGradient(0, -r * 0.6, 0, 0, -r * 0.45, r); G.addColorStop(0, 'rgba(120,150,190,.45)'); G.addColorStop(1, 'rgba(120,150,190,0)'); disc(p, r * 0.96, G) // light coming through from below
      const top = at(0, 0.95, 0.3), mid = at(0, 0.1, 1), T = g.createLinearGradient(0, top[1], 0, mid[1]); T.addColorStop(0, 'rgba(26,16,14,.6)'); T.addColorStop(1, 'rgba(26,16,14,0)'); g.fillStyle = T; g.fillRect(c[0] - R * 1.6, top[1] - R, R * 3.2, R * 2) // the shade of his brow
      const w = Math.max(0.42, Math.sqrt(Math.abs(n[2]))), m = at(0, 0, 1), l: V2 = [mix(p[0], m[0], 0.35), mix(p[1], m[1], 0.35)] // the window he is lit by is up and to the left
      g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.ellipse(l[0] - mh * R * 0.24 * w, l[1] - R * 0.33, R * 0.19 * w, R * 0.22, 0, 0, 7); g.fill()
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(l[0] + mh * R * 0.24 * w, l[1] + R * 0.3, R * 0.085 * w, R * 0.085, 0, 0, 7); g.fill(); g.restore()
    }
  }
}

/** A small picture of him, for thumbnails. Null until its pieces have loaded; listen for ART_EVENT and ask again. */
let small: Bird | null = null
export function portrait(look: Look, px = 150, pose: Partial<Pose> = {}): string | null {
  small ??= new Bird(document.createElement('canvas')); small.mini = true
  const r = Math.round(px * 1.72); small.size(r)
  if (!small.draw({ ...REST, yaw: -0.65, ...pose, size: 1.2 }, look, false)) return null
  const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d')!.drawImage(small.canvas, r * 0.22, r * 0.2, r * 0.56, r * 0.56, 0, 0, px, px); return c.toDataURL()
}
