import { useEffect, useMemo, useRef } from 'react'
import type { MotionValue } from 'framer-motion'
import { useClarity } from '../clarity'
import { SHADE, dome, flower, puff, shape, tree } from './cutPaper'

/**
 * THE CITY AND ITS SKY, cut from paper: rings of paper round the sun or the moon, drifting clouds, and three rows of rooftops with real
 * distance between them. On Home three sheets of smoke rise between the rows with the month you touch. They are a picture, never a reading.
 */
const rnd = (s: number) => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296
type Ink = { wall: string[]; dark: string; trim: string; lit: string; leaf: string }
const arch = (x: number, y: number, w: number, h: number, c: string) => `<path d="M${x} ${y + h}V${y + h * 0.42}C${x} ${y + h * 0.16} ${x + w * 0.36} ${y + h * 0.16} ${x + w / 2} ${y}C${x + w * 0.64} ${y + h * 0.16} ${x + w} ${y + h * 0.16} ${x + w} ${y + h * 0.42}V${y + h}Z" fill="${c}"/>`
/** One row of rooftops in a box 1600 wide, standing on `base`. */
function row(seed: number, base: number, lo: number, hi: number, wide: number, k: Ink, extra = '') {
  const r = rnd(seed); r(); r()
  let x = -30, s = '', back = '', i = 0
  while (x < 1640) {
    const w = wide * (0.72 + r() * 0.75), h = lo + r() * (hi - lo), y = base - h, c = k.wall[i % k.wall.length], q = r()
    if (q > 0.86) back += tree(x + w * 0.5, base, h * 1.05 + 26, k.leaf)
    s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(h + 60).toFixed(1)}" fill="${c}"/><rect x="${(x + w * 0.62).toFixed(1)}" y="${y.toFixed(1)}" width="${(w * 0.38).toFixed(1)}" height="${(h + 60).toFixed(1)}" ${SHADE}/>`
    if (q < 0.34) { const n = Math.max(3, Math.round(w / 15)), m = w / n; for (let j = 0; j < n; j++) s += shape(`M${(x + j * m + 1.5).toFixed(1)} ${y + 1}V${y - 6}Q${(x + (j + 0.5) * m).toFixed(1)} ${y - 13} ${(x + (j + 1) * m - 1.5).toFixed(1)} ${y - 6}V${y + 1}Z`, c) } // a scalloped parapet
    else s += `<rect x="${(x - 3).toFixed(1)}" y="${(y - 5).toFixed(1)}" width="${(w + 6).toFixed(1)}" height="7" fill="${k.trim}"/>`
    if (q > 0.34 && q < 0.5) s += dome(x + w * 0.5, y - 4, Math.min(22, w * 0.34), k.trim) // a dome
    else if (q >= 0.5 && q < 0.62) s += `<path d="M${x + w * 0.3} ${y - 4}V${y - 14}M${x + w * 0.3 + 18} ${y - 4}V${y - 14}" stroke="${k.dark}" stroke-width="3"/><rect x="${x + w * 0.3 - 5}" y="${y - 34}" width="28" height="21" rx="5" fill="${k.trim}"/><rect x="${x + w * 0.3 + 9}" y="${y - 34}" width="14" height="21" rx="5" ${SHADE}/>` // a water tank
    else if (q >= 0.62 && q < 0.74) { const m = x + w * 0.5; s += `<rect x="${m - 6}" y="${y - 74}" width="12" height="76" fill="${c}"/><rect x="${m}" y="${y - 74}" width="6" height="76" ${SHADE}/><rect x="${m - 10}" y="${y - 46}" width="20" height="5" fill="${k.trim}"/><rect x="${m - 10}" y="${y - 76}" width="20" height="5" fill="${k.trim}"/>${dome(m, y - 76, 8, k.trim)}` } // a minaret
    else if (q >= 0.74 && q < 0.86) { const a = x + w * 0.14, b = x + w * 0.86; s += `<path d="M${a} ${y - 4}V${y - 26}M${b} ${y - 4}V${y - 26}" stroke="${k.dark}" stroke-width="2.5"/><path d="M${a} ${y - 24}Q${(a + b) / 2} ${y - 15} ${b} ${y - 24}" fill="none" stroke="${k.dark}" stroke-width="1.4"/>${['#c9403c', k.trim, '#e7a03c', '#2f8f83'].map((f, j) => { const p = 0.16 + j * 0.2, X = a + (b - a) * p, Y = y - 24 + 18 * p * (1 - p) * 2; return `<path d="M${X - 5} ${Y}H${X + 6}V${Y + 13}H${X - 5}Z" fill="${f}"/>` }).join('')}` } // washing on the line
    const cols = Math.max(1, Math.floor(w / 26)), g = w / cols
    for (let j = 0; j < cols; j++) for (let f = 0; f < Math.min(2, Math.floor(h / 42)); f++) { const lit = r() > 0.42; s += arch(x + g * (j + 0.5) - 5.5, y + 12 + f * 34, 11, 19, lit ? k.lit : k.dark) }
    x += w + (r() > 0.7 ? 4 : 0); i++
  }
  return back + s + extra
}
/** A great mosque for the middle row, standing on 330 with its centre at 800. */
const mosque = (a: string, b: string, trim: string, dark: string) => { const m = (x: number, h: number) => `<rect x="${x - 9}" y="${330 - h}" width="18" height="${h}" fill="${a}"/><rect x="${x}" y="${330 - h}" width="9" height="${h}" ${SHADE}/><rect x="${x - 14}" y="${330 - h * 0.62}" width="28" height="6" fill="${trim}"/><rect x="${x - 14}" y="${330 - h}" width="28" height="6" fill="${trim}"/>${dome(x, 330 - h, 12, trim)}`; return `${m(610, 236)}${m(990, 236)}<rect x="650" y="206" width="300" height="140" fill="${b}"/>${dome(708, 206, 34, trim)}${dome(892, 206, 34, trim)}<rect x="738" y="176" width="124" height="170" fill="${a}"/><rect x="800" y="176" width="62" height="170" ${SHADE}/>${dome(800, 176, 50, trim)}${arch(768, 204, 64, 110, dark)}${[672, 706, 866, 900].map((x) => arch(x, 236, 24, 60, dark)).join('')}` }

const DAY = {
  sky: ['#79aa9c', '#94bda5', '#b5d0ae', '#dcdcb2', '#f3e0ae', '#fbe9bd'], orb: '#efa04e', cloud: ['#fff8e8', '#f4ead0'],
  far: { wall: ['#dfa181', '#e5ad8a', '#d99676'], dark: '#b9715a', trim: '#f1cfa6', lit: '#c98067', leaf: '#8fae86' }, mid: { wall: ['#c2684a', '#cd7a54', '#b65d44'], dark: '#7a3226', trim: '#f6e3bf', lit: '#ffd58a', leaf: '#4f8160' }, near: { wall: ['#1d4038', '#23493f', '#193a33'], dark: '#0f2822', trim: '#2f5b4e', lit: '#f7bd6a', leaf: '#143029' },
}
const NIGHT = {
  sky: ['#152c38', '#1b3745', '#234553', '#2d5562', '#3d6870', '#52808a'], orb: '#fbeecb', cloud: ['#38616b', '#2d515c'],
  far: { wall: ['#39616b', '#41697a', '#335964'], dark: '#284954', trim: '#4f7d85', lit: '#6d98a0', leaf: '#2d5358' }, mid: { wall: ['#29495a', '#305266', '#24414f'], dark: '#1a313e', trim: '#46707e', lit: '#f7bd6a', leaf: '#1f3f42' }, near: { wall: ['#112631', '#152d39', '#0f222c'], dark: '#0b1920', trim: '#20414f', lit: '#ffcf7d', leaf: '#0d2224' },
}
const blob = (R: number, waves: number, deep: number, turn: number) => { let d = ''; for (let i = 0; i <= 120; i++) { const o = (i / 120) * 2 * Math.PI, q = R * (1 + deep * Math.cos(waves * o + turn)); d += `${i ? 'L' : 'M'}${(q * Math.sin(o)).toFixed(1)} ${(-q * Math.cos(o)).toFixed(1)}` } return d + 'Z' }
const wave = (y: number, a: number, s: number) => { let d = `M-100 ${y}`; for (let x = 0, i = 0; x <= 1700; x += 100, i++) d += `S${x - 50} ${(y + a * Math.sin(i * 1.7 + s)).toFixed(1)} ${x} ${(y + a * 0.7 * Math.sin(i * 2.3 + s + 1)).toFixed(1)}`; return d + 'V1400H-100Z' }
const SMOG: [string, number, number][] = [['#c4b08b', 26, 0.4], ['#a28b67', 22, 2.1], ['#7f6a4e', 18, 4.4]]

export function PaperSky({ mode = 'day', veil, lift, className = '' }: { mode?: 'day' | 'night'; veil?: MotionValue<number>; lift?: MotionValue<number>; className?: string }) {
  const { reduced, calm } = useClarity()
  const box = useRef<HTMLDivElement>(null), ls = useRef<(HTMLElement | null)[]>([]), sm = useRef<(SVGSVGElement | null)[]>([]), orb = useRef<HTMLDivElement>(null)
  const p = mode === 'day' ? DAY : NIGHT
  const art = useMemo(() => ({ far: row(11, 330, 60, 150, 74, p.far), mid: row(29, 330, 40, 104, 92, p.mid, mosque(p.mid.wall[0], p.mid.wall[1], p.mid.trim, p.mid.dark)), near: row(mode === 'day' ? 57 : 71, 330, 16, 78, 120, p.near) + `<rect x="-60" y="318" width="1720" height="400" fill="${p.near.wall[0]}"/>` }), [p, mode])
  // each row slides a little less than the page as you scroll, and leans away from the pointer
  useEffect(() => {
    if (reduced || calm) { ls.current.forEach((l) => l && (l.style.transform = '')); return }
    const el = box.current!
    let raf = 0, tx = 0, px = 0, on = true
    const D = [[-5, 0.02], [-9, 0.1], [-15, 0.07], [-24, 0.03]]
    const put = () => { raf = 0; px += (tx - px) * 0.08; const s = mode === 'day' && !lift ? Math.min(innerHeight, scrollY) : 0; ls.current.forEach((l, i) => { if (l) l.style.transform = `translate3d(${(px * D[i][0]).toFixed(2)}px,${(s * D[i][1]).toFixed(1)}px,0)` }); if (Math.abs(tx - px) > 0.004) go() }
    const go = () => { if (!raf && on) raf = requestAnimationFrame(put) }
    const mv = (e: PointerEvent) => { if (e.pointerType === 'mouse') { tx = (e.clientX / innerWidth - 0.5) * 2; go() } }
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; el.dataset.run = on ? '1' : '0'; go() }); io.observe(el)
    addEventListener('pointermove', mv, { passive: true }); addEventListener('scroll', go, { passive: true })
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', mv); removeEventListener('scroll', go) }
  }, [reduced, calm, mode, lift])
  useEffect(() => {
    if (!veil) return
    const put = (v: number) => sm.current.forEach((s, i) => { if (s) s.style.transform = `translate3d(0,${(100 - Math.max(0, v * 1.16 - i * 0.05) * [50, 39, 27][i]).toFixed(1)}%,0)` })
    put(veil.get()); return veil.on('change', put)
  }, [veil])
  useEffect(() => {
    if (!lift || reduced) return
    const put = (v: number) => { if (orb.current) orb.current.style.transform = `translate3d(0,${((1 - v) * 46).toFixed(1)}%,0)` }
    put(lift.get()); return lift.on('change', put)
  }, [lift, reduced])
  const smoke = (i: number) => veil && <svg ref={(e) => { sm.current[i] = e }} className="ps-smog" viewBox="0 0 1600 900" preserveAspectRatio="none"><path d={wave(40, SMOG[i][1], SMOG[i][2])} fill="#120906" opacity=".14" transform="translate(0 -12)" /><path d={wave(40, SMOG[i][1], SMOG[i][2])} fill={SMOG[i][0]} /></svg>
  const city = (i: number, h: string) => <div ref={(e) => { ls.current[i] = e }} className={`ps-row ps-r${i}`}><svg viewBox="0 0 1600 400" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={{ __html: h }} /></div>
  return (
    <div ref={box} className={`ps ${className}`} data-mode={mode} data-run="1" style={{ background: p.sky[0] }} aria-hidden="true" dir="ltr">
      <div className="ps-orb" ref={orb}><div ref={(e) => { ls.current[0] = e }}><svg viewBox="-900 -900 1800 1800">
        {[860, 660, 490, 350, 230].map((R, i) => <g key={R} className="ps-ring" style={{ ['--i' as string]: i }}><path d={blob(R, 9 + i, 0.035, i * 1.3)} fill="#120906" opacity=".1" transform="translate(6 12)" /><path d={blob(R, 9 + i, 0.035, i * 1.3)} fill={p.sky[i + 1]} /></g>)}
        <circle r="122" cx="4" cy="8" fill="#120906" opacity=".14" /><circle r="122" fill={p.orb} />
        {mode === 'night' && <g fill="#e5d3a4"><circle cx="-36" cy="-30" r="22" /><circle cx="34" cy="26" r="30" /><circle cx="26" cy="-52" r="11" /></g>}
      </svg></div></div>
      {mode === 'night' && Array.from({ length: 14 }, (_, i) => <svg key={i} className="ps-star" viewBox="-6 -6 12 12" style={{ left: `${(i * 263 + 40) % 97}%`, top: `${4 + ((i * 37) % 38)}%`, width: 9 + (i % 3) * 5, ['--i' as string]: i % 7 }} dangerouslySetInnerHTML={{ __html: flower(0, 0, 2.6, '#fbeecb') }} />)}
      {[0, 1, 2].map((i) => <svg key={i} className={`ps-cloud ps-c${i}`} viewBox="-90 -60 180 90" dangerouslySetInnerHTML={{ __html: `<g transform="translate(3 6)" opacity=".13">${puff(0, 0, 34, '#120906')}</g>${puff(0, 0, 34, p.cloud[0])}${puff(26, 8, 20, p.cloud[1])}` }} />)}
      {city(1, art.far)}{smoke(0)}{city(2, art.mid)}{smoke(1)}{smoke(2)}{city(3, art.near)}
    </div>
  )
}
