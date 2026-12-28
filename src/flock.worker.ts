import { crossing, drawSprites } from './flock'

/** The flock flies on its own thread, so building the next page cannot make it stutter. */
let c: OffscreenCanvas | null = null, x: CanvasRenderingContext2D | null = null, run = 0
const frame = (f: (t: number) => void) => ('requestAnimationFrame' in self ? self.requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16))
self.onmessage = (e: MessageEvent<{ canvas?: OffscreenCanvas; go?: { W: number; H: number; D: number; dir: number } }>) => {
  if (e.data.canvas) { c = e.data.canvas; x = c.getContext('2d') as unknown as CanvasRenderingContext2D; drawSprites(); return }
  const g = e.data.go
  if (!g || !c || !x) return
  const me = ++run, draw = crossing(g.W, g.H, g.dir)
  c.width = g.W * g.D; c.height = g.H * g.D
  let t0 = 0
  const loop = (now: number) => {
    if (me !== run || !c || !x) return
    t0 ||= now
    if (draw(x, g.D, (now - t0) / 1000)) frame(loop); else { c.width = c.height = 1; (self as unknown as Worker).postMessage({ done: me }) }
  }
  frame(loop)
}
