import { useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useInView } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang } from '../i18n'
import { TONE, cutLayers, type WindowKind } from './cutPaper'
import { papers } from './world'

/**
 * THE HAVELI: the page cards on Home are the windows of a house. Each is a jharokha with two jali doors cut from paper. They swing open when the window
 * comes on screen, and wider when you come near. Behind them the page's own scene stands in four sheets with real distance between them.
 */
export type { WindowKind }
const ARCH = 'M30 300V150C30 122 44 116 54 104C66 90 84 92 96 74C108 58 128 58 150 22C172 58 192 58 204 74C216 92 234 90 246 104C256 116 270 122 270 150V300Z'
const RIM = 'M8 312V146C8 108 28 104 40 90C54 72 76 76 88 58C102 38 128 42 150 -4C172 42 198 38 212 58C224 76 246 72 260 90C272 104 292 108 292 146V312Z'
const jali = (() => { // eight-pointed stars in a grid, cut out of the leaf
  let d = ''
  for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) { const x = 45 + c * 30, y = 66 + r * 28; let p = ''; for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * Math.PI, q = i % 2 ? 6.6 : 10.6; p += `${i ? 'L' : 'M'}${(x + q * Math.sin(a)).toFixed(1)} ${(y - q * Math.cos(a)).toFixed(1)}` } d += p + 'Z' }
  return d
})()
export function Jharokha({ to, kind, title, desc, i }: { to: string; kind: WindowKind; title: string; desc: string; i: number }) {
  const { l } = useLang(), ref = useRef<HTMLAnchorElement>(null), { reduced, calm } = useClarity()
  const run = useInView(ref), open = useInView(ref, { margin: '-8% 0px -20% 0px' }), art = useMemo(() => cutLayers(kind), [kind]), t = TONE[kind], id = `jk-${kind}`
  const lean = (e: React.PointerEvent<HTMLAnchorElement>) => { if (e.pointerType !== 'mouse' || reduced || calm) return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); e.currentTarget.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)) }
  const leaf = (k: 'l' | 'r') => (
    <span className={`jk-door jk-${k}`}><svg viewBox="0 0 300 312"><defs><clipPath id={`${id}-${k}`}><rect x={k === 'l' ? 0 : 150} y="0" width="150" height="312" /></clipPath><mask id={`${id}-m${k}`}><path d={ARCH} fill="#fff" /><path d={jali} fill="#000" transform={k === 'r' ? 'translate(300 0) scale(-1 1)' : undefined} /></mask></defs>
      <g clipPath={`url(#${id}-${k})`}><g mask={`url(#${id}-m${k})`}><path d={ARCH} fill={t[1]} /></g><path d={ARCH} fill="none" stroke={t[5]} strokeWidth="7" /><path d="M150 22V300" stroke={t[5]} strokeWidth="6" /><circle cx={k === 'l' ? 138 : 162} cy="196" r="5" fill="#f0a63c" /></g></svg></span>
  )
  const sheet = (n: number) => <svg viewBox="172 -34 256 296" preserveAspectRatio="xMidYMax slice" className={`jk-a jk-a${n} ks cut`} data-run={run ? '1' : '0'} dangerouslySetInnerHTML={{ __html: art[n] }} />
  return (
    <Link ref={ref} to={to} className="jk" data-kind={kind} data-open={open} style={{ ...papers(kind), ['--i' as string]: i % 4 }} onPointerMove={lean} onPointerLeave={(e) => { e.currentTarget.style.setProperty('--px', '0'); e.currentTarget.style.setProperty('--py', '0') }}>
      <span className="jk-w" aria-hidden="true" dir="ltr">
        <svg className="jk-back" viewBox="0 0 300 336"><path d={RIM} fill="#120906" opacity=".26" transform="translate(5 9)" /><path d={RIM} fill={t[5]} /><path d={RIM} fill="none" stroke={t[0]} strokeWidth="2.6" strokeDasharray=".1 8.4" strokeLinecap="round" transform="translate(150 154) scale(.945) translate(-150 -154)" /></svg>
        <span className="jk-in">{sheet(0)}{sheet(1)}<i className="jk-lamp" /></span>
        {leaf('l')}{leaf('r')}
        {/* the drawing itself is outside the frame's cut-out, so it can lean out of the window */}
        <span className="jk-out">{sheet(2)}</span><span className="jk-in jk-near">{sheet(3)}</span>
        <svg className="jk-sill" viewBox="0 0 300 336"><path d="M0 300H300V318H0Z" fill={t[2]} /><path d="M0 311H300V318H0Z" fill="#120906" opacity=".18" />{[24, 66, 108, 150, 192, 234, 276].map((x) => <path key={x} d={`M${x - 15} 318H${x + 15}Q${x + 12} 330 ${x} 334Q${x - 12} 330 ${x - 15} 318Z`} fill={x % 84 === 24 ? t[1] : t[4]} />)}</svg>
      </span>
      <span className="jk-say"><strong className="display">{title}</strong><span>{desc}</span></span>
      <span className="jk-tab" aria-hidden="true"><b>{l({ en: 'Come in', ur: 'اندر آئیں' })}</b><i className="arrow">→</i></span>
    </Link>
  )
}
