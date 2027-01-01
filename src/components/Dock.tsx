import { motion } from 'framer-motion'
import { NavLink, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useLang } from '../i18n'
import { jumpTo, useWhere, type Stop } from '../route'

/* Small things cut from paper, one for each place. */
const ART: Record<string, ReactNode> = {
  home: <><path d="M4 27V15C4 9 10 8 14 3c4 5 10 6 10 12v12Z" fill="#b8323a" /><path d="M10 27v-7c0-3 2-4 4-6 2 2 4 3 4 6v7Z" fill="#f6c565" /></>,
  today: <><circle cx="14" cy="15" r="11" fill="#2f8f83" /><circle cx="14" cy="15" r="7.5" fill="#fff6e4" /><path d="M14 10.5V15l3.4 2" fill="none" stroke="#1c1410" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></>,
  punjab: <><path d="M2 27V13h3v14zM23 27V13h3v14z" fill="#a8532f" /><path d="M2 13l1.500-4L5 13zM23 13l1.500-4L26 13z" fill="#d98b3a" /><path d="M7 27V17h14v10Z" fill="#d98b3a" /><path d="M8 17c-1-6 4-6 6-11 2 5 7 5 6 11Z" fill="#b8323a" /><path d="M12 27v-5a2 2 0 0 1 4 0v5Z" fill="#fff6e4" /></>,
  air: <><path d="M13 7v9c-3 1-3 9-7 9-5 0-3-14 2-17 3-1 5-1 5-1Z" fill="#c4506b" /><path d="M15 7v9c3 1 3 9 7 9 5 0 3-14-2-17-3-1-5-1-5-1Z" fill="#7c2f55" /><path d="M14 2v10" stroke="#1c1410" strokeWidth="2.200" strokeLinecap="round" /></>,
  menu: <><path d="M1 6q13 7 26 0" fill="none" stroke="#1c1410" strokeWidth="1.600" /><path d="M3 8l6 1.500v13l-3-3-3 3Z" fill="#b8323a" /><path d="M11 9.700h6.500v14l-3.200-3-3.300 3Z" fill="#e9a03c" /><path d="M19.500 9.500 25.500 8v14.500l-3-3-3 3Z" fill="#2f8f83" /></>,
  shut: <path d="M7 8l14 14M21 8 7 22" stroke="#b8323a" strokeWidth="3.600" strokeLinecap="round" />,
}
const Pic = ({ k }: { k: string }) => <svg viewBox="0 0 28 28" width="30" height="30" aria-hidden="true">{ART[k]}</svg>
const ITEMS: { to: string; k: Stop['k']; a: string }[] = [{ to: '/', k: 'nav.home', a: 'home' }, { to: '/today', k: 'nav.today', a: 'today' }, { to: '/punjab', k: 'nav.punjab', a: 'punjab' }, { to: '/my-air', k: 'nav.myair', a: 'air' }]

/** THE LEDGE: on a phone, the places people go most sit along the bottom, under the thumb. */
export function Dock({ open, setOpen }: { open: boolean; setOpen: (b: boolean) => void }) {
  const { t } = useLang(), { pathname } = useLocation(), other = open || !ITEMS.some((i) => i.to === pathname)
  const arch = <motion.i layoutId="dk-arch" className="dk-arch" transition={{ type: 'spring', stiffness: 260, damping: 24 }} />
  return (
    <nav className="dk" aria-label={t('nav.quick')} data-open={open}>
      {ITEMS.map((i) => <NavLink key={i.to} to={i.to} end className="dk-a" data-on={!open && i.to === pathname} onClick={() => { setOpen(false); if (i.to === pathname) scrollTo({ top: 0, behavior: 'smooth' }) }}>{!open && i.to === pathname && arch}<Pic k={i.a} /><span>{t(i.k)}</span></NavLink>)}
      <button className="dk-a" data-on={other} aria-expanded={open} onClick={() => setOpen(!open)}>{other && arch}<Pic k={open ? 'shut' : 'menu'} /><span>{open ? t('nav.close') : t('nav.menu')}</span></button>
    </nav>
  )
}

/** On a wide screen: one small paper tab for each section, down the side of the page. */
export function Rail() {
  const { l } = useLang(), { parts, at } = useWhere()
  if (parts.length < 2) return null
  return <nav className="rail" data-on={at >= 0} aria-label={l({ en: 'On this page', ur: 'اس صفحے پر' })}><ol>{parts.map((p, i) => <li key={p.id}><button aria-current={i === at ? 'location' : undefined} onClick={() => jumpTo(p.id)}><i aria-hidden="true" /><span>{l(p.t)}</span></button></li>)}</ol></nav>
}
