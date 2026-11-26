import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, type MotionValue } from 'framer-motion'
import Lenis from 'lenis'

/**
 * THE CLARITY ENGINE
 * One number, `clarity`, runs from 0 (smog) to 1 (clean sky). Scroll drives it.
 * It is a visual metaphor only. It is never an air quality reading.
 * Every colour, the sun, haze, grain and the headline letterforms read from it.
 */

const SMOG = { top: '#a39b88', mid: '#bdb5a0', bot: '#d3cbb6' }
const CLEAR = { top: '#86c1e1', mid: '#cde6f1', bot: '#eef5f3' }

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => {
  const A = hex(a)
  const B = hex(b)
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`
}
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

type Ctx = {
  clarity: MotionValue<number>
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
  const range = useRef<[number, number]>([0, 1])
  const lenis = useRef<Lenis | null>(null)
  const last = useRef(-1)
  const [calm, setCalmState] = useState(false)

  const apply = useCallback(
    (progress: number) => {
      const [a, b] = range.current
      let p = ease(Math.min(1, Math.max(0, progress)))
      // Reduced motion: three calm still states instead of continuous change.
      if (reduced) p = Math.round(p * 2) / 2
      const c = a + (b - a) * p
      if (Math.abs(c - last.current) < 0.0025 && last.current !== -1) return
      last.current = c
      clarity.set(c)
      const s = document.documentElement.style
      s.setProperty('--c', c.toFixed(3))
      s.setProperty('--bg-top', mix(SMOG.top, CLEAR.top, c))
      s.setProperty('--bg-mid', mix(SMOG.mid, CLEAR.mid, c))
      s.setProperty('--bg-bot', mix(SMOG.bot, CLEAR.bot, c))
      s.setProperty('--haze', (0.62 * (1 - c)).toFixed(3))
      s.setProperty('--grain', (0.2 * (1 - c) + 0.035).toFixed(3))
      s.setProperty('--soft', (100 * (1 - c)).toFixed(0))
      s.setProperty('--sun-y', `${(74 - 58 * c).toFixed(1)}%`)
      s.setProperty('--sun-o', (0.28 + 0.72 * c).toFixed(3))
      s.setProperty('--sun-blur', `${(16 * (1 - c)).toFixed(1)}px`)
      s.setProperty('--sun-scale', (0.82 + 0.28 * c).toFixed(3))
      s.setProperty('--sk-far', mix('#a69e8a', '#a9cfe3', c))
      s.setProperty('--sk-mid', mix('#948c78', '#6f9fbd', c))
      s.setProperty('--sk-near', mix('#7f7765', '#1f3345', c))
    },
    [clarity, reduced],
  )

  useMotionValueEvent(scrollYProgress, 'change', apply)

  useEffect(() => {
    apply(scrollYProgress.get())
  }, [apply, scrollYProgress])

  // Weighted, unhurried scrolling for mouse users only.
  useEffect(() => {
    if (reduced || !matchMedia('(pointer: fine)').matches) return
    const l = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, autoRaf: true })
    lenis.current = l
    return () => {
      l.destroy()
      lenis.current = null
    }
  }, [reduced])

  const setRange = useCallback(
    (a: number, b: number) => {
      range.current = [a, b]
      last.current = -1
      apply(scrollYProgress.get())
    },
    [apply, scrollYProgress],
  )

  const scrollTop = useCallback(() => {
    if (lenis.current) lenis.current.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
    last.current = -1
    apply(0)
  }, [apply])

  const scrollToY = useCallback((y: number) => {
    if (lenis.current) lenis.current.scrollTo(y, { duration: 1.5 })
    else window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])

  const setCalm = useCallback((v: boolean) => {
    setCalmState(v)
    document.documentElement.dataset.calm = v ? '1' : '0'
  }, [])

  useEffect(() => {
    document.documentElement.dataset.reduced = reduced ? '1' : '0'
  }, [reduced])

  const value = useMemo(
    () => ({ clarity, calm, setCalm, setRange, scrollTop, scrollToY, reduced }),
    [clarity, calm, setCalm, setRange, scrollTop, scrollToY, reduced],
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
