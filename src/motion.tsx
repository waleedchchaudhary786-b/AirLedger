import { useRef, type HTMLAttributes, type ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'
import { useClarity } from './clarity'
import { Dust } from './components/Dust'
import { LogoMark } from './components/Logo'

/* ------------------------------------------------------------------
   THE MOTION KIT. Nothing here is a general effect. Everything is dust, haze, smoke,
   a kite or the wind, because the site is about air. Reduced motion is always honoured.
------------------------------------------------------------------- */
export const SETTLE = [0.16, 1, 0.3, 1] as const
export const CALM = [0.22, 0.61, 0.36, 1] as const

export function useReduced() {
  return useClarity().reduced
}

type RevealProps = { children: ReactNode; delay?: number; y?: number; className?: string }

/** A quick fade, once. No travel: movement is kept for the kites, the smoke and the things you touch. */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div className={className} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '0px 0px -6% 0px' }} transition={{ duration: 0.45, delay: delay * 0.5 }}>
      {children}
    </motion.div>
  )
}

/**
 * Headlines. A page title is made of dust that blows in and settles into words (Dust).
 * Further down, a heading starts lost in haze. The kite on the string above it goes by and the smoke leaves, word after word.
 */
export function WordReveal({ text, delay = 0, className = '', onMount = false }: { text: string; delay?: number; className?: string; onMount?: boolean }) {
  const reduced = useReduced()
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  if (onMount) return <Dust text={text} delay={delay} className={className} />
  if (reduced) return <span className={className}>{text}</span>
  const words = text.split(' '), n = Math.min(8, Math.max(4, Math.round(text.length / 5)))
  return (
    <span ref={ref} className={`haze ${className}`} data-on={seen}>
      {words.map((w, i) => <span key={i} style={{ transitionDelay: `${(delay + 0.1 + (i / words.length) * 0.85).toFixed(2)}s` }}>{w}{i < words.length - 1 ? ' ' : ''}</span>)}
      {Array.from({ length: n }, (_, i) => <i key={i} aria-hidden="true" style={{ insetInlineStart: `${(i / n) * 100 - 7}%`, top: `${[8, 34, -8, 26][i % 4]}%`, animationDelay: `${(delay + (i / n) * 0.85).toFixed(2)}s`, ['--dy' as string]: `${-20 - ((i * 37) % 46)}px` }} />)}
    </span>
  )
}

/** One watcher for a whole group. Children with .pop, .up or .show and a --d delay start together, in CSS, when the group is first seen. */
export function Seen({ children, className = '', ...rest }: { children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  return <div ref={ref} className={`seen ${className}`} data-seen={seen} {...rest}>{children}</div>
}

/** A card hauled into place: a small kite goes up first, the line goes tight, the card follows, and the kite lets go. */
export function Hoist({ children, i = 0, className = '' }: { children: ReactNode; i?: number; className?: string }) {
  const { reduced, calm } = useClarity()
  if (reduced || calm) return <div className={className}>{children}</div>
  const d = (i % 3) * 0.16, side = i % 2 ? -1 : 1
  return (
    <motion.div className={`hoist ${className}`} initial="a" whileInView="b" viewport={{ once: true, margin: '0px 0px -4% 0px' }}>
      <motion.span className="hoist-k" aria-hidden="true" variants={{ a: { y: 170, opacity: 0 }, b: { y: [170, -66, -58, -74, -420], x: [0, 0, 0, 0, 90 * side], rotate: [0, 6 * side, -5 * side, 0, 34 * side], opacity: [0, 1, 1, 0], transition: { duration: 2.3, delay: d, times: [0, 0.3, 0.44, 0.56, 1], ease: ['easeOut', 'easeInOut', 'easeInOut', 'easeIn'], opacity: { duration: 2.3, delay: d, times: [0, 0.2, 0.6, 0.8] } } } }}><LogoMark size={34} /><motion.u variants={{ a: { opacity: 1 }, b: { opacity: [1, 1, 0], transition: { duration: 1.4, delay: d, times: [0, 0.9, 1] } } }} /></motion.span>
      <motion.div className="hoist-c" variants={{ a: { y: 190, opacity: 0, rotate: 3.5 * side }, b: { y: 0, opacity: 1, rotate: 0, transition: { y: { type: 'spring', stiffness: 46, damping: 10.5, delay: d + 0.14 }, rotate: { type: 'spring', stiffness: 38, damping: 5.5, delay: d + 0.2 }, opacity: { duration: 0.3, delay: d + 0.14 } } } }}>{children}</motion.div>
    </motion.div>
  )
}

/** A number that fills with smoke. The figure is there faintly from the start, so nothing false is ever shown on the way up. */
export function SmokeNumber({ value, className = '' }: { value: number; className?: string }) {
  const reduced = useReduced()
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const s = String(Math.round(value))
  return <span ref={ref} key={s} className={`smoke-n ${className}`} data-on={reduced || seen}><u>{s}</u>{!reduced && <i aria-hidden="true">{s}</i>}</span>
}

/** A slack kite string between sections. It pays out as you arrive, with a small kite on the end. */
export function DrawRule({ className = '' }: { className?: string }) {
  const { reduced } = useClarity()
  const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl' ? -1 : 1
  const t = { duration: reduced ? 0 : 1.7, ease: CALM }
  const line = useRef<SVGPathElement>(null), kite = useRef<HTMLElement>(null), busy = useRef(0)
  const pluck = () => {
    if (reduced || performance.now() - busy.current < 420) return
    const t0 = (busy.current = performance.now())
    kite.current?.animate([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-26deg)', offset: 0.22 }, { transform: 'translateY(5px) rotate(14deg)', offset: 0.55 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' })
    const go = (n: number) => {
      const p = (n - t0) / 1000, a = p > 1.1 || busy.current !== t0 ? 0 : 12 * Math.exp(-3.6 * p) * Math.sin(p * 58)
      line.current?.setAttribute('d', `M0 10C160 ${(26 - Math.abs(a) * 0.4 + a).toFixed(1)} 300 ${(24 + a * 1.2).toFixed(1)} 480 ${(14 + a).toFixed(1)}S820 ${(6 - a).toFixed(1)} 1000 10`)
      if (a || p < 0.1) requestAnimationFrame(go)
    }
    requestAnimationFrame(go)
  }
  return (
    <motion.span className={`string ${className}`} aria-hidden="true" onPointerEnter={pluck} onPointerDown={pluck} initial={reduced ? 'b' : 'a'} whileInView="b" viewport={{ once: true, margin: '0px 0px -10% 0px' }}>
      <motion.span className="string-o" variants={{ a: { x: `${-100 * rtl}%` }, b: { x: '0%' } }} transition={t}><motion.i variants={{ a: { x: `${100 * rtl}%` }, b: { x: '0%' } }} transition={t}><svg viewBox="0 0 1000 30" preserveAspectRatio="none"><path ref={line} d="M0 10C160 26 300 24 480 14S820 6 1000 10" fill="none" stroke="#17352f" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg></motion.i></motion.span>
      <motion.span variants={{ a: { x: '0%' }, b: { x: `${98.2 * rtl}%` } }} transition={t}><em ref={kite}><b><LogoMark size={30} /></b></em></motion.span>
    </motion.span>
  )
}
