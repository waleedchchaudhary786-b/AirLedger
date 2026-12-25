/**
 * THE BRUSH. The sky, the rooftops, the kites and the poster are all painted here, so they look like one hand.
 * Everything big is painted once onto a canvas and then only moved or faded. Nothing repaints while you scroll.
 */
type RGB = number[]
export const seeded = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t)
const css = (c: RGB, o = 1) => `rgba(${c.map(Math.round)},${o})`
type Stop = [number, RGB]
const SKY: Record<'clear' | 'late' | 'smog', Stop[]> = {
  clear: [[0, [112, 162, 150]], [0.3, [158, 193, 175]], [0.55, [219, 224, 198]], [0.78, [243, 205, 168]], [1, [226, 168, 140]]],
  late: [[0, [142, 163, 180]], [0.26, [190, 184, 194]], [0.5, [238, 208, 186]], [0.72, [246, 190, 146]], [1, [224, 152, 134]]],
  smog: [[0, [126, 122, 110]], [0.35, [160, 150, 131]], [0.65, [194, 178, 150]], [1, [186, 154, 128]]],
}
export const sheet = (w: number, h: number) => { if (typeof document === 'undefined') return new OffscreenCanvas(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))) as unknown as HTMLCanvasElement; const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c }

const CLOUDS = [[0.7, 0.2, 0.24, 0.075], [0.93, 0.33, 0.2, 0.07], [0.34, 0.5, 0.27, 0.07], [0.08, 0.66, 0.2, 0.05], [0.62, 0.62, 0.22, 0.05], [0.2, 0.14, 0.17, 0.045]]
export function paintSky(cv: HTMLCanvasElement, W: number, H: number, mode: 'clear' | 'late' | 'smog' | 'clouds' | 'baked') {
  if (mode === 'baked') { paintSky(cv, W, H, 'clear'); const k = sheet(W, H); paintSky(k, W, H, 'clouds'); cv.getContext('2d')!.drawImage(k, 0, 0); return }
  cv.width = W; cv.height = H
  const x = cv.getContext('2d')!, R = seeded(mode === 'smog' ? 23 : mode === 'late' ? 41 : 9), S = SKY[mode === 'smog' || mode === 'late' ? mode : 'clear']
  const at = (t: number) => { t = Math.min(1, Math.max(0, t)); for (let i = 1; i < S.length; i++) if (t <= S[i][0]) return mix(S[i - 1][1], S[i][1], (t - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return S[S.length - 1][1] }
  const only = mode === 'clouds', late = mode === 'late', sun = { x: W * 0.8, y: H * 0.64, r: Math.max(34, Math.min(W, H) * 0.062) }
  if (!only) { x.fillStyle = css(at(0.4)); x.fillRect(0, 0, W, H) }
  x.lineCap = 'round'
  const K = CLOUDS.map((q) => ({ x: q[0] * W, y: q[1] * H, a: q[2] * Math.max(W, 700), b: q[3] * H }))
  const n = Math.min(9000, (W * H) / 95) * (only ? 1.3 : 1)
  for (let i = 0; i < n; i++) {
    const X = R() * W, Y = R() * H, big = i < n * 0.45
    let c = at(Y / H + (R() - 0.5) * 0.09), hit = false
    if (only) for (const k of K) {
      const dx = (X - k.x) / k.a, dy = (Y - k.y) / k.b, wob = Math.sin(X / 46) * 0.18 + Math.sin(X / 21) * 0.1
      const d = dx * dx + (dy < 0 ? (dy - wob) * (dy - wob) : dy * dy * 2.6)
      if (d < 1) { c = mix(c, dy < -0.15 ? [255, 246, 228] : [240, 196, 172], (1 - d) * 0.95 + 0.05); hit = true }
    }
    if (late) { // light round the low sun, and long thin evening clouds
      const near = Math.hypot(X - sun.x, Y - sun.y) / sun.r
      if (near < 9) c = mix(c, [255, 226, 176], (1 - near / 9) ** 2 * 0.75)
      const bar = Math.sin(Y / (H * 0.034) + Math.sin(X / 230) * 1.5) * Math.sin(X / 310 + Y / 60)
      if (Y < H * 0.62 && bar > 0.45) c = mix(c, Y < H * 0.34 ? [214, 196, 204] : [255, 222, 196], (bar - 0.45) * 1.1)
    }
    const ang = (R() - 0.5) * 0.28 + Math.sin(X / 190 + Y / 90) * 0.16, L = (big ? 34 : 15) + R() * (big ? 60 : 26), lw = (big ? 13 : 4.5) + R() * (big ? 14 : 7), j = (R() - 0.5) * 15, q = (R() - 0.5) * 9
    if (only && !hit) continue
    x.strokeStyle = css(c.map((v) => v + j), big ? 0.6 : 0.74); x.lineWidth = only ? lw * 0.8 : lw
    x.beginPath(); x.moveTo(X - (L / 2) * Math.cos(ang), Y - (L / 2) * Math.sin(ang)); x.quadraticCurveTo(X, Y + q, X + (L / 2) * Math.cos(ang), Y + (L / 2) * Math.sin(ang)); x.stroke()
  }
  if (late) {
    x.save(); x.beginPath(); x.arc(sun.x, sun.y, sun.r, 0, 7); x.clip(); x.fillStyle = 'rgb(247,176,112)'; x.fillRect(sun.x - sun.r, sun.y - sun.r, sun.r * 2, sun.r * 2)
    for (let i = 0; i < 90; i++) { const Y = sun.y - sun.r + R() * sun.r * 2; x.strokeStyle = css(mix([255, 214, 150], [236, 128, 92], (Y - sun.y + sun.r) / (sun.r * 2)).map((v) => v + (R() - 0.5) * 16), 0.7); x.lineWidth = 3 + R() * 5; x.beginPath(); x.moveTo(sun.x - sun.r + R() * sun.r * 1.4, Y); x.lineTo(sun.x - sun.r * 0.3 + R() * sun.r * 1.4, Y + (R() - 0.5) * 5); x.stroke() }
    x.restore()
    for (let i = 0; i < 9; i++) { const Y = sun.y + sun.r * (0.25 + i * 0.13), L = sun.r * (0.7 + R() * 1.3); x.strokeStyle = 'rgba(246,190,150,.62)'; x.lineWidth = 2.5 + R() * 4; x.beginPath(); x.moveTo(sun.x - L, Y); x.quadraticCurveTo(sun.x, Y + (R() - 0.5) * 8, sun.x + L * 0.8, Y + 2); x.stroke() }
  }
  if (!only) for (let i = 0; i < n / 2; i++) { x.fillStyle = R() < 0.5 ? 'rgba(255,250,235,.09)' : 'rgba(23,53,47,.055)'; x.fillRect(R() * W, R() * H, 2 + R() * 22, 1) }
}

const GREEN: RGB = [40, 66, 58], ROSE: RGB = [176, 112, 98]
function dabs(x: CanvasRenderingContext2D, R: () => number, col: RGB, x0: number, y0: number, W: number, H: number, n: number, spread = 30) {
  for (let i = 0; i < n; i++) { const c = col.map((v) => v + (R() - 0.5) * spread), a = x0 + R() * W, b = y0 + R() * H; x.strokeStyle = css(c, 0.55); x.lineWidth = 3 + R() * 8; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (R() - 0.5) * 7, b + 10 + R() * 34); x.stroke() }
}
/** Rooftops of an old Punjabi town, in two passes. H is the canvas height; the near row fills the bottom. */
export function paintRoofs(x: CanvasRenderingContext2D, W: number, H: number, far: number, near: number): number[][] {
  let tops: number[][] = []
  const row = (y0: number, col: RGB, sc: number, seed: number) => {
    const R = seeded(seed), P = new Path2D(); let X = -20
    tops = []
    P.moveTo(-20, H + 9)
    while (X < W + 20) {
      const w = (46 + R() * 84) * sc, h = y0 - R() * 64 * sc
      P.lineTo(X, h)
      if (R() < 0.3) { const q = w * 0.26; P.lineTo(X + w * 0.3, h); P.lineTo(X + w * 0.3, h - 22 * sc); P.lineTo(X + w * 0.3 + q, h - 22 * sc); P.lineTo(X + w * 0.3 + q, h) }
      else if (R() >= 0.28) tops.push([X, h, w])
      else { P.lineTo(X + w * 0.2, h); P.bezierCurveTo(X + w * 0.12, h - 34 * sc, X + w * 0.45, h - 40 * sc, X + w * 0.5, h - 64 * sc); P.bezierCurveTo(X + w * 0.55, h - 40 * sc, X + w * 0.88, h - 34 * sc, X + w * 0.8, h) }
      P.lineTo(X + w, h); X += w
    }
    P.lineTo(W + 20, H + 9); P.closePath()
    x.save(); x.clip(P); x.fillStyle = css(col); x.fillRect(0, 0, W, H); dabs(x, R, col, 0, y0 - 130 * sc, W, H - y0 + 140, W * 1.5); x.restore()
  }
  row(H - far, ROSE, 0.8, 31); row(H - near, GREEN, 1.1, 77)
  return tops
}
/** Painted green, tiled behind bands and footers. */
export function paintTexture(c: HTMLCanvasElement) {
  const x = c.getContext('2d')!, R = seeded(41)
  x.fillStyle = css(GREEN); x.fillRect(0, 0, 720, 480); x.lineCap = 'round'
  dabs(x, R, GREEN, -10, -30, 740, 520, 1500, 22)
}

/* ------------------------------ kites ------------------------------ */
export const KITE = ['#b8323a', '#17352f', '#fff6e4', '#d2693c', '#7c2f55']
export function drawKite(x: CanvasRenderingContext2D, cx: number, cy: number, s: number, i: number, rot: number) {
  const c = KITE[i % 5], pale = c === '#fff6e4', alt = pale ? '#b8323a' : '#fff6e4'
  x.save(); x.translate(cx, cy); x.rotate(rot)
  x.fillStyle = 'rgba(23,53,47,.2)'; x.beginPath(); x.moveTo(4, -s + 6); x.lineTo(s + 4, 6); x.lineTo(4, s + 6); x.lineTo(-s + 4, 6); x.fill()
  x.fillStyle = c; x.beginPath(); x.moveTo(0, -s); x.lineTo(s, 0); x.lineTo(0, s); x.lineTo(-s, 0); x.fill()
  x.fillStyle = alt; x.globalAlpha = 0.92; x.beginPath(); x.moveTo(0, -s); x.lineTo(s * 0.42, -s * 0.58); x.lineTo(0, -s * 0.16); x.lineTo(-s * 0.42, -s * 0.58); x.fill(); x.globalAlpha = 1
  x.strokeStyle = 'rgba(30,20,20,.75)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(0, -s); x.lineTo(0, s); x.moveTo(-s, 0); x.quadraticCurveTo(0, -s * 0.75, s, 0); x.stroke()
  x.fillStyle = pale ? '#b8323a' : c; x.beginPath(); x.moveTo(0, s * 0.92); x.lineTo(s * 0.34, s * 1.44); x.lineTo(-s * 0.34, s * 1.44); x.fill()
  x.restore()
}
/** A small sun: the mark of an open-sky day on every canvas. Below 4 px the rays go. */
export function drawSun(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, turn = 0) {
  x.save(); x.translate(cx, cy); x.rotate(turn); x.strokeStyle = '#d2693c'; x.lineWidth = Math.max(1, r * 0.2); x.lineCap = 'round'
  if (r > 4) { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; x.moveTo(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74); x.lineTo(Math.cos(a) * r, Math.sin(a) * r) } x.stroke() }
  x.fillStyle = '#e9a06b'; x.beginPath(); x.arc(0, 0, r > 4 ? r * 0.5 : r, 0, 7); x.fill(); x.stroke(); x.restore()
}
/** 0 is the top of the sky, 1 the rooftops. One fixed scale for all districts and years (log, 17 to 260), so walls of kites can be compared. */
export const heightOf = (v: number) => Math.min(1, Math.max(0, (Math.log(v) - Math.log(17)) / (Math.log(260) - Math.log(17))))

