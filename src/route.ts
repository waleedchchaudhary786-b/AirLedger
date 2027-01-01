import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Bi } from './i18n'
import type { Item } from './components/Jhandi'

/** THE ORDER OF THE SITE. The menu, the footer, and the next and previous links all follow this one list. */
export type Stop = Item
export const GROUPS: { t: Bi; items: Stop[] }[] = [
  { t: { en: 'Your air', ur: 'آپ کی ہوا' }, items: [{ to: '/today', k: 'nav.today', say: 'portal.today.desc' }, { to: '/punjab', k: 'nav.punjab', say: 'portal.punjab.desc' }, { to: '/my-air', k: 'nav.myair', say: 'portal.myair.desc' }] },
  { t: { en: 'Understand it', ur: 'اسے سمجھیں' }, items: [{ to: '/ledger', k: 'nav.ledger', say: 'portal.ledger.desc' }, { to: '/causes', k: 'nav.causes', say: 'portal.causes.desc' }, { to: '/body', k: 'nav.body', say: 'portal.body.desc' }] },
  { t: { en: 'Do something', ur: 'کچھ کریں' }, items: [{ to: '/protect', k: 'nav.protect', say: 'portal.protect.desc' }, { to: '/fixes', k: 'nav.fix', say: 'portal.fix.desc' }, { to: '/ulez', k: 'nav.ulez', say: 'portal.ulez.desc' }] },
  { t: { en: 'Learn and play', ur: 'سیکھیں اور کھیلیں' }, items: [{ to: '/classroom', k: 'nav.classroom', say: 'portal.classroom.desc' }, { to: '/fly', k: 'nav.fly', say: 'portal.fly.title' }, { to: '/about', k: 'nav.about', say: 'portal.about.desc' }] },
]
export const STOPS = GROUPS.flatMap((g) => g.items)
/** The reading order leaves out the kite game, which is a side door. */
export const TRAIL: Stop[] = [{ to: '/', k: 'nav.home', say: 'nav.home', end: true }, ...STOPS.filter((s) => s.to !== '/fly')]
export const stopOf = (path: string) => STOPS.find((s) => s.to === path)
export const before = (path: string) => TRAIL[TRAIL.findIndex((s) => s.to === path) - 1]

/* ------------------------------ sections of the page that is open ------------------------------ */
export type Part = { id: string; t: Bi }
let parts: Part[] = []
const subs = new Set<() => void>()
const tell = () => subs.forEach((f) => f())
/** The row of links under a page title hands its list over, so the bar and the side rail can show it too. */
export function useParts(items: Part[]) { useEffect(() => { parts = items; tell(); return () => { if (parts === items) { parts = []; tell() } } }, [items.map((i) => i.id).join()]) } // eslint-disable-line react-hooks/exhaustive-deps
const list = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => parts)

/** Which section is under the reader's eyes. -1 while still on the title. */
export function useWhere() {
  const p = list(), [at, setAt] = useState(-1)
  useEffect(() => {
    let id = 0
    const look = () => { id = 0; let k = -1; p.forEach((q, i) => { const e = document.getElementById(q.id); if (e && e.getBoundingClientRect().top < innerHeight * 0.42) k = i }); setAt(k) }
    const on = () => { if (!id) id = window.setTimeout(look, 130) }
    look(); addEventListener('scroll', on, { passive: true })
    return () => { clearTimeout(id); removeEventListener('scroll', on) }
  }, [p])
  return { parts: p, at }
}

/** Scroll to a section. Parts of a long page get their real height only when they come near, so the landing is corrected once it has arrived. */
export function jumpTo(id: string) {
  const top = () => { const e = document.getElementById(id); return e ? Math.max(0, e.getBoundingClientRect().top + scrollY - 76) : null }
  const y = top(); if (y == null) return
  const calm = document.documentElement.dataset.reduced === '1' || document.documentElement.dataset.calm === '1'
  scrollTo({ top: y, behavior: calm ? 'instant' : 'smooth' })
  let n = 0
  const fix = () => { const z = top(); if (z != null && Math.abs(z - scrollY) > 6 && n++ < 3) { scrollTo({ top: z, behavior: 'instant' }); setTimeout(fix, 120) } }
  const end = () => { clearTimeout(t); removeEventListener('scrollend', end); stop(); fix() }
  const stop = () => { removeEventListener('wheel', quit); removeEventListener('touchstart', quit) }
  const quit = () => { clearTimeout(t); removeEventListener('scrollend', end); stop() } // the reader has taken over
  const t = setTimeout(end, 1600)
  addEventListener('scrollend', end); addEventListener('wheel', quit, { passive: true }); addEventListener('touchstart', quit, { passive: true })
}

/** The phone's bottom bar, in pixels. Ghutroo and the back-to-top button stand on it. */
export const DOCK = 62
export const dock = () => (matchMedia('(width < 1180px)').matches ? DOCK : 0)
