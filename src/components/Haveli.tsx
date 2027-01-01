import { useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useInView } from 'framer-motion'
import { useClarity } from '../clarity'
import { cutLayers, type WindowKind } from './cutPaper'
import { papers } from './world'

/** THE PAGE CARDS ON HOME: each is a small paper scene in four sheets with real distance between them, and the page's name under it. */
export type { WindowKind }
export function Jharokha({ to, kind, title, desc, i }: { to: string; kind: WindowKind; title: string; desc: string; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null), { reduced, calm } = useClarity()
  const run = useInView(ref), open = useInView(ref, { margin: '-8% 0px -20% 0px' }), art = useMemo(() => cutLayers(kind), [kind])
  const lean = (e: React.PointerEvent<HTMLAnchorElement>) => { if (e.pointerType !== 'mouse' || reduced || calm) return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); e.currentTarget.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)) }
  return (
    <Link ref={ref} to={to} className="jk" data-open={open} style={{ ...papers(kind), ['--i' as string]: i % 4 }} onPointerMove={lean} onPointerLeave={(e) => { e.currentTarget.style.setProperty('--px', '0'); e.currentTarget.style.setProperty('--py', '0') }}>
      <span className="jk-w" aria-hidden="true" dir="ltr">
        <span className="jk-in">{art.map((h, n) => <svg key={n} viewBox="126 -4 348 264" preserveAspectRatio="xMidYMax slice" className={`jk-a jk-a${n} ks cut`} data-run={run ? '1' : '0'} dangerouslySetInnerHTML={{ __html: h }} />)}</span>
      </span>
      <span className="jk-say"><strong className="display">{title}</strong><span>{desc}</span></span>
    </Link>
  )
}
