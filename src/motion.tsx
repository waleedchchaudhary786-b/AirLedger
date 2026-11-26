import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { useClarity } from './clarity'

/* ------------------------------------------------------------------
   THE MOTION KIT. Three ideas: lift (haze thins), settle (no overshoot),
   breathe (4 second inhale and exhale). Everything honours reduced motion.
------------------------------------------------------------------- */
export const SETTLE = [0.16, 1, 0.3, 1] as const
export const CALM = [0.22, 0.61, 0.36, 1] as const

export function useReduced() {
  return useClarity().reduced
}

type RevealProps = { children: ReactNode; delay?: number; y?: number; className?: string }

/** Rises out of the haze: fade, lift, and blur to sharp. Fires once. */
export function Reveal({ children, delay = 0, y = 26, className }: RevealProps) {
  const reduced = useReduced()
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : y, filter: reduced ? 'blur(0px)' : 'blur(10px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: reduced ? 0.3 : 1, ease: SETTLE, delay }}
    >
      {children}
    </motion.div>
  )
}

/** Word by word, blur to sharp. Words only, never letters, so Urdu joins stay intact. */
export function WordReveal({ text, delay = 0, className, onMount = false }: { text: string; delay?: number; className?: string; onMount?: boolean }) {
  const reduced = useReduced()
  const words = text.split(' ')
  const trigger = onMount ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
  return (
    <motion.span
      className={className}
      aria-label={text}
      initial="hide"
      {...trigger}
      transition={{ staggerChildren: reduced ? 0 : 0.07, delayChildren: delay }}
      style={{ display: 'inline' }}
    >
      {words.map((w, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          variants={{
            hide: { opacity: 0, y: reduced ? 0 : 28, filter: reduced ? 'blur(0px)' : 'blur(14px)' },
            show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: reduced ? 0.25 : 1.1, ease: SETTLE } },
          }}
          style={{ display: 'inline-block', whiteSpace: 'pre' }}
        >
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </motion.span>
  )
}

/** A value motion that settles onto its target when scrolled into view. */
export function useSettle(target: number, duration = 2.6): [MotionValue<number>, React.RefObject<HTMLElement | null>] {
  const reduced = useReduced()
  const ref = useRef<HTMLElement | null>(null)
  const v = useMotionValue(reduced ? target : 0)
  const inView = useInView(ref, { once: true, margin: '0px 0px -25% 0px' })
  useEffect(() => {
    if (reduced) {
      v.set(target)
      return
    }
    if (!inView) return
    const a = animate(v, target, { duration, ease: SETTLE })
    return () => a.stop()
  }, [inView, reduced, target, duration, v])
  return [v, ref]
}

export function RoundedNumber({ value, className }: { value: MotionValue<number>; className?: string }) {
  const r = useTransform(value, (n) => Math.round(n))
  return <motion.span className={className}>{r}</motion.span>
}
