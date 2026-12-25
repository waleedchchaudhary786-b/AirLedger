import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useInView } from 'framer-motion'
import { TONE, cutScene, type WindowKind } from './cutPaper'

/** THE PAGE CARDS on Home. The haze lifts from each when it first comes on screen, and its scene moves only while it can be seen. */
export type { WindowKind }

export function Window({ to, kind, title, desc, i }: { to: string; kind: WindowKind; title: string; desc: string; i: number }) {
  const ref = useRef<HTMLAnchorElement>(null)
  const run = useInView(ref), open = useInView(ref, { once: true, margin: '0px 0px -14% 0px' })
  return (
    <Link ref={ref} to={to} className="win" data-open={open} style={{ ['--c' as string]: TONE[kind][0], ['--d' as string]: `${(i % 4) * 130}ms`, ['--sx' as string]: `${(i * 37) % 100}%` }}>
      <span className="win-top" aria-hidden="true">
        <span className="win-sky" data-smog={kind === 'causes'}>
          <svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMax slice" className="ks cut" data-run={run ? '1' : '0'} dangerouslySetInnerHTML={{ __html: cutScene(kind) }} />
          <span className="win-haze" />
        </span>
        {i % 3 === 1 && <svg className="win-bird" viewBox="-14 -14 28 18"><path d="M-11 0C-4-9 3-9 4-8.500C8-4 3 0 2 0C-3 1-8 1-11 0Z" fill="#8c9a92" stroke="#17352f" strokeOpacity=".5" /><circle cx="6" cy="-10" r="3" fill="#8c9a92" stroke="#17352f" strokeOpacity=".5" /><path d="M9-10 12-9 9-8.500Z" fill="#e9a06b" /></svg>}
      </span>
      <span className="win-body"><strong className="display">{title}</strong><span>{desc}</span></span>
    </Link>
  )
}
