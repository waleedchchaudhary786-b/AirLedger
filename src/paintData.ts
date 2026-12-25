import { OPEN, BRAND } from './brand'
import { BANDS, bandOf } from './bands'
import { MONTHS_LABEL } from './data/months'
import { pIndex, type District } from './data/punjab'
import { drawKite, heightOf, paintRoofs, paintSky, seeded, sheet } from './paint'

/* ------------------------------ a year of brush strokes ------------------------------ */
export type Cell = { i: number; m: number; d: number; v: number | null }
export function cells(D: District, year: number): Cell[] {
  const out: Cell[] = []
  for (let m = 0; m < 12; m++) {
    const n = new Date(Date.UTC(year, m + 1, 0)).getUTCDate()
    for (let d = 1; d <= n; d++) { const i = pIndex(`${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`); out.push({ i, m, d, v: D.v[i] ?? null }) }
  }
  return out
}
export const dabColor = (v: number) => (v <= OPEN ? '#2f8f83' : bandOf(v).i === 0 ? '#2f8f83' : BANDS[bandOf(v).i].color)
/** One day, one brush stroke, taller for dirtier air. An open-sky day also carries a small kite. */
export function drawDab(x: CanvasRenderingContext2D, v: number | null, X: number, Y: number, W: number, H: number, k: number, f = 1) {
  const cx = X + W / 2, R = seeded(97 + k * 131)
  if (v == null) { x.fillStyle = 'rgba(23,53,47,.22)'; x.beginPath(); x.arc(cx, Y + H - 4, 1.6, 0, 7); x.fill(); return }
  if (f <= 0) return
  const h = (H - 6) * (0.34 + 0.66 * heightOf(Math.max(17, v))) * f, y1 = Y + H - 3
  x.lineCap = 'round'; x.strokeStyle = dabColor(v)
  for (let j = 0; j < 3; j++) { const o = (R() - 0.5) * W * 0.3; x.globalAlpha = [0.95, 0.5, 0.4][j]; x.lineWidth = Math.max(2, W * [0.36, 0.2, 0.15][j]); x.beginPath(); x.moveTo(cx + o, y1 - x.lineWidth / 2); x.quadraticCurveTo(cx + o + (R() - 0.5) * 3, y1 - h / 2, cx + o * 0.4 + (R() - 0.5) * 2, y1 - h + x.lineWidth / 2); x.stroke() }
  x.globalAlpha = 1
  if (v <= OPEN && f === 1) { const s = Math.min(W * 0.46, 7); x.fillStyle = '#b8323a'; x.beginPath(); x.moveTo(cx, Y + 1); x.lineTo(cx + s, Y + 1 + s); x.lineTo(cx, Y + 1 + 2 * s); x.lineTo(cx - s, Y + 1 + s); x.fill() }
}

/* ------------------------------ poster ------------------------------ */
export async function poster(D: District, year: number, lang: 'en' | 'ur', lines: string[], note: string) {
  const ur = lang === 'ur'
  await Promise.all([document.fonts.load("40px 'Young Serif'"), document.fonts.load("600 20px 'Hanken Grotesk Variable'"), document.fonts.load("40px 'Gulzar'", 'کھلا'), document.fonts.load("20px 'Noto Nastaliq Urdu'", 'کھلا')])
  const c = sheet(1080, 1350), x = c.getContext('2d')!, s = document.createElement('canvas'), k = document.createElement('canvas')
  paintSky(s, 1080, 1350, 'clear'); paintSky(k, 1080, 1350, 'clouds'); x.drawImage(s, 0, 0); x.drawImage(k, 0, 0); x.lineCap = 'round'
  paintRoofs(x, 1080, 1350, 300, 250)
  const disp = ur ? "'Gulzar'" : "'Young Serif'", body = ur ? "'Noto Nastaliq Urdu'" : "'Hanken Grotesk Variable'", L = 64, X = ur ? 1080 - L : L
  const top = 440, bot = 1000
  for (let m = 0; m < 12; m++) {
    const v = D.m[`${year}-${String(m + 1).padStart(2, '0')}`], kx = 82 + m * 83.3
    x.textAlign = 'center'; x.direction = 'ltr'; x.fillStyle = '#fff6e4'; x.font = ur ? "400 21px 'Noto Nastaliq Urdu'" : "650 22px 'Hanken Grotesk Variable'"; x.fillText(MONTHS_LABEL[lang][m], kx, ur ? 1136 : 1142)
    if (v == null) continue
    const ky = top + (bot - top) * heightOf(v), b = kx + (m % 2 ? 12 : -12)
    x.strokeStyle = 'rgba(23,53,47,.6)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(kx, ky); x.quadraticCurveTo(kx + (m % 3 - 1) * 14, (ky + 1100) / 2, b, 1108); x.stroke()
    drawKite(x, kx, ky, 33, m, m % 2 ? 0.12 : -0.13)
    x.fillStyle = '#17352f'; x.font = "700 26px 'Hanken Grotesk Variable'"; x.fillText(String(Math.round(v)), kx, ky - 46)
  }
  x.textAlign = ur ? 'right' : 'left'; x.direction = ur ? 'rtl' : 'ltr'; x.fillStyle = '#17352f'
  x.font = `${ur ? 104 : 112}px ${disp}`; x.fillText(D[lang], X, ur ? 180 : 160)
  x.font = `600 ${ur ? 30 : 34}px ${body}`; lines.forEach((q, i) => x.fillText(q, X, (ur ? 272 : 226) + i * (ur ? 66 : 44)))
  x.fillStyle = '#fff6e4'; x.font = `500 ${ur ? 19 : 22}px ${body}`; x.fillText(note, X, 1206)
  x.font = `44px ${disp}`; x.fillText(BRAND.name[lang], X, 1296)
  x.font = "500 21px 'Hanken Grotesk Variable'"; x.direction = 'ltr'; x.textAlign = ur ? 'left' : 'right'; x.fillText(BRAND.url.replace('https://', '').replace(/\/$/, ''), ur ? L : 1080 - L, 1292)
  return new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.92))
}
export async function giveFile(blob: Blob | null, name: string) {
  if (!blob) return
  const file = new File([blob], name, { type: blob.type })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }).catch(() => {}); return }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
