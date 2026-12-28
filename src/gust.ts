import { moving } from './ticker'

/** THE GUST: whatever you point at, touch or tab to is marked data-gust, along with what it sits in. index.css does the rest. One listener for the whole site. */
const HOT = '.panel, .pfact, .callcard, .words > div, .next-page, .jk, .onward-a, .btn, .pick, .chip, .contents-row button, .opt, .who, .bandpick, .icon-btn, .foot-smoke, .nav-link, .acc-btn, .haze, .league button, .race button, .shares li, .else li, .pillars li, .to-top, .foot a, .logo-link, .cig, .myth, .ma, .tm, .fly, .smoke-card, .ticket, .coalert, .me-dot, .me-wear button, .term-btn, .ch-tool, .ch-send, .seg button, .seg2 button, .desk-bands button, .plan-m button, .kh-m button'
export function gusts() {
  const root = document.documentElement
  let on: Element[] = [], t = 0
  const still = () => root.dataset.calm === '1' || root.dataset.reduced === '1'
  const set = (el: EventTarget | null) => {
    const next: Element[] = []
    if (el instanceof Element && !still()) for (let e = el.closest(HOT); e; e = e.parentElement?.closest(HOT) ?? null) next.push(e)
    on.forEach((e) => next.includes(e) || e.removeAttribute('data-gust')); next.forEach((e) => on.includes(e) || e.setAttribute('data-gust', '')); on = next
  }
  const over = (e: PointerEvent) => { if (e.pointerType === 'touch') return; clearTimeout(t); if (!moving()) set(e.target) }
  const leave = (e: PointerEvent) => { if (e.pointerType !== 'touch') set(null) }
  const down = (e: PointerEvent) => { if (e.pointerType !== 'touch') return; clearTimeout(t); set(e.target); t = window.setTimeout(() => set(null), 1100) }
  const drop = () => { clearTimeout(t); set(null) }
  const focus = (e: FocusEvent) => { if (e.target instanceof Element && e.target.matches(':focus-visible')) set(e.target) }
  addEventListener('pointerover', over, { passive: true }); root.addEventListener('pointerleave', leave, { passive: true }); addEventListener('pointerdown', down, { passive: true }); addEventListener('pointercancel', drop, { passive: true }); addEventListener('focusin', focus); addEventListener('focusout', drop)
  return () => { drop(); removeEventListener('pointerover', over); root.removeEventListener('pointerleave', leave); removeEventListener('pointerdown', down); removeEventListener('pointercancel', drop); removeEventListener('focusin', focus); removeEventListener('focusout', drop) }
}
