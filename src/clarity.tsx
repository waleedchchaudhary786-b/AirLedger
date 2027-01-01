import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, type MotionValue } from 'framer-motion'

/**
 * THE CLARITY ENGINE
 * One number, `clarity`, runs from 0 (smog) to 1 (clean sky). Scroll drives it.
 * It is a visual metaphor only. It is never an air quality reading.
 *
 * It is a plain motion value. Only the sky, the gauge and the mobile bar listen to it.
 * Nothing is written to :root while scrolling, so scrolling never restyles the page.
 */
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

type Ctx = {
  clarity: MotionValue<number>
  /** 0 to 1: smoke asked for by a scene, on top of the page's own */
  veil: MotionValue<number>
  /** 0 at the top of a page, 1 at the end: the sky goes from morning to evening with it */
  day: MotionValue<number>
  calm: boolean
  setCalm: (v: boolean) => void
  setRange: (a: number, b: number) => void
  scrollTop: () => void
  scrollToY: (y: number) => void
  reduced: boolean
}
const ClarityCtx = createContext<Ctx | null>(null)

export function ClarityProvider({ children }: { children: ReactNode }) {
  const reduced = !!useReducedMotion()
  const { scrollYProgress } = useScroll()
  const clarity = useMotionValue(0)
  const veil = useMotionValue(0)
  const day = useMotionValue(0)
  const range = useRef<[number, number]>([0, 1])
  const last = useRef(-1)
  const [calm, setCalmState] = useState(false)

  const apply = useCallback(
    (progress: number) => {
      const [a, b] = range.current
      day.set(Math.min(1, Math.max(0, progress)))
      let p = ease(Math.min(1, Math.max(0, progress)))
      // Reduced motion: three calm still states instead of continuous change.
      if (reduced) p = Math.round(p * 2) / 2
      const c = a + (b - a) * p
      if (Math.abs(c - last.current) < 0.0025 && last.current !== -1) return
      last.current = c
      clarity.set(c)
    },
    [clarity, day, reduced],
  )

  useMotionValueEvent(scrollYProgress, 'change', apply)

  useEffect(() => {
    apply(scrollYProgress.get())
  }, [apply, scrollYProgress])

  const setRange = useCallback(
    (a: number, b: number) => {
      range.current = [a, b]
      last.current = -1
      apply(scrollYProgress.get())
    },
    [apply, scrollYProgress],
  )

  const scrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    last.current = -1
    apply(0)
  }, [apply])

  const scrollToY = useCallback((y: number) => {
    window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])

  const setCalm = useCallback((v: boolean) => {
    setCalmState(v)
    document.documentElement.dataset.calm = v ? '1' : '0'
  }, [])

  useEffect(() => {
    document.documentElement.dataset.reduced = reduced ? '1' : '0'
  }, [reduced])

  const value = useMemo(
    () => ({ clarity, veil, day, calm, setCalm, setRange, scrollTop, scrollToY, reduced }),
    [clarity, veil, day, calm, setCalm, setRange, scrollTop, scrollToY, reduced],
  )
  return <ClarityCtx.Provider value={value}>{children}</ClarityCtx.Provider>
}

export function useClarity() {
  const c = useContext(ClarityCtx)
  if (!c) throw new Error('useClarity outside ClarityProvider')
  return c
}

/** Pages declare how much of the clearing they cover. Home runs 0 to 1. */
export function useClarityRange(a: number, b: number) {
  const { setRange } = useClarity()
  useEffect(() => {
    setRange(a, b)
  }, [a, b, setRange])
}
