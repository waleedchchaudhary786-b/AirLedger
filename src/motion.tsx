import { startTransition, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'
import { useClarity } from './clarity'
import { Dust } from './components/Dust'

/* ------------------------------------------------------------------
   THE MOTION KIT. Nothing here is a general effect. Everything is dust, haze, smoke,
   a kite or the wind, because the site is about air. Reduced motion is always honoured.
------------------------------------------------------------------- */
export const SETTLE = [0.16, 1, 0.3, 1] as const

export function useReduced() {
  return useClarity().reduced
}

/** The long part of a page is built just after its head has been shown, so that a page change never waits for it. */
export function Later({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false)
  useEffect(() => { const id = window.setTimeout(() => startTransition(() => setOn(true)), 60); return () => clearTimeout(id) }, [])
  return on ? <>{children}</> : <div style={{ minHeight: '300svh' }} />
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
 * Further down, a heading starts lost in haze. The smoke leaves, word after word.
 */
export function WordReveal({ text, delay = 0, className = '', onMount = false }: { text: string; delay?: number; className?: string; onMount?: boolean }) {
  const reduced = useReduced()
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  if (onMount) return <Dust text={text} delay={delay} className={className} />
  if (reduced) return <span className={className}>{text}</span>
  const words = text.split(' '), n = Math.min(5, Math.max(3, Math.round(text.length / 8)))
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

/** A card hauled up into place on a springy line. */
export function Hoist({ children, i = 0, className = '' }: { children: ReactNode; i?: number; className?: string }) {
  const { reduced, calm } = useClarity()
  if (reduced || calm) return <div className={className}>{children}</div>
  const d = (i % 3) * 0.16, side = i % 2 ? -1 : 1
  return (
    <motion.div className={`hoist ${className}`} initial="a" whileInView="b" viewport={{ once: true, margin: '0px 0px -4% 0px' }}>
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
