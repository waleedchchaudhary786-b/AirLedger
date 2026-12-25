import { paintRoofs, paintSky, paintTexture } from './paint'

export type Job = { kind: 'clear' | 'late' | 'smog' | 'clouds' | 'baked' | 'texture'; w: number; h: number } | { kind: 'roofs'; w: number; h: number; far: number; near: number }
type Done = { bmp: ImageBitmap; tops: number[][] }
let w: Worker | null = null, dead = false, id = 0
const wait = new Map<number, (d: Done | null) => void>()
const fail = () => { dead = true; w?.terminate(); w = null; wait.forEach((f) => f(null)); wait.clear() }
function worker() {
  if (dead || w) return w
  try {
    if (typeof OffscreenCanvas === 'undefined' || !('ImageBitmapRenderingContext' in window)) throw 0
    w = new Worker(new URL('./painter.worker.ts', import.meta.url), { type: 'module' })
    w.onmessage = (e: MessageEvent<Done & { id: number }>) => { wait.get(e.data.id)?.(e.data); wait.delete(e.data.id) }
    w.onerror = fail
  } catch { fail() }
  return w
}
/** Paint onto cv, in the background when the browser can. Resolves with the flat roof tops, for the pigeons. */
export async function paintOn(cv: HTMLCanvasElement, job: Job): Promise<number[][]> {
  const k = worker()
  const got = k ? await new Promise<Done | null>((res) => { const i = ++id; wait.set(i, res); k.postMessage({ id: i, job }); setTimeout(() => { if (wait.delete(i)) { fail(); res(null) } }, 6000) }) : null
  if (got) {
    const x = cv.getContext('bitmaprenderer')
    if (x) { cv.width = job.w; cv.height = job.h; x.transferFromImageBitmap(got.bmp) } else { cv.width = job.w; cv.height = job.h; cv.getContext('2d')!.drawImage(got.bmp, 0, 0) }
    return got.tops
  }
  await new Promise((r) => setTimeout(r, 20))
  if (job.kind === 'roofs') { cv.width = job.w; cv.height = job.h; return paintRoofs(cv.getContext('2d')!, job.w, job.h, job.far, job.near) }
  if (job.kind === 'texture') { cv.width = job.w; cv.height = job.h; paintTexture(cv) } else paintSky(cv, job.w, job.h, job.kind)
  return []
}
/** The painted green, as a repeating picture for bands and footers. */
export async function makeTexture() {
  const c = document.createElement('canvas')
  await paintOn(c, { kind: 'texture', w: 720, h: 480 })
  c.toBlob((b) => { if (b) document.documentElement.style.setProperty('--tx-green', `url(${URL.createObjectURL(b)})`) }, 'image/jpeg', 0.86)
}
