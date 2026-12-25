import type { ReactNode } from 'react'
import { Mark } from './Logo'

/** Each page has its own figure. Shapes are drawn around 0,0 and fit in about 130 by 110. Inner parts move with CSS, only while data-run is 1. */
export type KiteKind = 'punjab' | 'air' | 'record' | 'causes' | 'protect' | 'ulez' | 'class' | 'about' | 'fly'
const INK = '#17352f', RED = '#b8323a', CREAM = '#fff6e4', PEACH = '#e9a06b', PLUM = '#7c2f55', TEAL = '#2f8f83'
const line = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
/** Punjab in ten joined pieces, drawn from the same district borders as the map. */
const PIECES: [string, string][] = [
  [RED, 'M-3 -34 0 -34 1 -33 3 -33 6 -29 20 -35 24 -40 21 -42 21 -44 20 -47 21 -51 19 -59 13 -55 16 -53 14 -49 12 -53 9 -51 8 -53 9 -54 7 -58 5 -56 5 -58 1 -59 -2 -57 -2 -54 -5 -54 -7 -50 -10 -46 -10 -42 -6 -37 -8 -35 -7 -31Z'],
  [CREAM, 'M-33 39 -35 39 -35 41 -37 41 -39 45 -42 46 -40 52 -37 56 -35 56 -32 54 -29 53 -26 59 -23 59 -18 57 -7 54 -7 51 -2 47 0 40 10 34 15 25 17 17 23 15 26 13 26 11 25 10 19 11 16 14 11 15 11 17 7 16 3 19 0 19 -5 24 -10 25 -14 27 -18 26 -21 26 -23 30 -25 30 -28 34 -32 36 -32 38 -33 38Z'],
  [PEACH, 'M-7 -40 -13 -44 -15 -45 -14 -41 -20 -39 -19 -32 -18 -30 -16 -31 -17 -28 -20 -24 -25 -10 -19 -9 -17 -5 -14 -5 -13 -7 -9 -5 -8 -7 -6 -7 -6 -12 -3 -16 0 -16 -2 -14 -1 -13 4 -17 10 -18 10 -20 13 -19 16 -24 14 -26 12 -27 12 -29 14 -32 5 -29 5 -32 3 -34 1 -33 -3 -35 -6 -32 -7 -35 -6 -37Z'],
  [TEAL, 'M7 4 9 4 13 1 22 -10 21 -11 19 -11 18 -14 13 -20 10 -21 9 -20 10 -19 3 -17 -1 -13 0 -16 -3 -17 -6 -12 -6 -8 -9 -7 -10 -6 -8 0 -11 5 -10 6 -4 3 -2 3 -3 6 -1 6 6 5Z'],
  [PLUM, 'M-40 46 -37 44 -36 42 -33 40 -33 38 -31 39 -32 36 -28 34 -25 30 -23 30 -23 29 -21 28 -21 25 -21 22 -19 22 -17 13 -14 8 -10 6 -11 3 -8 0 -9 -6 -13 -7 -17 -6 -18 -10 -23 -10 -25 -9 -29 -9 -33 -6 -34 0 -36 2 -39 10 -38 12 -37 11 -41 20 -44 23 -45 27 -43 30 -42 30 -42 32 -46 37 -45 39 -49 43 -48 45Z'],
  [PEACH, 'M44 -30 38 -31 37 -32 38 -37 35 -35 33 -36 34 -34 32 -33 21 -28 24 -18 29 -18 36 -22 38 -20 41 -22 47 -23 49 -25 48 -28Z'],
  [CREAM, 'M34 -36 25 -41 20 -35 13 -32 11 -29 11 -27 14 -26 15 -24 13 -19 14 -17 22 -20 24 -22 22 -27 32 -32 34 -34Z'],
  [RED, 'M29 4 36 -4 38 -4 35 -6 37 -11 35 -16 38 -20 36 -23 29 -18 25 -19 23 -21 15 -17 18 -10 21 -11 21 -10 17 -3 21 -5 22 -1 27 1Z'],
  [TEAL, 'M-13 8 -17 13 -19 22 -21 22 -22 25 -21 27 -18 26 -14 28 -10 25 -4 25 -1 20 1 19 3 20 7 17 10 17 10 10 7 9 1 13 3 5 -3 5 -2 3 -8 3Z'],
  [PLUM, 'M8 10 10 11 9 16 11 17 11 16 17 15 19 11 25 10 25 9 29 4 28 1 23 -2 21 -5 13 -1 9 3 6 3 6 5 3 4 1 13 2 13 3 11Z'],
]

const S: Record<KiteKind, ReactNode> = {
  punjab: (
    <g {...line} strokeWidth="1.8">
      {PIECES.map(([c, d], i) => <g key={i} className="ks-bob" style={{ animationDelay: `${-i * 0.5}s` }}><path d={d} fill={c} /></g>)}
    </g>
  ),
  air: (
    <g {...line} fill="none">
      <path d="M0 -58V-34M0 -46C0 -26 -12 -22 -28 -10M0 -46C0 -26 12 -22 28 -10" stroke={INK} strokeWidth="7" />
      <g className="ks-breathe">
        <path d="M-9 -30C-30 -42 -54 -16 -62 20C-66 42 -60 54 -48 52C-30 50 -10 46 -9 28Z" fill={RED} /><path d="M9 -30C30 -42 54 -16 62 20C66 42 60 54 48 52C30 50 10 46 9 28Z" fill={PEACH} />
        <path d="M-9 -30C-22 -38 -36 -30 -46 -14L-9 6Z" fill={CREAM} stroke="none" /><path d="M9 -30C22 -38 36 -30 46 -14L9 6Z" fill={CREAM} stroke="none" />
        <path d="M-9 28C-26 20 -44 24 -60 40M9 28C26 20 44 24 60 40" strokeWidth="1.6" />
      </g>
      {[0, 1, 2, 3].map((i) => <circle key={i} className="ks-in" cx={-30 + i * 20} cy={-84} r="3.4" fill={INK} stroke="none" style={{ animationDelay: `${-i * 1.1}s` }} />)}
    </g>
  ),
  record: (
    <g {...line}>
      <path d="M-70 -30C-46 -42 -20 -40 0 -26C20 -40 46 -42 70 -30V42C46 32 20 34 0 48C-20 34 -46 32 -70 42Z" fill={RED} /><path d="M-63 -36C-42 -46 -18 -43 0 -30V40C-18 28 -42 26 -63 34Z" fill={CREAM} /><path d="M63 -36C42 -46 18 -43 0 -30V40C18 28 42 26 63 34Z" fill="#fffaf0" />
      <path d="M-54 -24C-38 -30 -22 -28 -9 -20M-54 -11C-38 -17 -22 -15 -9 -7M-54 2C-38 -4 -22 -2 -9 6M-54 15C-38 9 -22 11 -9 19" fill="none" strokeWidth="1.6" strokeOpacity=".45" />
      {([[12, 16, TEAL], [22, 30, PEACH], [32, 48, PLUM], [42, 36, RED], [52, 18, PEACH]] as const).map(([x, h, c], i) => <g key={x} className="ks-bar" style={{ animationDelay: `${-i * 0.45}s` }}><rect x={x - 3.5} y={24 - h} width="7" height={h} fill={c} strokeWidth="1.5" /></g>)}
    </g>
  ),
  causes: (
    <g {...line}>
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} className="ks-puff" cx="0" cy="-34" r="17" fill={['#6d5f4c', '#8a7a62', '#5d5142', '#7b6c55', '#8a7a62'][i]} stroke="none" style={{ animationDelay: `${-i * 0.9}s` }} />)}
      <path d="M-17 58 -10 -30H10L17 58Z" fill="#b4583f" /><path d="M-11 -18H11M-12 -6H12M-13.5 14H13.500M-15 34H15" strokeWidth="1.5" strokeOpacity=".6" /><path d="M-13 -30H13V-40H-13Z" fill={CREAM} />
      <path d="M-46 58 -38 30H38L46 58Z" fill={RED} /><path d="M-9 58V48A9 9 0 0 1 9 48V58Z" fill={PEACH} className="ks-glow" />
    </g>
  ),
  protect: (
    <g {...line}>
      <path className="ks-strap" d="M-46 -16C-84 -44 -92 8 -50 12M46 -16C84 -44 92 8 50 12" fill="none" stroke={PEACH} strokeWidth="6" />
      <path d="M-50 -20C-24 -42 24 -42 50 -20C56 14 30 46 0 48C-30 46 -56 14 -50 -20Z" fill={CREAM} /><path d="M0 -37C14 -10 14 20 0 48C30 46 56 14 50 -20C36 -31 18 -37 0 -37Z" fill="#ecd9b8" stroke="none" /><path d="M-50 -20C-24 -42 24 -42 50 -20C56 14 30 46 0 48C-30 46 -56 14 -50 -20Z" fill="none" />
      <path d="M-52 -4C-24 -12 24 -12 52 -4M-49 12C-22 8 22 8 49 12M-36 30C-16 29 16 29 36 30" fill="none" strokeWidth="1.7" strokeOpacity=".65" /><path d="M-17 -33Q0 -40 17 -33" fill="none" stroke={RED} strokeWidth="7" />
    </g>
  ),
  ulez: (
    <g {...line}>
      <g className="ks-jolt">
        <path d="M-60 18V0C-60 -7 -54 -10 -44 -12L-27 -35C-24 -39 -20 -40 -15 -40H15C21 -40 25 -38 29 -33L43 -12L55 -8C61 -6 62 -1 62 6V18Z" fill={RED} />
        <path d="M-35 -13-22 -30H-4V-13ZM4 -30H15C18 -30 20 -29 22 -26L31 -13H4Z" fill={CREAM} /><path d="M-60 6H62" strokeWidth="1.6" /><circle cx="57" cy="0" r="4" fill={PEACH} />
      </g>
      {[-34, 36].map((x) => <g key={x} transform={`translate(${x} 20)`}><circle r="15" fill={INK} /><g className="ks-spin"><circle r="7.5" fill={CREAM} strokeWidth="0" /><path d="M0 -7V7M-7 0H7" strokeWidth="2" /></g></g>)}
      {[0, 1, 2].map((i) => <circle key={i} className="ks-ex" cx="-68" cy="16" r="6" fill="#7b6c55" stroke="none" style={{ animationDelay: `${-i * 0.6}s` }} />)}
    </g>
  ),
  class: (
    <g {...line}>
      <g className="ks-glide"><path d="M-58 8 62 -40 6 46 -10 16Z" fill={CREAM} /><path d="M62 -40 -10 16 -14 44 6 28" fill={PEACH} /><path d="M-58 8 62 -40 -10 16Z" fill="#fffaf0" /><path d="M-10 16 62 -40 6 46Z" fill={RED} /></g>
    </g>
  ),
  fly: (
    <g {...line}>
      <g className="ks-glide"><path d="M4 -58 46 -16 4 26 -38 -16Z" fill={RED} /><path d="M4 -58 21 -41 4 -24 -13 -41Z" fill={CREAM} stroke="none" /><path d="M4 -58V26M-38 -16Q4 -50 46 -16" fill="none" strokeWidth="1.8" /><path d="M4 25 14 42H-6Z" fill={INK} /></g>
      <path className="ks-roll" d="M-104 58C-92 40 -78 40 -66 54S-40 70 -28 54 -2 38 10 54 36 70 48 54 74 40 86 54 100 62 108 56V76H-104Z" fill="#7b6c55" strokeWidth="1.8" />
    </g>
  ),
  about: <g transform="translate(-62 -64) scale(2.6)"><Mark /></g>,
}
export const KiteShape = ({ kind }: { kind: KiteKind }) => <>{S[kind]}</>
