import { Bird, crisp, FEET, REST, SPAN, type Pose } from './Bird'
import type { Look } from './look'
import { view, type Place } from './perches'

/**
 * HOW HE MOVES. One loop, on every frame the screen shows (60, 90, 120 or more), and only while something is moving.
 * Nothing is ever set straight to a new position: his body follows springs, and his wings are eased from one action into the next,
 * so there is no single frame where he jumps. If a device cannot keep up, his picture gets a little softer. His motion is never cut.
 */
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), sat = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t) }
/** The share of a distance covered in dt at this rate. The same at any frame rate. */
const toward = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)
const facing = (f: number) => -Math.PI / 2 + f * (Math.PI / 2 - 0.55)

export type Act = '' | 'look' | 'coo' | 'peck' | 'glad' | 'puzzled' | 'stretch' | 'turn' | 'think' | 'watch' | 'blink' | 'preen' | 'settle'
/** seconds */
const LASTS: Record<Exclude<Act, ''>, number> = { look: 1.5, coo: 1.7, peck: 1.5, glad: 1.5, puzzled: 1.6, stretch: 1.9, turn: 0.8, think: 6, watch: 1e9, blink: 0.2, preen: 2.4, settle: 0.9 }
/** Springs, in cycles a second. */
const SPRING: Partial<Record<keyof Pose, number>> = { yaw: 1.5, pitch: 2, roll: 1.7, open: 3.2, fan: 2.2, tuck: 1.8, size: 1.1, lean: 3, puff: 2, soot: 0.7, squash: 4.2, hy: 4.2, hp: 3.8, hr: 3.6, hx: 4.4, blink: 5, gx: 5, gy: 5, gl: 5 }
const SPRUNG = Object.keys(SPRING) as (keyof Pose)[], WING = ['flap', 'tip', 'sweep', 'twist', 'hand'] as const
const IDLE: Act[] = ['look', 'blink', 'preen', 'look', 'peck', 'blink', 'coo', 'look', 'turn', 'stretch']

export class Life {
  x = 0; y = 0; vx = 0; vy = 0
  mode: 'stand' | 'air' | 'held' | 'fall' = 'stand'
  place: Place | null = null
  pose: Pose = { ...REST }
  look: Look; mask = false; soot = 0
  /** reduced motion or calm: he changes place without moving */
  still = false
  /** css px per unit of his own size */
  unit = 42
  onland: (p: Place | null) => void = () => {}
  onleave: (x: number, y: number) => void = () => {}
  private el: HTMLElement; private bird: Bird
  private base: Act = ''; private act: Act = ''; private t = 0; private t0 = 0; private face = 1; private side = 1; private n = 0
  private raf = 0; private last = 0; private alive = true; private idle = 0
  private speed: Partial<Record<keyof Pose, number>> = {}
  private doing = ''; private since0 = 0
  private phase = 0; private bob = 0; private ox = 0; private oy = 0; private air = 0; private far = 1; private arc = 1; private trips = 0; private tumble = false; private held = { x: 0, y: 0 }
  private late = 0; private seen = 0; private cut = 0; private gap = 0
  private shown = ''; private docY = 0
  private eye: { x: number; y: number; until: number } | null = null; private lapse = 0; private gazeSide = 1; private since = 0

  constructor(el: HTMLElement, canvas: HTMLCanvasElement, look: Look) { this.el = el; this.look = look; this.bird = new Bird(canvas); canvas.addEventListener('again', this.again); this.rest() }
  private again = () => this.wake()
  fit(unit: number) {
    this.unit = unit; const w = SPAN * unit, s = this.bird.canvas.style
    s.width = s.height = w + 'px'; s.left = -w / 2 + 'px'; s.top = -w * (1 - FEET) + 'px'
    this.sharp(); this.wake()
  }
  /** How finely he is drawn. In the air nobody can count his feathers, so there he is drawn a little coarser, which keeps his wings on time. */
  private sharp() { this.bird.size(Math.round(SPAN * this.unit * Math.min([2, 1.5, 1][this.cut], devicePixelRatio || 1, this.mode === 'stand' ? 2 : 1.35))) }
  end() { this.alive = false; cancelAnimationFrame(this.raf); clearTimeout(this.idle); clearTimeout(this.lapse); this.bird.canvas.removeEventListener('again', this.again); this.bird.end() }
  wake() { if (!this.raf && this.alive) { this.last = 0; this.raf = requestAnimationFrame(this.tick) } }

  /* ------------------------------ what he is told ------------------------------ */
  go(p: Place, now = false) {
    const at = p.at(); if (!at) return
    this.place = p; if (this.mode === 'held' || this.mode === 'fall') return
    if (now || this.still) {
      this.x = at.x; this.y = at.y; this.vx = this.vy = 0; this.mode = 'stand'; this.bob = this.ox = this.oy = 0; if (p.face) this.face = p.face
      this.speed = {}; this.pose = { ...REST, yaw: facing(this.face * (p.front ? 0.34 : 1)), soot: this.pose.soot }; this.put(); this.wake(); this.onland(p); return
    }
    const d = Math.hypot(at.x - this.x, at.y - this.y)
    if (d < 5 && this.mode === 'stand') { this.x = at.x; this.y = at.y; this.put(); return }
    if (this.mode === 'stand') {
      this.air = 0; this.vx = this.vy = 0; this.phase = 0; this.trips++; this.arc = [1.15, 1.5, 0.8][this.trips % 3]; this.tumble = d > 380 && this.trips % 4 === 3
      if (d > 160) this.onleave(this.x, this.y)
    }
    this.mode = 'air'; this.act = ''; this.far = Math.max(120, d); this.put(); this.wake()
  }
  do(a: Act) { this.act = a; this.t0 = this.t; if (a === 'look' || a === 'preen') this.side = -this.side; if (a === 'turn') this.face = -this.face; this.wake() }
  watch(on: boolean) { this.base = on ? 'watch' : ''; this.wake() }
  free() { this.mode = 'stand' }
  grab() { this.mode = 'held'; this.vx = this.vy = 0; this.bob = 0; this.held = { x: this.x, y: this.y }; this.put(); this.wake() }
  drag(x: number, y: number) { this.held = { x, y }; this.wake() }
  drop() { this.mode = 'fall'; this.air = 0; this.vx = clamp(this.vx, -1500, 1500); this.vy = clamp(this.vy, -1500, 900); this.wake() }
  /** Look at a point of the window for a while. */
  lookAt(x: number, y: number, s = 5) {
    if (!this.eye) { this.gazeSide = this.face; this.since = this.t }
    this.eye = { x, y, until: performance.now() + s * 1000 }
    if (this.act === 'look' || this.act === 'preen' || this.act === 'turn' || this.act === 'peck') this.act = ''
    clearTimeout(this.lapse); this.lapse = window.setTimeout(() => { this.eye = null; this.wake() }, s * 1000); this.wake()
  }
  /** Left alone, he finds something to do every few seconds. */
  private rest() {
    clearTimeout(this.idle)
    this.idle = window.setTimeout(() => {
      if (!document.hidden && !this.still && this.mode === 'stand' && !this.act) { const L: Act[] = this.eye ? ['blink'] : this.base ? ['blink', 'look'] : IDLE; this.do(L[this.n++ % L.length]) }
      this.rest()
    }, 2600 + ((this.n * 977) % 2400))
  }

  /* ------------------------------ one frame ------------------------------ */
  /** Standing on the page he is part of it and scrolls with it, with no work done here. In the air he belongs to the window. */
  private put() {
    const page = this.mode === 'stand' && !!this.place?.page, x = this.x + this.ox, y = this.y + this.oy - this.bob, key = `${page}|${x.toFixed(1)}|${y.toFixed(1)}`
    if (key === this.shown) return
    this.shown = page ? 'page' : key; const s = this.el.style
    s.position = page ? 'absolute' : 'fixed'; s.transform = `translate3d(${x.toFixed(2)}px, ${(y + (page ? view.top : 0)).toFixed(2)}px, 0)`
    if (this.el.dataset.mode !== this.mode) this.el.dataset.mode = this.mode
    if (page) this.docY = this.y + view.top
  }
  sync() { if (this.mode === 'stand' && this.place?.page) this.y = this.docY - view.top }
  private tick = (now: number) => {
    this.raf = 0; if (!this.alive) return
    const gap = this.last ? now - this.last : 8, dt = Math.min(0.034, gap / 1000); this.last = now
    // a device that cannot hold its own pace gets a smaller picture to paint, never fewer frames
    if (gap < 250 && this.mode !== 'stand') {
      this.gap = this.gap ? Math.min(this.gap + 0.05, gap) : gap; this.late += ((gap > Math.max(20, this.gap * 1.6) ? 1 : 0) - this.late) * 0.05
      if (++this.seen > 50 && this.late > 0.4 && this.cut < 2) { this.cut++; this.seen = 0; this.late = 0; this.fit(this.unit) }
    }
    this.t += dt
    const p = this.pose, to: Pose = { ...REST, yaw: facing(this.face * (this.place?.front && this.mode === 'stand' ? 0.34 : 1)), soot: this.soot }, flying = this.mode !== 'stand'
    if (flying) { this.ox = this.oy = 0; this.move(dt, to) } else { const k = Math.exp(-14 * dt); this.bob *= k; this.ox *= k; this.oy *= k; if (Math.abs(this.bob) + Math.abs(this.ox) + Math.abs(this.oy) < 0.1) this.bob = this.ox = this.oy = 0; this.stand(to) }
    this.follow(to)
    if (!flying) { to.yaw = crisp(to.yaw); to.hy = crisp(to.yaw + to.hy) - to.yaw }
    let busy = this.bob + Math.abs(this.ox) + Math.abs(this.oy) > 0
    const steps = Math.max(1, Math.ceil(dt / 0.009)), h = dt / steps
    for (const k of SPRUNG) {
      if (this.still) { p[k] = to[k]; continue }
      const w = SPRING[k]! * 6.283 * (!flying && (k === 'open' || k === 'yaw' || k === 'pitch') ? 0.85 : 1), z = k === 'squash' ? 0.42 : k === 'open' || k === 'fan' ? 0.8 : 1
      let x = p[k], v = this.speed[k] ?? 0
      for (let i = 0; i < steps; i++) { v += (w * w * (to[k] - x) - 2 * z * w * v) * h; x += v * h }
      if (Math.abs(v) > 0.012 || Math.abs(to[k] - x) > 0.0015) busy = true; else { x = to[k]; v = 0 }
      p[k] = x; this.speed[k] = v
    }
    // The wings are led by the action itself. When the action changes, they are eased over to the new one instead of cutting to it.
    const doing = flying ? `${this.mode}${this.stage}` : `stand${this.act}`
    if (doing !== this.doing) { this.doing = doing; this.since0 = this.t }
    const own = sat((this.t - this.since0) / 0.16), lead = this.still || (flying && own >= 1) ? 1 : toward(flying ? 16 + 220 * own * own : 13, dt)
    for (const k of WING) { const off = to[k] - p[k]; if (Math.abs(off) < 0.002) p[k] = to[k]; else { p[k] += off * lead; if (!flying) busy = true } }
    p.flip = to.flip
    this.sharp(); this.bird.draw(p, this.look, this.mask); this.put()
    if (flying || busy) this.raf = requestAnimationFrame(this.tick)
    else if (this.act) { if (this.t - this.t0 >= LASTS[this.act]) this.act = ''; this.raf = requestAnimationFrame(this.tick) }
  }

  private stand(e: Pose) {
    if (this.act && this.t - this.t0 > LASTS[this.act]) this.act = ''
    const t = this.t - this.t0, sin = Math.sin
    switch (this.act || this.base) {
      case 'look': e.hy = this.side * (t < 0.75 ? 0.8 : -0.5); e.hr = t < 0.75 ? 0 : 0.28; e.hp = t < 0.75 ? 0.05 : -0.08; e.blink = t > 0.68 && t < 0.8 ? 1 : 0; break
      case 'blink': e.blink = t < 0.1 ? 1 : 0; break
      case 'coo': e.puff = 1; e.hp = -0.34 + 0.24 * sin(t * 12); e.hx = -0.03; e.blink = 0.66; e.fan = 0.45; e.lean = -0.14 + 0.05 * sin(t * 12); break
      case 'peck': { const q = (t * 1.55) % 1; e.lean = -0.95; e.hp = q < 0.45 ? -0.75 : -0.35; e.hx = q < 0.45 ? 0.1 : 0; e.fan = 0.1; if (t > 1.2) e.lean = e.hp = e.hx = 0; break }
      case 'preen': { const on = t < 2.05, nib = t > 0.45 && t < 1.9 ? sin(t * 26) : 0; e.hy = on ? this.side * 1.45 : 0; e.hp = on ? -0.62 + 0.09 * nib : 0; e.hr = on ? this.side * 0.35 : 0; e.open = on ? 0.06 : 0; e.puff = on ? 0.5 : 0; e.blink = on && t > 0.3 ? 0.6 : 0; e.flap = 0.1; break }
      case 'glad': e.blink = 1; e.puff = 0.85; e.hr = 0.3 * sin(t * 7); e.hp = 0.12; e.roll = 0.05 * sin(t * 7); break
      case 'puzzled': e.hr = 0.75; e.hy = 0.25; e.hp = 0.06; break
      case 'stretch': { const on = t < 1.35; e.open = on ? 1 : 0; e.flap = on ? 0.75 + 0.1 * sin(t * 9) : 0.2; e.tip = 0.25; e.sweep = 0.12; e.fan = on ? 1 : 0.2; e.pitch = on ? 0.14 : 0; e.hp = on ? 0.16 : 0; e.puff = on ? 0.3 : 0; e.blink = on && t > 0.4 ? 0.5 : 0; break }
      case 'settle': e.open = t < 0.16 ? 0.55 : t < 0.3 ? 0.12 : t < 0.44 ? 0.3 : 0; e.flap = 0.4; e.fan = t < 0.35 ? 0.8 : t < 0.5 ? 0.15 : t < 0.62 ? 0.4 : 0; e.hx = t > 0.28 && t < 0.44 ? 0.07 : 0; e.puff = t > 0.45 && t < 0.7 ? 0.4 : 0; break
      case 'think': e.hr = 0.42 * Math.sign(sin(t * 4.2)); e.hy = 0.2 * Math.sign(sin(t * 4.2)); e.hp = -0.05; break
      case 'watch': e.hp = -0.42; e.hy = -0.35 * this.face; e.hr = -0.12; e.hx = 0.05; break
    }
  }

  /** Head and eyes to the pointer. If it stays behind him he turns round. */
  private follow(e: Pose) {
    const eye = this.eye; if (!eye || this.still || performance.now() > eye.until) return
    const feet = this.mode === 'stand' && this.place?.page ? this.docY - view.top : this.y, u = this.unit, dx = (eye.x - this.x) / u, dy = (feet - 2.15 * u - eye.y) / u, d = Math.hypot(dx, dy), Z = 2.4, standing = this.mode === 'stand'
    const much = this.act === 'coo' || this.act === 'glad' || this.act === 'think' ? 0.4 : this.act && this.act !== 'blink' ? 0 : 1
    if (standing && much) {
      if (Math.abs(dx) > 0.55 && Math.sign(dx) !== this.gazeSide) { this.gazeSide = Math.sign(dx); this.since = this.t }
      if (this.gazeSide !== this.face && this.t - this.since > 0.45 && !this.place?.front && this.act !== 'coo') this.face = this.gazeSide
      const s = much < 1 || this.place?.front ? this.face : this.gazeSide, yaw = -Math.PI / 2 + s * (0.62 + 0.5 * sat(Math.abs(dx) / 7))
      e.hy += (clamp(yaw - this.pose.yaw, -1.7, 1.7) - e.hy) * much; e.hp += (clamp(Math.atan2(dy, Math.hypot(dx, Z)) * 0.75, -0.62, 0.5) - e.hp) * much; e.hr += clamp(-dx * 0.02, -0.12, 0.12) * much
    }
    const yaw = this.pose.yaw + this.pose.hy, D = Math.sqrt(d * d + Z * Z), gx = (dx * Math.cos(yaw) - Z * Math.sin(yaw)) / D, gy = dy / D - this.pose.hp * 0.8, m = Math.max(1, Math.hypot(gx, gy))
    e.gl = clamp(((dx * Math.sin(yaw) + Z * Math.cos(yaw)) / D) * 1.6, -1, 1); e.gx = clamp(gx * 1.25, -1, 1) / m; e.gy = clamp(gy * 1.6, -1, 1) / m
  }

  /** Names the part of a flight he is in, so that the wings know when to change over. */
  private stage = ''
  private move(dt: number, e: Pose) {
    this.air += dt; this.stage = ''
    if (this.mode === 'held') {
      const vx = (this.held.x - this.x) / dt, vy = (this.held.y - this.y) / dt
      this.vx += (vx - this.vx) * toward(18, dt); this.vy += (vy - this.vy) * toward(18, dt); this.x = this.held.x; this.y = this.held.y
      this.beat(dt, e, 6.4, 0.62); this.bob = 0; e.open = 0.95; e.tuck = 0.45; e.fan = 0.8; e.roll = clamp(this.vx * 0.0011, -0.7, 0.7); e.pitch = clamp(-this.vy * 6e-4, -0.4, 0.4); e.yaw = -Math.PI / 2 + clamp(this.vx * 0.0014, -0.9, 0.9) + this.face * 0.3; e.size = 1.12
      return
    }
    if (this.mode === 'fall') {
      const W = view.W, r = this.unit * 1.1
      this.vy += 1500 * dt; if (this.vy > 170) this.vy += (170 - this.vy) * toward(9, dt); this.vx *= Math.exp(-1.5 * dt); this.x += this.vx * dt; this.y += this.vy * dt
      if (this.x < r) { this.x = r; this.vx = Math.abs(this.vx) * 0.6 } if (this.x > W - r) { this.x = W - r; this.vx = -Math.abs(this.vx) * 0.6 } if (this.y < 120) { this.y = 120; this.vy = Math.abs(this.vy) * 0.3 }
      if (this.y >= view.H) { this.y = view.H; this.mode = 'stand'; this.place = null; this.touch(); this.onland(null); return }
      this.beat(dt, e, 6.2, 0.7); e.open = 1; e.fan = 0.9; e.tuck = 0.2; e.pitch = 0.3; e.hp = -0.2; e.roll = clamp(this.vx * 9e-4, -0.6, 0.6); e.yaw = -Math.PI / 2 + clamp(this.vx * 0.003, -1, 1); e.flip = this.air < 0.5 && Math.abs(this.vx) > 700 ? -Math.sign(this.vx) * sat(this.air / 0.5) * 6.283 : 0
      return
    }
    const at = this.place?.at(); if (!at) { this.beat(dt, e, 5, 0.8); e.open = 1; this.onland(null); return }
    // he crouches, wings up, then jumps
    if (this.air < 0.15) { this.stage = 'crouch'; e.squash = 0.72; e.hp = -0.25; e.open = this.air > 0.09 ? 0.9 : 0.12; e.flap = 1.15; e.fan = 0.3; e.yaw = facing(Math.sign(at.x - this.x) || this.face); return }
    if (this.air - dt < 0.15) this.speed.squash = 7
    if (this.air < 0.21) { const push = toward(34, dt); this.vy += (-Math.min(640, 320 + this.far * 0.45) - this.vy) * push; this.vx += (clamp((at.x - this.x) * 0.5, -220, 220) - this.vx) * push }
    const dx = at.x - this.x, left = Math.hypot(dx, at.y - this.y), high = sat(Math.abs(dx) / 210), dy = at.y - Math.min(170, 34 + this.far * 0.2) * this.arc * high - this.y, d = Math.hypot(dx, dy) || 1
    if (this.air > 0.3 && (left < 2.5 || (left < 9 && Math.abs(this.vy) < 70))) {
      this.ox = this.x - at.x; this.oy = this.y - at.y // the last few pixels are walked off, not jumped
      this.x = at.x; this.y = at.y; this.mode = 'stand'; if (this.place?.face) this.face = this.place.face; this.touch(); this.onland(this.place); return
    }
    const v = clamp(d * 3.1, 46, clamp(this.far * 1.55, 460, 1250)), turn = toward(3.2 + 3.4 * sat(1 - left / 260) + Math.min(1.5, this.air), dt), was = this.vx
    if (this.air >= 0.21) { this.vx += ((dx / d) * v - this.vx) * turn; this.vy += ((dy / d) * v - this.vy) * turn }
    this.x += this.vx * dt; this.y += this.vy * dt
    const sp = Math.hypot(this.vx, this.vy) || 1, near = sat(1 - left / 150), climb = clamp(-this.vy / 480, -1, 1), way = clamp(this.vx / Math.max(sp, 170), -1, 1), start = sat(1 - this.air / 0.75), bank = clamp((this.vx - was) / Math.max(dt, 0.004) / 2600, -1, 1), gone = 1 - clamp(left / this.far, 0, 1)
    if (Math.abs(way) > 0.3) this.face = Math.sign(way)
    const glide = climb < -0.15 && near < 0.35 && this.air > 0.8
    if (glide) { this.stage = 'glide'; this.phase = 0.12; e.flap = 0.3 + 0.03 * Math.sin(this.t * 5); e.tip = 0.2; e.sweep = 0.08; e.hand = 0.18; this.bob += (0 - this.bob) * toward(5, dt) }
    else this.beat(dt, e, 4.6 + start * 2.6 + climb * 0.7 + near * 3.4, 0.82 + start * 0.3 - near * 0.18)
    e.open = 1; e.yaw = -Math.PI / 2 + way * (Math.PI / 2 - 0.4); e.pitch = -0.32 + climb * 0.5 + start * 0.25 + near; e.hp = clamp(-e.pitch * 0.85, -0.75, 0.5); e.roll = clamp(-bank * 0.75, -0.75, 0.75) * (1 - near)
    e.fan = 0.2 + near * 0.8 + start * 0.35 + (glide ? 0.2 : 0); e.tuck = 1 - start * 0.6 - near * 1.35; e.size = 1 + 0.2 * sat(left / 260) * sat(this.air / 0.6); if (near > 0.3) e.sweep += 0.25 * near
    if (this.tumble) e.flip = -this.face * 6.283 * sat((gone - 0.3) / 0.34)
  }
  private touch() { this.vx = this.vy = 0; this.speed.squash = -4.5; this.act = 'settle'; this.t0 = this.t }
  /** One wingbeat: a strong pull down with the hand spread, then a quick fold and lift. Each downstroke carries his body up a little. */
  private beat(dt: number, e: Pose, hz: number, k: number) {
    this.phase = (this.phase + dt * hz) % 1
    const DOWN = 0.46, down = this.phase < DOWN, q = down ? this.phase / DOWN : (this.phase - DOWN) / (1 - DOWN), s = (1 - Math.cos(q * Math.PI)) / 2, c = Math.sin(q * Math.PI), hi = 0.2 + k, lo = 0.2 - k * 0.95
    e.flap = down ? hi + (lo - hi) * s : lo + (hi - lo) * s; e.tip = (down ? 0.55 : -0.5) * c * k; e.sweep = down ? 0.05 + 0.3 * c * k : 0.05 - 0.22 * c * k; e.twist = (down ? -0.32 : 0.3) * c * k; e.hand = down ? 0 : 1.05 * c * k
    this.bob += (this.unit * 0.15 * k * (down ? s : 1 - s) - this.bob) * toward(22, dt)
  }
}
