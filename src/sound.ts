import { heightOf } from './paint'

/** A year as music: one short note a day. Cleaner air is a higher, clearer note, on the same scale as the kites. A soft drum marks each new month. */
const SCALE = [0, 2, 4, 7, 9]
const pitch = (v: number) => { const k = Math.round((1 - heightOf(v)) * 16); return 110 * Math.pow(2, (SCALE[k % 5] + 12 * Math.floor(k / 5)) / 12) }
export function playYear(days: { v: number | null; first: boolean }[], onDay: (i: number) => void, onEnd: () => void) {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ac = new AC(), out = ac.createGain(), comp = ac.createDynamicsCompressor()
  out.gain.value = 0.55; out.connect(comp); comp.connect(ac.destination)
  const nb = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate), nd = nb.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length)
  const step = 1 / 22, t0 = ac.currentTime + 0.12
  let next = 0, shown = -1, dead = false, raf = 0
  const note = (i: number) => {
    const t = t0 + i * step, { v, first } = days[i]
    if (first) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.16); g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26); o.connect(g).connect(out); o.start(t); o.stop(t + 0.3) }
    if (v == null) return
    const h = heightOf(v), f = ac.createBiquadFilter(), g = ac.createGain(), o = ac.createOscillator()
    f.type = 'lowpass'; f.frequency.value = 500 + 4200 * (1 - h); o.type = 'triangle'; o.frequency.value = pitch(v)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2)
    o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 0.22)
    if (v > 125) { const s = ac.createBufferSource(), q = ac.createGain(), b = ac.createBiquadFilter(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = 420; q.gain.value = Math.min(0.22, (v - 125) / 900 + 0.05); s.connect(b); b.connect(q); q.connect(out); s.start(t); s.stop(t + 0.12) }
  }
  const stop = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); clearInterval(id); out.gain.linearRampToValueAtTime(0, ac.currentTime + 0.06); setTimeout(() => ac.close().catch(() => {}), 160) }
  const fill = () => { while (next < days.length && t0 + next * step < ac.currentTime + 0.35) note(next++) }
  const id = window.setInterval(fill, 80); fill()
  const look = () => {
    if (dead) return
    const i = Math.floor((ac.currentTime - t0) / step)
    if (i >= days.length) { stop(); onEnd(); return }
    if (i >= 0 && i !== shown) { shown = i; onDay(i) }
    raf = requestAnimationFrame(look)
  }
  raf = requestAnimationFrame(look)
  ac.resume().catch(() => {})
  return stop
}
