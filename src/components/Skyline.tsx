import { useMemo } from 'react'
import { motion, useMotionValue, useTransform, type MotionValue } from 'framer-motion'
import { useReduced } from '../motion'

/**
 * An original skyline of domes and minarets in the spirit of Lahore's old city.
 * Each layer is its own flat picture, moved with transforms only, with fog drifting between.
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
    d += `M${x.toFixed(1)} 420V${(ground - h).toFixed(1)}H${(x + w).toFixed(1)}V420Z`
    if (i % domeEvery === 0) d += dome(x + w / 2, ground - h, Math.min(18, w / 2 - 1))
    if (i % (domeEvery + 2) === 1) d += `M${(x + w / 2 - 1).toFixed(1)} ${ground - h}h2v-${(14 + r() * 14).toFixed(0)}h-2z`
    x += w + r() * 6
    i++
  }
  return d
}

const FAR = blocks(7, 24, 78, 296, 26, 62, 4)
const MID = blocks(21, 44, 120, 306, 34, 80, 3)
const NEAR =
  'M0 296H1440V420H0Z' +
  'M470 296V250H970V296Z' +
  'M652 296V210H788V296Z' +
  dome(720, 210, 64) + dome(566, 250, 34) + dome(874, 250, 34) + dome(500, 250, 15) + dome(940, 250, 15) +
  minaret(452, 296, 178) + minaret(988, 296, 178) + minaret(380, 296, 120) + minaret(1060, 296, 120) +
  blocks(99, 26, 52, 296, 40, 84, 2)
export const SKYLINE = { FAR, MID, NEAR }

export type Tone = 'smog' | 'clear'
const FILL: Record<Tone, [string, string, string]> = {
  smog: ['#b7a58c', '#9a8570', '#5d5a4a'],
  clear: ['#d9a48f', '#b07062', '#28423a'],
}

function Layer({ d, fill, y, fade }: { d: string; fill: string; y?: MotionValue<number>; fade?: boolean }) {
  return (
    <motion.div className="sk" style={{ y }}>
      <svg viewBox="0 0 1440 330" preserveAspectRatio="xMidYMax slice" focusable="false">
      {fade && <defs><linearGradient id="sk-fade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="225" y2="325"><stop offset="0" stopColor={fill} /><stop offset="1" stopColor={fill} stopOpacity="0" /></linearGradient></defs>}
      <path d={d} fill={fade ? 'url(#sk-fade)' : fill} />
      </svg>
    </motion.div>
  )
}

export function Skyline({ progress, tone = 'clear', className = '' }: { progress?: MotionValue<number>; tone?: Tone; className?: string }) {
  const reduced = useReduced()
  const zero = useMotionValue(0)
  const p = reduced ? zero : progress ?? zero
  const y1 = useTransform(p, [0, 1], [0, 16])
  const y2 = useTransform(p, [0, 1], [0, 44])
  const y3 = useTransform(p, [0, 1], [0, 80])
  const f = FILL[tone]
  return (
    <div className={`skyline ${className}`} aria-hidden="true">
      <Layer d={FAR} fill={f[0]} y={y1} />
      {tone === 'smog' && <div className="fogbank f1" />}
      <Layer d={MID} fill={f[1]} y={y2} />
      {tone === 'smog' && <div className="fogbank f2" />}
      <Layer d={NEAR} fill={f[2]} y={y3} fade={tone === 'smog'} />
      {tone === 'smog' && <div className="fogbank f3" />}
    </div>
  )
}

/** Paper kites (patang) for the clear sky. They sway on their strings. */
const KITES = [
  { x: 7, y: 14, s: 1, c: '#b8323a', d: 0 },
  { x: 21, y: 52, s: 0.62, c: '#d2693c', d: 1.4 },
  { x: 77, y: 56, s: 0.7, c: '#7c2f55', d: 0.7 },
  { x: 91, y: 44, s: 0.95, c: '#17352f', d: 2.1 },
  { x: 66, y: 1, s: 0.5, c: '#b8323a', d: 1.1 },
]
export function Kites() {
  const tails = useMemo(() => KITES.map((k) => `M30 58C${28 - k.d * 6} 110 ${54 + k.d * 9} 150 ${36 + k.d * 4} 230`), [])
  return (
    <div className="kites" aria-hidden="true">
      {KITES.map((k, i) => (
        <div key={i} className="kite" style={{ left: `${k.x}%`, top: `${k.y}%`, animationDelay: `${-k.d * 2.3}s`, animationDuration: `${7 + k.d * 1.7}s` }}>
          <svg width={60 * k.s} height={240 * k.s} viewBox="0 0 60 240" focusable="false">
            <path d={tails[i]} fill="none" stroke="#17352f" strokeOpacity=".45" strokeWidth="1.2" />
            <path d="M30 2 58 30 30 58 2 30Z" fill={k.c} />
            <path d="M30 2 42 14 30 26 18 14Z" fill="#fff6e4" />
            <path d="M30 2V58M4 30Q30 12 56 30" fill="none" stroke="#17352f" strokeWidth="1.4" />
            <path d="M23 58H37L30 70Z" fill="#17352f" />
          </svg>
        </div>
      ))}
    </div>
  )
}
