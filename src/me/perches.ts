/** WHERE HE CAN STAND: beside a heading, on top of a card, or on the bottom edge of the window. Nothing here writes to the page. */
export type Place = { key: string; page: boolean; face?: number; front?: boolean; el?: Element; at: () => { x: number; y: number } | null }
export const view = { W: 0, H: 0, top: 0 }
if (typeof window !== 'undefined') {
  const size = () => { view.W = document.documentElement.clientWidth; view.H = window.innerHeight; view.top = window.scrollY }
  size(); addEventListener('resize', size, { passive: true }); addEventListener('scroll', () => { view.top = window.scrollY }, { passive: true, capture: true })
}
const SOLID = 'a,button,input,select,textarea,p,h1,h2,h3,h4,li,label,td,th,canvas,svg,img,figure,[role],summary'
/** Four points where his body would be: is anything the reader needs under them? */
function clear(x: number, y: number, u: number, own?: Element) {
  return [[0, -0.6], [-0.7, -1.2], [0.7, -1.2], [0, -2.1]].every(([a, b]) => {
    const hit = document.elementsFromPoint(x + a * u, y + b * u).find((e) => !e.closest('.me') && !e.matches('.kh-kites'))?.closest(SOLID)
    return !hit || hit === own || own?.contains(hit) || hit.id === 'main'
  })
}
function lines(el: Element) {
  const r = document.createRange(), w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), all: DOMRect[] = []
  while (w.nextNode()) { r.selectNodeContents(w.currentNode); all.push(...r.getClientRects()) }
  const out: { l: number; r: number; t: number; b: number }[] = []
  for (const q of all) {
    if (q.width < 3) continue
    const row = out.find((o) => Math.abs((o.t + o.b) / 2 - (q.top + q.bottom) / 2) < q.height * 0.45)
    if (row) { row.l = Math.min(row.l, q.left); row.r = Math.max(row.r, q.right); row.t = Math.min(row.t, q.top); row.b = Math.max(row.b, q.bottom) } else out.push({ l: q.left, r: q.right, t: q.top, b: q.bottom })
  }
  return out.sort((a, b) => a.t - b.t)
}
/** Beside the last line of a heading, or on top of its first. */
function byHeading(el: Element, u: number, rtl: boolean) {
  const L = lines(el), W = view.W; if (!L.length) return null
  const fs = parseFloat(getComputedStyle(el).fontSize), ur = document.documentElement.lang === 'ur', z = L[L.length - 1], gap = u * 1.92, near = L.filter((o) => o.b > z.b - u * 2.7), first = L[0]
  const x = rtl ? Math.min(...near.map((o) => o.l)) - gap : Math.max(...near.map((o) => o.r)) + gap
  return [
    { x, y: z.b - (z.b - z.t - fs) / 2 - fs * (ur ? 0.02 : 0.16) },
    { x: rtl ? Math.max(u * 1.4, first.l + u * 1.5) : Math.min(W - u * 1.4, first.r - u * 1.2), y: first.t + (first.b - first.t - fs) / 2 + fs * (ur ? 0.02 : 0.2) },
  ].find((p) => p.x > u * 1.3 && p.x < W - u * 1.3 && clear(p.x, p.y - 2, u, el)) ?? null
}
function onCard(el: Element, u: number, rtl: boolean) {
  const r = el.getBoundingClientRect(), p = { x: rtl ? r.left + Math.min(r.width * 0.2, u * 2.4) : r.right - Math.min(r.width * 0.2, u * 2.4), y: r.top + 3 }
  return p.x > u && p.x < view.W - u && clear(p.x, p.y - 8, u) ? p : null
}
const HEADS = 'h1,h2', CARDS = '.panel,.next-page,.smoke-card,.coalert,.ticket'
type Spot = { at: { x: number; y: number } | null; age: number; id: number }
let age = 0, ids = 0
const spots = new WeakMap<Element, Spot>(), seen = new Set<Element>(), known = new Set<Element>(), tops = new WeakMap<Element, number>()
const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target) }), { rootMargin: '10% 0px' })
/** Look at the page again: after a page change, a resize, or when its layout has moved. */
export function survey() {
  age++
  known.forEach((e) => { if (!e.isConnected) { io?.unobserve(e); known.delete(e); seen.delete(e) } })
  document.querySelectorAll(`#main :is(${HEADS},${CARDS})`).forEach((e) => { if (!known.has(e)) { known.add(e); io?.observe(e) } })
  known.forEach((e) => tops.set(e, e.getBoundingClientRect().top + view.top))
}
export const forget = (el?: Element | null) => { const s = el && spots.get(el); if (s) s.age = -1 }
function spot(el: Element, u: number, rtl: boolean) {
  let s = spots.get(el)
  if (s?.age !== age) {
    const p = el.matches(HEADS) ? byHeading(el, u, rtl) : onCard(el, u, rtl), r = el.getBoundingClientRect()
    if (!p && (r.top < 0 || r.bottom > view.H)) return null
    s = { at: p && { x: p.x, y: p.y + view.top }, age, id: s?.id ?? ++ids }; spots.set(el, s)
  }
  return s
}
/** The best place on screen now. He keeps the one he has unless another is clearly better, and prefers headings to cards. */
export function perch(have: Place | null, u: number): Place | null {
  const { W, H, top } = view, lo = 96 + u * 2.7, hi = H - 14, aim = lo + (hi - lo) * 0.32, rtl = document.documentElement.dir === 'rtl'
  const ok = (p: { x: number; y: number }) => p.y > lo && p.y < hi && !(p.y > H - 84 && (rtl ? p.x < 84 + u : p.x > W - 84 - u))
  const at0 = have?.page && have.el?.isConnected ? have.at() : null, d0 = at0 && ok(at0) ? Math.abs(at0.y - aim) : Infinity
  let look = 2 // measuring a place costs a layout, so only two new ones a turn
  const best = (heads: boolean, stay: number) => {
    let got: Place | null = null, min = d0 - stay
    seen.forEach((e) => {
      if (e.matches(HEADS) !== heads || e === have?.el) return
      const y = (tops.get(e) ?? 0) - top; if (y < lo - 190 || y > hi || Math.abs(y - aim) - 190 > min || (spots.get(e)?.age !== age && look-- <= 0)) return
      const s = spot(e, u, rtl); if (!s?.at) return
      const p = { x: s.at.x, y: s.at.y - top }, d = Math.abs(p.y - aim); if (d >= min || !ok(p)) return
      min = d; got = { key: `${heads ? 'h' : 'p'}${s.id}`, page: true, face: rtl ? 1 : -1, el: e, at: () => { const q = spots.get(e)?.at; return q && e.isConnected ? { x: q.x, y: q.y - view.top } : null } }
    })
    return got as Place | null
  }
  if (at0 && have?.el) spot(have.el, u, rtl)
  return best(true, H * 0.12) ?? (d0 < Infinity ? have : best(false, 0))
}
/** A free stretch of the window's bottom edge, or a place where he can only look over it. */
export function ledge(x: number, u: number, a: number, b: number) {
  const y = view.H - 4
  for (let i = 0; i < 9; i++) { const q = x + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * u * 2.6; if (q >= a && q <= b && clear(q, y, u)) return { x: q, sink: 0 } }
  return { x, sink: u * 1.35 }
}
