/**
 * THE LAMP: over a paper card the pointer is a light. The card leans towards it, its shadow falls the other way, and the corner nearest to it lifts.
 * One listener and one curled corner for the whole site. The numbers go on the card as --lx, --ly (-1 to 1) and --la; theatre.css does the rest.
 */
const CARD = '.sheet .panel, .sheet .pfact, .sheet .callcard, .sheet .cty'
const CURL = '<svg viewBox="0 0 58 58"><path d="M-4 -4H58L-4 58Z" fill="var(--under)"/><path d="M58 0C44 12 34 18 30 28C22 34 12 44 0 58C6 40 10 36 14 14C34 10 42 6 58 0Z" fill="#120906" opacity=".2" transform="translate(4 6)"/><path d="M58 0C42 10 32 16 29 27C20 32 10 42 0 58C2 38 8 30 12 12C30 8 40 4 58 0Z" fill="#f3deb6"/><path d="M58 0C42 10 32 16 29 27C20 32 10 42 0 58C8 42 16 32 26 24C32 16 42 8 58 0Z" fill="#fffaf0"/></svg>'
export function lamp() {
  const root = document.documentElement, curl = document.createElement('div')
  curl.className = 'peel'; curl.setAttribute('aria-hidden', 'true'); curl.innerHTML = CURL
  let on: HTMLElement | null = null, corner = '', X = 0, Y = 0, raf = 0, link = false
  const off = () => { if (on) { on.removeAttribute('data-lamp'); ['--lx', '--ly', '--la'].forEach((k) => on!.style.removeProperty(k)); on = null } curl.dataset.on = 'false'; corner = '' }
  const put = () => {
    raf = 0
    if (!on?.isConnected) { off(); return }
    const r = on.getBoundingClientRect(), x = Math.max(-1, Math.min(1, ((X - r.left) / r.width) * 2 - 1)), y = Math.max(-1, Math.min(1, ((Y - r.top) / r.height) * 2 - 1)), s = on.style
    s.setProperty('--lx', x.toFixed(3)); s.setProperty('--ly', y.toFixed(3)); s.setProperty('--la', Math.min(1, Math.hypot(x, y)).toFixed(3))
    if (on.matches('.cty')) return
    const e = x > 0 ? 'r' : 'l', t = y > 0 ? 'b' : 't', d = Math.hypot(X - (e === 'r' ? r.right : r.left), Y - (t === 'b' ? r.bottom : r.top)), q = t + e
    if (q !== corner) { // it lets go of one corner and takes the next
      corner = q; curl.style.transition = 'none'; curl.dataset.on = 'false'
      const o = on.offsetWidth ? on : null; if (!o) return
      curl.style.left = `${(e === 'r' ? r.right - 58 : r.left) + scrollX}px`; curl.style.top = `${(t === 'b' ? r.bottom - 58 : r.top) + scrollY}px`; curl.style.transformOrigin = `${e === 'r' ? 100 : 0}% ${t === 'b' ? 100 : 0}%`
      ;(curl.firstElementChild as SVGElement).style.transform = `scale(${e === 'r' ? -1 : 1},${t === 'b' ? -1 : 1})`
      curl.style.setProperty('--under', getComputedStyle(on).getPropertyValue('--lace').trim() || '#c98a4a'); void curl.offsetWidth; curl.style.transition = ''
    }
    curl.style.setProperty('--p', (link ? 0.32 : 0.5 + 0.34 * Math.max(0, 1 - d / 200)).toFixed(3)); curl.dataset.on = 'true'
  }
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || root.dataset.calm === '1' || root.dataset.reduced === '1') { if (on) off(); return }
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>(CARD) : null
    if (el !== on) { off(); on = el; if (el) { if (!curl.isConnected) document.body.append(curl); el.dataset.lamp = el.offsetWidth < 640 && !el.querySelector('canvas,input[type="range"]') && !el.matches('.overflow-hidden,.duel,.px-main') ? 'small' : 'big' } }
    X = e.clientX; Y = e.clientY; link = !!el && !!(e.target as Element).closest('a,button,input,select') // never over something being pressed
    if (on && !raf) raf = requestAnimationFrame(put)
  }
  addEventListener('pointermove', move, { passive: true }); root.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true })
  return () => { cancelAnimationFrame(raf); off(); curl.remove(); removeEventListener('pointermove', move); root.removeEventListener('pointerleave', off); removeEventListener('scroll', off) }
}
