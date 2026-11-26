import { motion, type MotionValue, useMotionValue, useTransform } from 'framer-motion'
import { useMemo } from 'react'

/**
 * An original skyline of domes and minarets in the spirit of Lahore's old city.
 * Three layers. In smog they melt into the haze (soft, pale). As the page clears
 * they sharpen and darken. Colours and blur come from the clarity engine.
 */
const dome = (cx: number, y: number, r: number) =>
  `M${cx - r} ${y}C${cx - r} ${y - r * 1.15} ${cx - r * 0.3} ${y - r * 1.2} ${cx} ${y - r * 1.75}C${cx + r * 0.3} ${y - r * 1.2} ${cx + r} ${y - r * 1.15} ${cx + r} ${y}Z`

const minaret = (cx: number, base: number, h: number) =>
  `M${cx - 6} ${base}V${base - h}H${cx + 6}V${base}Z` +
  `M${cx - 9.5} ${base - h * 0.6}h19v4.5h-19z` +
  `M${cx - 9.5} ${base - h}h19v4.5h-19z` +
  dome(cx, base - h, 6.8) +
  `M${cx - 0.9} ${base - h - 18}h1.8v-10h-1.8z`

function rng(seed: number) {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
}

function blocks(seed: number, minH: number, maxH: number, ground: number, minW: number, maxW: number, domeEvery: number) {
  const r = rng(seed)
  let x = -20
  let d = ''
  let i = 0
  while (x < 1460) {
    const w = minW + r() * (maxW - minW)
    const h = minH + r() * (maxH - minH)
    d += `M${x.toFixed(1)} ${ground}V${(ground - h).toFixed(1)}H${(x + w).toFixed(1)}V${ground}Z`
    if (i % domeEvery === 0) d += dome(x + w / 2, ground - h, Math.min(18, w / 2 - 1))
    if (i % (domeEvery + 2) === 1) d += `M${(x + w / 2 - 1).toFixed(1)} ${ground - h}h2v-${(14 + r() * 14).toFixed(0)}h-2z`
    x += w + r() * 6
    i++
  }
  return d
}

export function Skyline({ progress, className = '' }: { progress?: MotionValue<number>; className?: string }) {
  const far = useMemo(() => blocks(7, 24, 78, 300, 26, 62, 4), [])
  const mid = useMemo(() => blocks(21, 44, 120, 306, 34, 80, 3), [])
  const near = useMemo(() => {
    const body = 'M0 296H1440V330H0Z'
    const mosque =
      'M470 296V250H970V296Z' + // main body
      'M652 296V210H788V296Z' + // central gateway
      dome(720, 210, 64) +
      dome(566, 250, 34) +
      dome(874, 250, 34) +
      dome(500, 250, 15) +
      dome(940, 250, 15) +
      minaret(452, 296, 178) +
      minaret(988, 296, 178) +
      minaret(380, 296, 120) +
      minaret(1060, 296, 120)
    const wings = blocks(99, 26, 52, 296, 40, 84, 2)
    return body + mosque + wings
  }, [])
  const zero = useMotionValue(0)
  const p = progress ?? zero
  const y1 = useTransform(p, [0, 1], [0, 18])
  const y2 = useTransform(p, [0, 1], [0, 46])
  const y3 = useTransform(p, [0, 1], [0, 84])
  return (
    <svg className={`skyline ${className}`} viewBox="0 0 1440 330" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <motion.path d={far} className="sk sk-far" style={{ y: y1 }} />
      <motion.path d={mid} className="sk sk-mid" style={{ y: y2 }} />
      <motion.path d={near} className="sk sk-near" style={{ y: y3 }} />
    </svg>
  )
}
