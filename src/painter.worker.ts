import { paintRoofs, paintSky, paintTexture, sheet } from './paint'
import type { Job } from './painter'

/** Paints away from the page's own thread, so opening the site never freezes. */
self.onmessage = (e: MessageEvent<{ id: number; job: Job }>) => {
  const { id, job } = e.data, c = sheet(job.w, job.h) as unknown as OffscreenCanvas
  let tops: number[][] = []
  if (job.kind === 'roofs') tops = paintRoofs(c.getContext('2d') as unknown as CanvasRenderingContext2D, job.w, job.h, job.far, job.near)
  else if (job.kind === 'texture') paintTexture(c as unknown as HTMLCanvasElement)
  else paintSky(c as unknown as HTMLCanvasElement, job.w, job.h, job.kind)
  const bmp = c.transferToImageBitmap()
  ;(self as unknown as Worker).postMessage({ id, bmp, tops }, [bmp])
}
