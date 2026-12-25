/** One pigeon, drawn side on around 0,0 and about 26 wide. `w` is the wing: 1 up, -1 down. Used by the rooftops and by the page change. */
export function drawPigeon(x: CanvasRenderingContext2D, w: number, body: string, wing: string, line: string, lw = 0.7) {
  x.fillStyle = wing; x.strokeStyle = line; x.lineWidth = lw; x.lineJoin = 'round'
  // far wing
  x.globalAlpha *= 0.75
  x.beginPath(); x.moveTo(3, -1.5); x.quadraticCurveTo(5, -9 * w, 1, -17 * w); x.quadraticCurveTo(-3, -9 * w, -4, -1); x.fill()
  x.globalAlpha /= 0.75
  // tail, body, head
  x.fillStyle = body
  x.beginPath(); x.moveTo(-6, -1.2); x.lineTo(-15, -2.6); x.lineTo(-14.4, 0.4); x.lineTo(-15, 2.8); x.lineTo(-6, 1.8); x.fill(); x.stroke()
  x.beginPath(); x.moveTo(-8, -0.4); x.bezierCurveTo(-4, -4.6, 4, -4.8, 8.5, -3.2); x.bezierCurveTo(10.5, -5, 13.6, -4, 13.4, -1.8); x.lineTo(15.2, -1); x.lineTo(13, -0.5); x.bezierCurveTo(10, 3.6, -1, 5, -8, -0.4); x.fill(); x.stroke()
  // near wing, with two feather breaks
  x.fillStyle = wing
  x.beginPath(); x.moveTo(5.5, -1.6); x.bezierCurveTo(6, -8 * w, 0, -15 * w, -7, -20 * w); x.lineTo(-6, -15.5 * w); x.lineTo(-9, -15 * w); x.lineTo(-7.4, -11 * w); x.lineTo(-9.6, -9.6 * w); x.bezierCurveTo(-7, -5 * w, -6, -2, -5, 0.4); x.closePath(); x.fill(); x.stroke()
}
