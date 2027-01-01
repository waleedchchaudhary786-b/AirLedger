import type { CSSProperties } from 'react'
import { TONE, type WindowKind } from './cutPaper'

/** Every page is its own paper world, with its own set of coloured sheets. */
export type World = WindowKind
const OF: Record<string, World> = { '/': 'punjab', '/today': 'today', '/punjab': 'punjab', '/my-air': 'air', '/fly': 'fly', '/ledger': 'record', '/causes': 'causes', '/protect': 'protect', '/ulez': 'ulez', '/classroom': 'class', '/about': 'about', '/body': 'body', '/fixes': 'fix' }
export const worldOf = (path: string): World => OF[path] ?? 'punjab'
/** The nine papers of a world as CSS variables: --t0 is the darkest, --t6 the glow in the middle. */
export const papers = (w: World) => Object.fromEntries(TONE[w].slice(0, 9).map((c, i) => [`--t${i}`, c])) as CSSProperties

export type Geo = { W: number; H: number; cx: number; cy: number; rx: number; ry: number; S: number }
/** Where the opening in the paper is: beside the title on a wide screen, under it on a phone. */
export function geo(W: number, H: number, rtl: boolean): Geo {
  const slim = W < 860
  const rx = slim ? Math.min(W * 0.455, H * 0.34) : Math.min(W * 0.262, H * 0.56, 520), ry = slim ? Math.min(H * 0.245, W * 0.5) : Math.min(H * 0.385, rx * 1.02)
  const cx = slim ? W / 2 : rtl ? W * 0.29 : W * 0.71, cy = slim ? H - ry * 1.26 : H * 0.525
  return { W, H, cx, cy, rx, ry, S: Math.min((rx * 2) / 372, (ry * 2) / 214) }
}
/** The wavy edge of an opening, as points going clockwise from the top. */
function rim(g: Geo, k: number, waves: number, deep: number, turn: number) {
  return Array.from({ length: 145 }, (_, i) => { const o = (i / 72) * Math.PI, f = k * (1 + deep * Math.cos(waves * o + turn)); return [g.cx + g.rx * f * Math.sin(o), g.cy - g.ry * f * Math.cos(o)] })
}
const line = (p: number[][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')
/** One sheet with an opening, cut in two halves that slide together to shut it. */
export function halves(g: Geo, k: number, waves: number, deep: number, turn = 0) {
  const p = rim(g, k, waves, deep, turn), right = p.slice(0, 73), left = [...p.slice(72), p[0]].reverse(), far = g.W * 1.3, T = -g.H * 1.4, B = g.H * 2.4
  const l = `M${g.cx - far} ${T}H${g.cx + 1}${line(left).replace('M', 'L')}V${B}H${g.cx - far}Z`, r = `M${g.cx + far} ${T}H${g.cx - 0.5}${line(right).replace('M', 'L')}V${B}H${g.cx + far}Z`
  return { l, r, le: line(left), re: line(right), shut: g.rx * k * (1 + deep) + 8 }
}
/** A long soft hill across the whole scene, in the units of the drawings (600 by 260, but running far out on both sides). */
export function hill(y: number, a: number, s: number) {
  let d = `M-1300 ${y}`
  for (let x = -1200, i = 0; x <= 1900; x += 100, i++) d += `S${x - 50} ${(y + a * Math.sin(i * 1.7 + s) * (0.6 + 0.4 * Math.sin(i * 0.9 + s * 3))).toFixed(1)} ${x} ${(y + a * Math.sin(i * 2.3 + s + 1) * 0.7).toFixed(1)}`
  return d + 'V900H-1300Z'
}
