/** Point at a main button and its shutters open on a night sky (theatre.css). A paper pigeon that was sitting inside gets out over the top. */
const HOT = '.btn:not(.btn-ghost, .btn-glaze, .btn-sun, :disabled)'
const BIRD = '<svg viewBox="0 0 48 38" width="50" height="40"><path class="flit-w" d="M27 19C27 9 21 2 12 0C14 7 12 12 18 21Z" fill="#6d8593"/><path d="M1 26 12 20C18 14 26 12 33 12C36 9 41 9 43 13L47 15.500 42.500 17C41 25 33 30 23 28.500L14 27 3 31Z" fill="#8ea5b0"/><path d="M33 12C36 9 41 9 43 13L42.500 17C39 20 34 18 33 12Z" fill="#4f7f78"/><path d="M43 13 47 15.500 42.500 17Z" fill="#f0a63c"/><circle cx="39.800" cy="13.200" r="1.200" fill="#fff6e4"/><path class="flit-w" d="M30 19C31 8 26 1 17 0C18 8 15 14 19 23Z" fill="#dbe4e6"/></svg>'
export function flit() {
  const root = document.documentElement, seen = new WeakMap<Element, number>()
  let box: HTMLElement | null = null, was: Element | null = null
  const over = (e: PointerEvent) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>(HOT) : null
    if (el === was) return
    was = el
    if (!el || e.pointerType !== 'mouse' || root.dataset.calm === '1' || root.dataset.reduced === '1' || root.dataset.lite === '1') return
    const now = performance.now(); if (now - (seen.get(el) ?? -1e4) < 2600) return
    seen.set(el, now)
    if (!box?.isConnected) { box = document.createElement('div'); box.className = 'flit'; box.setAttribute('aria-hidden', 'true'); document.body.append(box) }
    if (box.childElementCount > 1) return
    const r = el.getBoundingClientRect(), way = r.left + r.width / 2 > innerWidth * 0.62 ? -1 : 1, b = document.createElement('i')
    b.innerHTML = BIRD; b.style.left = `${r.left + r.width / 2 - 25}px`; b.style.top = `${r.top - 12}px`; box.append(b)
    const at = (x: number, y: number, t: number, z: number) => `translate(${x * way}px,${y}px) scale(${z * way},${z}) rotate(${t}deg)`
    b.animate([
      { transform: at(0, 14, -10, 0.3), opacity: 0 }, { transform: at(6, -4, -34, 0.8), opacity: 1, offset: 0.16 }, { transform: at(52, -58, -26, 1), offset: 0.48, easing: 'ease-in-out' },
      { transform: at(124, -76, 6, 0.96), opacity: 1, offset: 0.76 }, { transform: at(210, -128, -22, 0.8), opacity: 0 },
    ], { duration: 1750, delay: 170, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.5,1)' }).finished.finally(() => b.remove())
  }
  addEventListener('pointerover', over, { passive: true })
  return () => { removeEventListener('pointerover', over); box?.remove() }
}
