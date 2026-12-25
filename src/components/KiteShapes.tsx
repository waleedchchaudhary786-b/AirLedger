import type { ReactNode } from 'react'

/** Each page flies its own kite. Shapes are drawn around 0,0 and fit in about 130 by 110. Inner parts move with CSS, only while data-run is 1. */
export type KiteKind = 'punjab' | 'air' | 'record' | 'causes' | 'protect' | 'ulez' | 'class' | 'about' | 'fly'
const INK = '#17352f', RED = '#b8323a', CREAM = '#fff6e4', PEACH = '#e9a06b', PLUM = '#7c2f55', TEAL = '#2f8f83'
const line = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const S: Record<KiteKind, ReactNode> = {
  punjab: (
    <g {...line}>
      {([[-40, 20, PLUM, 0], [38, 26, PEACH, -1.3], [0, -18, RED, -2.4]] as const).map(([x, y, c, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="ks-bob" style={{ animationDelay: `${d}s` }}><path d="M0 -26 26 0 0 26 -26 0Z" fill={c} /><path d="M0 -26 11 -15 0 -4 -11 -15Z" fill={CREAM} stroke="none" /><path d="M0 -26V26M-26 0Q0 -20 26 0" fill="none" strokeWidth="1.6" /><path d="M0 25 8 38H-8Z" fill={INK} /></g></g>
      ))}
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
      {[6, 5, 4, 3, 2, 1].map((i) => <g key={i} transform={`translate(${-44 + i * 21} 0)`}><g className="ks-wave" style={{ animationDelay: `${-i * 0.32}s` }}><rect x="-8" y={-16 + i} width="16" height={32 - i * 2} rx="2" fill={[RED, PEACH, CREAM, TEAL, PLUM, PEACH][i - 1]} /><path d={`M0 ${16 - i}v12`} strokeWidth="1.6" /></g></g>)}
      <g className="ks-wave"><path d="M-46 -30 -18 0 -46 30 -74 0Z" fill={RED} /><path d="M-46 -30 -34 -17 -46 -4 -58 -17Z" fill={CREAM} stroke="none" /><circle cx="-54" cy="4" r="3" fill={INK} /><circle cx="-38" cy="4" r="3" fill={INK} /></g>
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
      <path className="ks-dash" d="M-120 40C-96 20 -84 60 -62 30" fill="none" strokeWidth="2.4" strokeDasharray="5 9" />
    </g>
  ),
  fly: (
    <g {...line}>
      <g className="ks-glide"><path d="M4 -58 46 -16 4 26 -38 -16Z" fill={RED} /><path d="M4 -58 21 -41 4 -24 -13 -41Z" fill={CREAM} stroke="none" /><path d="M4 -58V26M-38 -16Q4 -50 46 -16" fill="none" strokeWidth="1.8" /><path d="M4 25 14 42H-6Z" fill={INK} /></g>
      <path className="ks-roll" d="M-104 58C-92 40 -78 40 -66 54S-40 70 -28 54 -2 38 10 54 36 70 48 54 74 40 86 54 100 62 108 56V76H-104Z" fill="#7b6c55" strokeWidth="1.8" />
    </g>
  ),
  about: (
    <g {...line}>
      <path d="M-70 0H70" strokeWidth="8" /><path d="M-74 0H-48M48 0H74" stroke={PEACH} strokeWidth="13" />
      <circle r="42" fill={RED} /><circle r="31" fill={CREAM} /><g className="ks-spin" fill="none" strokeWidth="2"><path d="M0 -42V42M-36 -21 36 21M-36 21 36 -21" /><circle r="24" strokeWidth="1.4" /><circle r="17" strokeWidth="1.4" /><circle r="10" strokeWidth="1.4" /></g><circle r="6" fill={INK} />
    </g>
  ),
}
export const KiteShape = ({ kind }: { kind: KiteKind }) => <>{S[kind]}</>
