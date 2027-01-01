import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { SETTLE } from '../motion'
import { Icon } from './Bits'

/**
 * THE SMOKE SCREEN. Real-looking smoke rolls over the whole page. You wipe it with a finger or the mouse.
 *  - "intro": once per visit it covers the page, then lifts by itself in about three seconds.
 *  - "hold": opened from a district. Thickness follows that district's PM2.5, and it creeps back after you wipe.
 * It is a picture, not a measurement. The shader only runs while smoke is on screen, then it is removed.
 * Reduced motion: no intro, and "hold" is a still tint.
 */
export type SmokeReq = { mode: 'intro' | 'hold'; value?: number; title?: Bi; sub?: Bi }
export const openSmoke = (d: SmokeReq) => window.dispatchEvent(new CustomEvent('lal:smoke', { detail: d }))
export const coverFor = (v: number) => Math.min(0.94, Math.max(0.16, 0.2 + 0.47 * Math.log10(Math.max(v, 4) / 10)))

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t,k; uniform sampler2D w;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(1.62,1.18,-1.18,1.62)*p+7.3;a*=.5;}return v;}
void main(){
  vec2 u=gl_FragCoord.xy/r; vec2 p=vec2(u.x*r.x/r.y,u.y)*2.1;
  float up=t*.16;
  vec2 q=vec2(fbm(p+vec2(t*.04,-up)),fbm(p*1.1+vec2(5.2,1.3-up*.7)));
  float e=fbm(p*.9+3.2*q+vec2(1.7,-up*1.5));
  float f=fbm(p+2.4*vec2(e,q.x)-vec2(0.,up*.6));
  float wipe=texture2D(w,u).a;
  float a=smoothstep(0.,.46,f*1.15+(k-wipe*1.35)*1.42-1.);
  a*=1.-.10*u.y*(1.-k);
  float lit=clamp(f*1.25+.55*(q.y-.4)+.18*u.y,0.,1.);
  vec3 c=mix(vec3(.29,.265,.225),vec3(.845,.805,.715),smoothstep(.12,.95,lit));
  c=mix(c,vec3(.93,.80,.55),.22*smoothstep(.55,1.,e)*u.y);
  c+=(h(gl_FragCoord.xy+fract(t))-.5)/90.;
  gl_FragColor=vec4(c*a,a);
}`

function engine(canvas: HTMLCanvasElement) {
  const force = (window as unknown as { __lalForceGL?: boolean }).__lalForceGL
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, failIfMajorPerformanceCaveat: !force })
  if (!gl) return null
  const mk = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram()!
  gl.attachShader(pr, mk(gl.VERTEX_SHADER, VERT))
  gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(pr, 'p')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
  const u = { r: gl.getUniformLocation(pr, 'r'), t: gl.getUniformLocation(pr, 't'), k: gl.getUniformLocation(pr, 'k') }
  return {
    size(w: number, h: number) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(u.r, w, h) },
    mask(c: HTMLCanvasElement) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c) },
    draw(t: number, k: number) { gl.uniform1f(u.t, t); gl.uniform1f(u.k, k); gl.drawArrays(gl.TRIANGLES, 0, 3) },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

const seen = () => { try { return !!sessionStorage.getItem('lal-smoke') } catch { return false } }
const INTRO = 3.3

export function SmokeScreen() {
  const { reduced } = useClarity()
  const { l, t } = useLang()
  const [req, setReq] = useState<SmokeReq | null>(() => (typeof window !== 'undefined' && !matchMedia('(prefers-reduced-motion: reduce)').matches && !seen() ? { mode: 'intro' } : null))
  const [gl, setGl] = useState(true)
  const cv = useRef<HTMLCanvasElement>(null)
  const leaving = useRef(0)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const back = useRef<Element | null>(null)

  useEffect(() => {
    const on = (e: Event) => { back.current = document.activeElement; leaving.current = 0; setReq({ ...(e as CustomEvent<SmokeReq>).detail }) }
    window.addEventListener('lal:smoke', on)
    return () => window.removeEventListener('lal:smoke', on)
  }, [])

  const close = useCallback(() => {
    if (!leaving.current) leaving.current = performance.now()
    ;(back.current as HTMLElement | null)?.focus?.({ preventScroll: true })
    if (reduced || !cv.current || cv.current.style.display === 'none') setReq(null)
  }, [reduced])

  useEffect(() => {
    if (!req) return
    if (req.mode === 'hold') closeBtn.current?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [req, close])

  useEffect(() => {
    if (!req) return
    if (req.mode === 'intro') { try { sessionStorage.setItem('lal-smoke', '1') } catch { /* private mode */ } }
    if (reduced) { if (req.mode === 'intro') setReq(null); return }
    const canvas = cv.current!
    const g = engine(canvas)
    setGl(!!g)
    if (!g) {
      if (req.mode !== 'intro') return
      const id = setTimeout(() => setReq(null), 3000)
      return () => clearTimeout(id)
    }
    let scale = innerWidth < 700 ? 3 : 4
    const m = document.createElement('canvas')
    m.width = 160; m.height = Math.max(60, Math.round((160 * innerHeight) / innerWidth))
    if (m.height > 320) { m.height = 320; m.width = Math.round((320 * innerWidth) / innerHeight) }
    const c = m.getContext('2d')!
    const size = () => g.size(Math.max(48, Math.round(innerWidth / scale)), Math.max(48, Math.round(innerHeight / scale)))
    size(); g.mask(m)
    let px = -1, py = -1, dirty = false
    const rad = Math.max(m.width, m.height) * 0.085
    const dab = (x: number, y: number) => {
      const G = c.createRadialGradient(x, y, 0, x, y, rad)
      G.addColorStop(0, 'rgba(0,0,0,.5)'); G.addColorStop(0.5, 'rgba(0,0,0,.26)'); G.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = G; c.fillRect(x - rad, y - rad, rad * 2, rad * 2)
    }
    const move = (e: PointerEvent) => {
      const x = (e.clientX / innerWidth) * m.width, y = (e.clientY / innerHeight) * m.height
      if (px >= 0) { const d = Math.hypot(x - px, y - py), k = Math.min(24, Math.ceil(d / (rad * 0.3))); for (let i = 1; i <= k; i++) dab(px + ((x - px) * i) / k, py + ((y - py) * i) / k) } else dab(x, y)
      px = x; py = y; dirty = true
    }
    const up = () => { px = -1 }
    const t0 = performance.now()
    const cover = req.mode === 'hold' ? coverFor(req.value ?? 100) : 1.06
    let raf = 0, prev = t0, acc = 0, seenF = 0, slow = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = now - prev
      if (dt < 22) return
      prev = now
      acc += Math.min(dt, 80) / 1000
      if (++seenF <= 24 && dt > 60) slow++
      if (seenF === 24 && slow > 8) { scale *= 1.9; size() }
      const s = (now - t0) / 1000
      let k: number
      if (req.mode === 'intro') {
        const p = Math.min(1, Math.max(0, (s - 0.7) / (INTRO - 0.7)))
        k = cover * (1 - p * p * (3 - 2 * p))
      } else {
        const p = Math.min(1, s / 1.5)
        k = cover * (1 - Math.pow(1 - p, 3))
        // it creeps back over the part you wiped
        c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.022)'; c.fillRect(0, 0, m.width, m.height); c.globalCompositeOperation = 'source-over'
        dirty = true
      }
      if (leaving.current) k *= Math.max(0, 1 - (now - leaving.current) / 700)
      if (dirty) { g.mask(m); dirty = false }
      g.draw(12 + acc, k)
      canvas.parentElement?.setAttribute('data-lit', '1')
      if (k <= 0.004 && (s > 1 || leaving.current)) setReq(null)
    }
    raf = requestAnimationFrame(loop)
    const lost = (e: Event) => { e.preventDefault(); setReq(null) }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerup', up); addEventListener('pointercancel', up)
    addEventListener('resize', size)
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', size)
      canvas.removeEventListener('webglcontextlost', lost)
      leaving.current = 0
      g.end()
    }
  }, [req, reduced])

  const hold = req?.mode === 'hold'
  return (
    <AnimatePresence>
      {req && (
        <motion.div key={req.mode + (req.value ?? '') + (req.title?.en ?? '')} className="smoke" data-hold={hold} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} {...(hold ? { role: 'dialog', 'aria-modal': true, 'aria-label': l(req.title!) } : { 'aria-hidden': true })}>
          <canvas ref={cv} style={{ display: gl && !reduced ? undefined : 'none' }} />
          {!gl && !reduced && <div className="smoke-puffs" data-hold={hold} style={hold ? { opacity: coverFor(req.value ?? 100) } : undefined}>{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div>}
          {reduced && hold && <div className="smoke-still" style={{ opacity: coverFor(req.value ?? 100) }} />}
          {hold ? (
            <motion.div className="smoke-card" initial={{ opacity: 0, y: reduced ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduced ? 0 : 0.5, duration: 0.7, ease: SETTLE }}>
              <p className="display text-[clamp(1.5rem,5vw,2.1rem)]">{l(req.title!)}</p>
              {req.value != null && <p className="mt-1 flex items-end gap-2" dir="ltr"><span className="num text-[clamp(3.6rem,14vw,6rem)]">{Math.round(req.value)}</span><span className="mono mb-2 !normal-case">µg/m³</span></p>}
              {req.sub && <p className="text-[0.98rem]">{l(req.sub)}</p>}
              <p className="mt-2 text-[0.92rem] opacity-85">{gl && !reduced ? l({ en: 'Wipe the screen. It creeps back. This is a picture of the number, not a photo of the place.', ur: 'اسکرین کو صاف کریں، دھواں پھر لوٹ آتا ہے۔ یہ عدد کی تصویر ہے، جگہ کی تصویر نہیں۔' }) : l({ en: 'This is a picture of the number, not a photo of the place.', ur: 'یہ عدد کی تصویر ہے، جگہ کی تصویر نہیں۔' })}</p>
              <button ref={closeBtn} className="btn mt-4" onClick={close}><Icon name="cross" size={18} /><span>{l({ en: 'Clear the air', ur: 'ہوا صاف کریں' })}</span></button>
            </motion.div>
          ) : (
            <motion.p className="smoke-hint display" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 2.2, times: [0, 0.2, 0.62, 1] }}>{l({ en: 'Wipe the smoke away', ur: 'دھواں ہٹائیں' })}<span className="sr-only">{t('site.name')}</span></motion.p>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
