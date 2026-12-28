import { useEffect, useRef, useState } from 'react'
import { useClarity } from '../clarity'
import { TONE } from './cutPaper'
import { worldOf } from './world'

/** CHANGING PAGE: two pairs of paper sheets slide in from the sides and meet, in the colours of the page you are going to. Its stage is waiting behind them, shut, and opens. */
export const SHUT = 0.56
export const turnPage = (go: () => void) => dispatchEvent(new CustomEvent('lal:turn', { detail: { go } }))
const edge = (dir: 1 | -1, seed: number) => { // a wavy edge down the middle of a 100 by 100 box
  let d = dir > 0 ? 'M-40 -2H50' : 'M140 -2H50'
  for (let i = 0; i <= 40; i++) { const y = -2 + i * 2.6; d += `L${(50 + 3.2 * Math.sin(i * 0.62 + seed) + 1.6 * Math.sin(i * 1.3 + seed * 2)).toFixed(2)} ${y.toFixed(2)}` }
  return d + (dir > 0 ? 'V102H-40Z' : 'V102H140Z')
}
export function Wings({ k }: { k: string }) {
  const { reduced } = useClarity()
  const was = useRef(k), [st, setSt] = useState<{ on: '' | 'in' | 'out'; w: string }>({ on: '', w: k })
  useEffect(() => {
    if (was.current === k) return
    was.current = k
    if (reduced) return
    setSt({ on: 'in', w: k })
    const at = performance.now()
    let done = 0
    // a page with a stage takes over at once, because the stage is shut in the same colour; Home has none, so the sheets open again themselves
    const gone = () => setSt((s) => ({ ...s, on: '' }))
    const stage = () => { clearTimeout(done); done = window.setTimeout(gone, Math.max(40, SHUT * 1000 + 120 - (performance.now() - at))) }
    const home = () => { clearTimeout(done); setSt((s) => ({ ...s, on: 'out' })); done = window.setTimeout(gone, 900) }
    addEventListener('lal:stage', stage, { once: true }); addEventListener('lal:home', home, { once: true })
    done = window.setTimeout(home, 3200)
    return () => { clearTimeout(done); removeEventListener('lal:stage', stage); removeEventListener('lal:home', home) }
  }, [k, reduced])
  // changing language turns the page over: the sheets close, the words change behind them, and they open again
  useEffect(() => {
    let a = 0, b = 0
    const turn = (e: Event) => { const go = (e as CustomEvent<{ go: () => void }>).detail.go; if (reduced) { go(); return } clearTimeout(a); clearTimeout(b); setSt({ on: 'in', w: was.current }); a = window.setTimeout(() => { go(); requestAnimationFrame(() => setSt((s) => ({ ...s, on: 'out' }))); b = window.setTimeout(() => setSt((s) => ({ ...s, on: '' })), 900) }, SHUT * 1000 + 30) }
    addEventListener('lal:turn', turn); return () => { removeEventListener('lal:turn', turn); clearTimeout(a); clearTimeout(b) }
  }, [reduced])
  if (!st.on) return null
  const t = TONE[worldOf(st.w)]
  return (
    <div className="wings" data-on={st.on} aria-hidden="true" dir="ltr">
      {[t[4], t[2], t[0]].map((c, i) => [1, -1].map((d) => <svg key={`${i}${d}`} className={`wing wing-${d > 0 ? 'l' : 'r'}`} style={{ ['--i' as string]: i }} viewBox="0 0 100 100" preserveAspectRatio="none"><path d={edge(d as 1, i * 1.9)} fill="#120906" opacity=".22" transform="translate(.7 .5)" /><path d={edge(d as 1, i * 1.9)} fill={c} /></svg>))}
    </div>
  )
}
