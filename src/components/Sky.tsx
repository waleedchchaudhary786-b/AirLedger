import { useEffect, useRef } from 'react'
import { useClarity } from '../clarity'
import { makeTexture, paintOn } from '../painter'

/**
 * THE SKY is painted in the background, then only faded and moved: a clear morning, clouds that drift, and the same sky in smog.
 * The smog layer follows the page (clarity) or, on Home, the month the reader is touching (veil). It is a picture, never a reading.
 */
export function Sky() {
  const a = useRef<HTMLCanvasElement>(null), b = useRef<HTMLCanvasElement>(null), c = useRef<HTMLCanvasElement>(null)
  const { clarity, veil } = useClarity()
  useEffect(() => {
    let was = -1
    const put = () => { const o = Math.max(0.5 * (1 - clarity.get()), veil.get()); if (Math.abs(o - was) < 0.035 && o > 0.012) return; was = o; if (c.current) { c.current.style.opacity = o.toFixed(3); c.current.style.visibility = o < 0.012 ? 'hidden' : 'visible' } }
    put()
    const off = [clarity.on('change', put), veil.on('change', put)]
    return () => off.forEach((f) => f())
  }, [clarity, veil])
  useEffect(() => {
    let w = 0, d = 0, dead = false
    const paint = async () => {
      if (innerWidth === w || dead) return
      w = innerWidth
      // a phone gets its clouds baked into the sky: one full-screen layer less to blend
      const small = w < 700, h = Math.min(1400, Math.max(innerHeight, small ? Math.min(screen.height, 1000) : 0))
      if (a.current) await paintOn(a.current, { kind: small ? 'baked' : 'clear', w, h })
      if (dead) return
      a.current?.classList.add('in')
      if (b.current) { b.current.style.display = small ? 'none' : ''; if (!small) { await paintOn(b.current, { kind: 'clouds', w: Math.round(w * 1.1), h }); b.current?.classList.add('in') } }
      if (c.current && !dead) await paintOn(c.current, { kind: 'smog', w, h })
    }
    paint().then(makeTexture)
    const on = () => { clearTimeout(d); d = window.setTimeout(paint, 260) }
    addEventListener('resize', on)
    return () => { dead = true; removeEventListener('resize', on); clearTimeout(d) }
  }, [])
  return <div className="sky" aria-hidden="true"><canvas ref={a} /><canvas ref={b} className="sky-clouds" /><canvas ref={c} className="sky-smog" /></div>
}
