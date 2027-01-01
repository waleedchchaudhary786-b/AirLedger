/** Press a paper button and the hole punch bites: a few bits of coloured paper drop from under your finger. Nothing is left behind when they have fallen. */
const HOT = '.btn, .pick, .who, .opt, .bandpick, .desk-bands button, .plan-m button, .cal-g button, .bd-dot, .aid-n button, .seg2 button, .book, .jh-a, .icon-btn'
const CUT = ['polygon(50% 0,100% 100%,0 100%)', 'circle(46%)', 'polygon(50% 0,100% 50%,50% 100%,0 50%)', 'polygon(0 0,100% 0,100% 100%,50% 62%,0 100%)']
export function chads() {
  const root = document.documentElement
  let box: HTMLElement | null = null
  const down = (e: MouseEvent) => {
    if (root.dataset.calm === '1' || root.dataset.reduced === '1' || root.dataset.lite === '1' || !(e.target instanceof Element)) return
    const el = e.target.closest<HTMLElement>(HOT); if (!el || el.matches(':disabled')) return
    if (!box?.isConnected) { box = document.createElement('div'); box.className = 'chads'; box.setAttribute('aria-hidden', 'true'); document.body.append(box) }
    if (box.childElementCount > 40) return
    const r = el.getBoundingClientRect(), X = e.clientX || r.left + r.width / 2, Y = e.clientY || r.top + r.height / 2, s = getComputedStyle(document.getElementById('main') ?? root), ink = ['--t3', '--t4', '--t5', '--t6'].map((k) => s.getPropertyValue(k).trim() || '#f0a63c').concat('#fffaf0')
    for (let i = 0; i < 10; i++) {
      const c = document.createElement('i'), a = (i / 10) * Math.PI * 2 + Math.random(), v = 26 + Math.random() * 46, z = 0.6 + Math.random() * 0.8, t = 850 + Math.random() * 650
      c.style.cssText = `left:${X - 4}px;top:${Y - 4}px;background:${ink[i % ink.length]};clip-path:${CUT[i % CUT.length]}`; box.append(c)
      const x = Math.cos(a) * v, y = Math.sin(a) * v * 0.7 - 34, sw = (Math.random() - 0.5) * 70
      c.animate([{ transform: `translate(0,0) scale(${z})` }, { transform: `translate(${x}px,${y}px) rotate(${sw * 3}deg) scale(${z})`, offset: 0.26, easing: 'ease-in' }, { transform: `translate(${x + sw * 0.6}px,${y + 120}px) rotate(${sw * 8}deg) rotateX(220deg) scale(${z})`, offset: 0.68, easing: 'linear' }, { transform: `translate(${x + sw * 0.2}px,${y + 230}px) rotate(${sw * 11}deg) rotateX(420deg) scale(${z})`, opacity: 0 }], { duration: t, easing: 'cubic-bezier(.2,.8,.4,1)' }).finished.finally(() => c.remove())
    }
  }
  addEventListener('click', down)
  return () => { removeEventListener('click', down); box?.remove() }
}
