/**
 * ONE CLOCK for everything drawn on a canvas or moved by hand.
 *  - It only runs while at least one scene is on screen. With nothing to draw there is no frame loop at all.
 *  - Scrolling comes first: while the page is moving, scenes drop to every second frame.
 *  - It times the browser. If frames keep coming late it halves the work for good and sets data-lite, which CSS also reads.
 */
type Scene = { el: Element; fn: (now: number, dt: number) => void; on: boolean; last: number; every: number; odd: number }
const scenes = new Set<Scene>()
let raf = 0, prev = 0, n = 0, late = 0, scrolled = 0, lite = false

const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((es) => {
  es.forEach((e) => scenes.forEach((s) => { if (s.el === e.target) { s.on = e.isIntersecting; if (s.on) s.last = 0 } }))
  wake()
}, { rootMargin: '40px' })
export const isLite = () => lite
/** True while the page is being scrolled. Things that play by themselves wait for it to stop. */
export const moving = () => performance.now() - scrolled < 160
export function goLite() { if (!lite) { lite = true; document.documentElement.dataset.lite = '1' } }

function wake() { if (!raf && !document.hidden && [...scenes].some((s) => s.on)) { prev = 0; raf = requestAnimationFrame(tick) } }
function tick(now: number) {
  raf = 0; n++
  const gap = prev ? now - prev : 16; prev = now
  if (gap < 250) { late += ((gap > 26 ? 1 : 0) - late) * 0.02; if (late > 0.5 && n > 180) goLite() }
  const half = lite || now - scrolled < 140
  let any = false
  scenes.forEach((s) => {
    if (!s.on) return
    any = true
    if (half && (n + s.odd) % 2) return
    if (s.every && s.last && now - s.last < s.every - 4) return
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 0.016
    s.last = now; s.fn(now, dt)
  })
  if (any) raf = requestAnimationFrame(tick)
}
if (typeof window !== 'undefined') {
  addEventListener('scroll', () => { scrolled = performance.now() }, { passive: true })
  document.addEventListener('visibilitychange', wake)
}
let turn = 0
/** Run fn while el is on screen. `fps` caps it. Returns stop. */
export function onFrame(el: Element, fn: Scene['fn'], fps = 0) {
  const s: Scene = { el, fn, on: false, last: 0, every: fps ? 1000 / fps : 0, odd: turn++ % 2 }
  scenes.add(s); io?.observe(el)
  return () => { scenes.delete(s); if (![...scenes].some((q) => q.el === el)) io?.unobserve(el) }
}

/** CSS animations far off screen still cost a frame each, so they are paused until they come near. */
const STAGES = '.string, .kite, .ks, .next-kite, .maskstage, .room, .hl, .duel-map, .live-wait, .cigs, .fogbank, .scroll-cue'
export function pauseOffscreen() {
  const seen = new WeakSet<Element>()
  const o = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('zz', !e.isIntersecting)), { rootMargin: '80px' })
  const scan = () => document.querySelectorAll(STAGES).forEach((e) => { if (!seen.has(e)) { seen.add(e); o.observe(e) } })
  let t = 0
  const mo = new MutationObserver(() => { clearTimeout(t); t = window.setTimeout(scan, 160) })
  mo.observe(document.body, { childList: true, subtree: true }); scan()
  return () => { mo.disconnect(); o.disconnect(); clearTimeout(t) }
}
