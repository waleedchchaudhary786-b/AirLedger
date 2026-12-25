// @ts-nocheck -- canvas drawing code, kept loose on purpose
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang } from '../i18n'
import { onFrame } from '../ticker'
import { Icon } from './Bits'
import { SKYLINE } from './Skyline'

/** A cartoon of a temperature inversion. The reader drags a lid of warm air, and day turns into a November night.
 *  Each colour has three stops: windy day, still evening, November night. */
const TONE = {
  top: [[112, 168, 152], [122, 106, 120], [16, 32, 38]],
  low: [[244, 216, 180], [241, 168, 114], [98, 82, 70]],
  far: [[226, 176, 146], [192, 134, 112], [46, 60, 60]],
  near: [[192, 120, 98], [136, 86, 78], [26, 46, 46]],
  land: [[74, 102, 86], [70, 70, 60], [20, 36, 34]],
  road: [[62, 72, 68], [50, 50, 50], [18, 26, 27]],
  smog: [[150, 138, 116], [150, 118, 86], [112, 99, 83]],
}

export function Inversion() {
  let { l: t } = useLang(),
    { reduced: n, calm: i } = useClarity(),
    a = useRef(null),
    [o, s] = useState(8),
    c = useRef(o)
  c.current = o
  let l = useRef(i)
  l.current = i
  let u = useRef(() => {}),
    handle = useRef(null),
    span = useRef({
      hi: 0,
      lo: 1,
    }),
    touched = useRef(!1),
    [play, P] = useState(!1)
  useEffect(() => {
    if (!play || n || i) return
    let e = setInterval(() => s((e) => Math.min(92, e + 1)), 105)
    return () => clearInterval(e)
  }, [play, n, i])
  useEffect(() => {
    o >= 92 && P(!1)
  }, [o])
  let take = (e) => {
      touched.current = !0
      P(!1)
      s(e)
    },
    drag = (e) => {
      let t = a.current.getBoundingClientRect(),
        { hi: n, lo: r } = span.current
      take(Math.round(Math.max(0, Math.min(100, ((e.clientY - t.top - n) / (r - n)) * 100))))
    }
  useEffect(() => {
      let cv = a.current,
        x = cv.getContext('2d'),
        W = 0,
        H = 0,
        k = 1,
        G = 0,
        raf = 0,
        seen = !1,
        last = 0,
        gap = 0.016,
        cap = !1,
        time = 0,
        cur = c.current / 100,
        fog = cur ** 1.5,
        trip = 0.32,
        puffs = [],
        due = [0, 0, 0, 0]
      let clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v)),
        rgba = (q, o = 1) => `rgba(${q.join()},${o})`,
        tone = (key) => {
          let q = TONE[key],
            j = cur < 0.5 ? 0 : 1,
            f = cur < 0.5 ? cur * 2 : cur * 2 - 1
          return q[j].map((v, z) => Math.round(v + (q[j + 1][z] - v) * f))
        },
        sh = (r, g, b) => {
          let f = cur * 0.6
          return rgba([r + (16 - r) * f, g + (31 - g) * f, b + (35 - b) * f].map(Math.round))
        },
        lidY = () => span.current.hi + (span.current.lo - span.current.hi) * cur,
        edge = (px, ly) => ly + Math.sin(px * 0.012 + time * 0.7) * 5 * k + Math.sin(px * 0.027 - time * 1.1) * 3 * k,
        truckX = () => -120 * k + (W + 240 * k) * trip,
        roadY = () => G + H * 0.105
      // soft puff and glow sprites, painted once
      let sprite = (col, lumps) => {
        let s = document.createElement('canvas')
        s.width = s.height = 96
        let q = s.getContext('2d')
        for (let j = 0; j < lumps; j++) {
          let an = j * 2.4,
            d = lumps > 1 ? 17 * Math.sqrt(j / lumps) : 0,
            cx = 48 + Math.cos(an) * d,
            cy = 48 + Math.sin(an) * d,
            r = lumps > 1 ? 29 : 48,
            g = q.createRadialGradient(cx, cy - 4, 0, cx, cy, r),
            li = lumps > 1 ? Math.round((1 - cy / 96) * 38) : 0,
            cc = col.map((v) => Math.min(255, v + li)),
            o = lumps > 1 ? 0.3 : 0.9
          g.addColorStop(0, rgba(cc, o))
          g.addColorStop(0.5, rgba(cc, o * 0.42))
          g.addColorStop(1, rgba(cc, 0))
          q.fillStyle = g
          q.fillRect(0, 0, 96, 96)
        }
        return s
      }
      let soot = sprite([66, 56, 48], 8),
        dust = sprite([112, 100, 84], 8),
        glow = sprite([255, 176, 74], 1),
        city = new Path2D(SKYLINE.MID),
        stars = Array.from(
          {
            length: 46,
          },
          () => [Math.random(), Math.random() * 0.5, 0.5 + Math.random() * 1.1, Math.random() * 6],
        )
      let size = () => {
        let d = Math.min(1.75, devicePixelRatio || 1)
        W = cv.clientWidth
        H = cv.clientHeight
        cv.width = Math.round(W * d)
        cv.height = Math.round(H * d)
        x.setTransform(d, 0, 0, d, 0, 0)
        k = clamp(W / 1030, 0.54, 1.1)
        G = H * 0.85
        span.current = {
          hi: H * 0.1,
          lo: G - 196 * k - 16,
        }
      }
      let step = (dt) => {
        time += dt
        cur += (c.current / 100 - cur) * Math.min(1, dt * 5)
        fog += (cur ** 1.5 - fog) * Math.min(1, dt * 0.7)
        trip += (dt * 70 * k) / (W + 240 * k)
        trip > 1 && (trip = 0)
        let wind = (1 - cur) ** 1.6,
          ly = lidY(),
          from = [
            [W * 0.16, G - 168 * k],
            [W * 0.5 + 70 * k, G - 150 * k],
            [W * 0.5 + 98 * k, G - 126 * k],
            [truckX() - 76 * k, roadY() - 12 * k],
          ]
        // the same amount of smoke leaves every source, whatever the lid does
        ;[5, 3.2, 3.2, 2.4].forEach((rate, j) => {
          due[j] += dt * rate
          while (due[j] >= 1) {
            due[j]--
            puffs.push({
              j,
              x: from[j][0],
              y: from[j][1],
              vx: 0,
              vy: -60 * k,
              s: Math.random(),
              d: Math.random() < 0.5 ? -1 : 1,
              age: 0,
              life: 7 + 4 * cur + Math.random() * 3,
              r: 6 * k,
            })
          }
        })
        puffs = puffs.filter((p) => {
          p.age += dt
          p.r = k * (6 + 44 * (1 - Math.exp(-p.age / 3.4)))
          let roof = ly + p.r * 0.6 + p.s * (G - ly) * 0.5 * fog,
            near = clamp((roof + 50 * k - p.y) / (50 * k)),
            vy = p.y < roof ? (roof - p.y) * 1.6 : -(46 + 30 * p.s) * k * (1 - near),
            vx = wind * (55 + 72 * p.s) * k + near * p.d * (12 + 30 * p.s) * k * (0.3 + cur) + Math.sin(time * 0.9 + p.s * 40) * 6
          let f = Math.min(1, dt * 1.8)
          p.vx += (vx - p.vx) * f
          p.vy += (vy - p.vy) * f
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.n = near
          return p.age < p.life && p.x < W + 90 && p.x > -90
        })
      }
      let box = (col, ...q) => {
          x.fillStyle = col
          x.fillRect(...q)
        },
        poly = (col, ...q) => {
          x.fillStyle = col
          x.beginPath()
          for (let j = 0; j < q.length; j += 2) x.lineTo(q[j], q[j + 1])
          x.closePath()
          x.fill()
        },
        disc = (col, cx, cy, r) => {
          x.fillStyle = col
          x.beginPath()
          x.arc(cx, cy, r, 0, 7)
          x.fill()
        },
        at = (px, py, s, fn) => {
          x.save()
          x.translate(px, py)
          x.scale(s, s)
          fn()
          x.restore()
        },
        light = (px, py, r, o) => {
          if (o <= 0.01) return
          x.save()
          x.globalCompositeOperation = 'lighter'
          x.globalAlpha = clamp(o)
          x.drawImage(glow, px - r, py - r, r * 2, r * 2)
          x.restore()
        },
        under = (ly, o1, o2) => {
          let q = tone('smog'),
            g = x.createLinearGradient(0, ly, 0, H)
          g.addColorStop(0, rgba(q, o1))
          g.addColorStop(1, rgba(q, o2))
          x.fillStyle = g
          x.beginPath()
          x.moveTo(0, H)
          for (let j = 0; j <= W + 24; j += 24) x.lineTo(j, edge(j, ly))
          x.lineTo(W + 24, H)
          x.fill()
        }
      let kiln = (fl) => {
        poly(sh(158, 74, 54), -80, 0, -67, -50, 67, -50, 80, 0)
        box(sh(188, 98, 72), -67, -54, 134, 6)
        for (let j = 0; j < 4; j++) box(sh(136, 60, 45), -74 + j * 3, -10 - j * 11, 148 - j * 6, 1.6)
        ;[-44, 0, 44].forEach((cx, j) => {
          x.fillStyle = '#2a1a16'
          x.beginPath()
          x.arc(cx, -20, 12, Math.PI, 0)
          x.lineTo(cx + 12, 0)
          x.lineTo(cx - 12, 0)
          x.fill()
          x.fillStyle = `rgba(255,${138 + Math.round(38 * fl(j))},58,.95)`
          x.beginPath()
          x.moveTo(cx - 9, 0)
          x.quadraticCurveTo(cx - 7, -12, cx - 1 + fl(j + 4) * 3, -20 - fl(j) * 7)
          x.quadraticCurveTo(cx + 8, -10, cx + 9, 0)
          x.fill()
        })
        poly(sh(182, 84, 60), -15, -54, -8, -168, 8, -168, 15, -54)
        poly(sh(140, 60, 45), 3, -54, 2, -168, 8, -168, 15, -54)
        box(sh(255, 246, 228), -9.5, -158, 19, 8)
        box(sh(255, 246, 228), -10.5, -138, 21, 8)
        box(sh(96, 44, 36), -10, -170, 20, 4)
      }
      let factory = () => {
        ;[
          [70, 150],
          [98, 126],
        ].forEach(([cx, h]) => {
          box(sh(214, 216, 208), cx - 8, -h, 16, h)
          box(sh(172, 176, 170), cx + 2, -h, 6, h)
          box(sh(184, 50, 58), cx - 8, -h + 6, 16, 11)
          box(sh(184, 50, 58), cx - 8, -h + 28, 16, 11)
        })
        for (let j = 0; j < 4; j++) {
          poly(sh(70, 110, 100), -104 + j * 39, -70, -104 + j * 39, -96, -65 + j * 39, -70)
          poly(sh(178, 208, 190), -101 + j * 39, -73, -101 + j * 39, -89, -77 + j * 39, -73)
        }
        box(sh(100, 138, 126), -104, -70, 156, 70)
        box(sh(76, 112, 102), -104, -70, 156, 5)
        box(sh(80, 104, 96), 52, -40, 62, 40)
        for (let j = 0; j < 5; j++)
          for (let q = 0; q < 2; q++) {
            let on = (j * 3 + q * 2) % 4 !== 1
            box(sh(48, 64, 72), -94 + j * 28, -56 + q * 22, 18, 13)
            if (on) box(`rgba(255,201,104,${clamp((cur - 0.3) * 2) * 0.95})`, -94 + j * 28, -56 + q * 22, 18, 13)
          }
        box(sh(50, 60, 66), 70, -26, 26, 26)
      }
      let home = (wind) => {
        let sway = Math.sin(time * 2.1) * wind * 5 + wind * 4
        box(sh(92, 68, 50), -62, -34, 6, 34)
        disc(sh(70, 118, 84), -59 + sway * 0.6, -46, 19)
        disc(sh(86, 138, 94), -68 + sway, -58, 14)
        disc(sh(78, 128, 88), -49 + sway, -62, 15)
        box(sh(224, 204, 168), -26, -74, 70, 74)
        box(sh(200, 176, 140), 20, -74, 24, 74)
        box(sh(238, 226, 200), -30, -78, 78, 6)
        box(sh(47, 143, 131), -16, -96, 24, 18)
        box(sh(34, 104, 95), -18, -98, 28, 4)
        ;[
          [-16, -62],
          [4, -62],
          [28, -62],
          [-16, -32],
          [28, -32],
        ].forEach(([wx, wy], j) => {
          box(sh(64, 84, 94), wx, wy, 11, 15)
          j !== 3 && box(`rgba(255,201,104,${clamp((cur - 0.35) * 2.2)})`, wx, wy, 11, 15)
        })
        box(sh(184, 50, 58), 4, -26, 13, 26)
      }
      let people = () =>
        [
          [0, 1, [184, 50, 58]],
          [20, 0.66, [233, 160, 107]],
        ].forEach(([px, s, col], j) => {
          x.save()
          x.translate(px, 0)
          x.scale(s, s)
          let b = Math.sin(time * 1.7 + j) * 0.8
          poly(sh(238, 236, 226), -6, 0, -5, -14, 5, -14, 6, 0)
          poly(sh(...col), -8, -10, -5, -33 + b, 5, -33 + b, 8, -10)
          disc(sh(176, 122, 86), 0, -39 + b, 6)
          disc(sh(34, 30, 30), 0, -41.5 + b, 5.4)
          box(sh(176, 122, 86), -4, -42 + b, 9, 7)
          if (cur > 0.6) box('#fffaf0', -2, -38 + b, 8, 5)
          x.restore()
        })
      let lorry = () => {
        let red = sh(184, 50, 58),
          am = sh(233, 160, 107),
          te = sh(47, 143, 131),
          pa = sh(255, 246, 228),
          ink = sh(29, 34, 38)
        box(ink, -80, -18, 148, 7)
        box(red, -80, -66, 106, 49)
        box(am, -80, -66, 106, 5)
        box(am, -80, -22, 106, 4)
        for (let j = 0; j < 4; j++) {
          let cx = -66 + j * 26
          box(j % 2 ? te : pa, cx - 10, -57, 21, 32)
          poly(j % 2 ? am : red, cx + 0.5, -55, cx + 9, -41, cx + 0.5, -27, cx - 8, -41)
          disc(j % 2 ? red : am, cx + 0.5, -41, 3.6)
        }
        poly(te, 28, -16, 28, -60, 56, -60, 64, -38, 68, -34, 68, -16)
        poly(sh(186, 220, 230), 40, -39, 40, -54, 54, -54, 60, -39)
        poly(am, 20, -62, 24, -82, 44, -90, 62, -78, 64, -62)
        poly(red, 28, -65, 31, -76, 44, -83, 56, -75, 57, -65)
        disc(pa, 44, -72, 4)
        for (let j = 0; j < 8; j++) {
          x.strokeStyle = am
          x.lineWidth = 1.4
          x.beginPath()
          x.moveTo(-76 + j * 13, -14)
          x.lineTo(-76 + j * 13 + Math.sin(time * 7 + j) * 2, -6)
          x.stroke()
        }
        box('#ffe9b0', 64, -27, 5, 6)
        ;[-58, -32, 48].forEach((cx) => {
          disc('#15191d', cx, -10, 11)
          disc(sh(200, 206, 204), cx, -10, 5)
          x.save()
          x.translate(cx, -10)
          x.rotate((trip * (W / k + 240)) / 11)
          box('#15191d', -5, -0.8, 10, 1.6)
          box('#15191d', -0.8, -5, 1.6, 10)
          x.restore()
        })
      }
      let draw = () => {
        let ly = lidY(),
          wind = (1 - cur) ** 1.6,
          night = clamp((cur - 0.45) * 2.2),
          fl = (j) => 0.5 + 0.5 * Math.sin(time * 7 + j * 2.3) * Math.sin(time * 3.1 + j),
          g = x.createLinearGradient(0, 0, 0, G)
        x.globalAlpha = 1
        g.addColorStop(0, rgba(tone('top')))
        g.addColorStop(1, rgba(tone('low')))
        x.fillStyle = g
        x.fillRect(0, 0, W, H)
        if (night > 0) {
          stars.forEach(([sx, sy, r, q]) => {
            let py = sy * H
            if (py < ly - 20 * k) {
              x.globalAlpha = night * (0.55 + 0.4 * Math.sin(time * 1.4 + q))
              disc('#fff6e4', sx * W, py, r)
            }
          })
          x.globalAlpha = night
          let mx = W * 0.82,
            my = H * (0.3 - 0.17 * cur),
            r = 19 * k + 5
          x.save()
          x.beginPath()
          x.rect(0, 0, W, H)
          x.arc(mx + r * 0.45, my - r * 0.25, r * 0.9, 0, 7, !0)
          x.clip('evenodd')
          disc('#f3ead0', mx, my, r)
          x.restore()
          x.globalAlpha = 1
        }
        let sx = W * (0.72 + 0.14 * cur),
          sy = H * (0.2 + cur * 1.12)
        if (sy < H * 0.95) {
          let r = 24 * k + 8
          light(sx, sy, r * 4.6, 0.6)
          disc(cur > 0.3 ? '#f4a24a' : '#f9cf72', sx, sy, r + Math.sin(time * 0.8) * 1.2)
        }
        let s = Math.max(W / 1440, 0.5)
        x.save()
        x.translate(W * 1.08, G - 308 * s * 1.02)
        x.scale(-s * 1.25, s * 1.02)
        x.fillStyle = rgba(tone('far'))
        x.fill(city)
        x.restore()
        x.save()
        x.translate(0, G - 308 * s * 0.72 + 2)
        x.scale(s, s * 0.72)
        x.fillStyle = rgba(tone('near'))
        x.fill(city)
        x.restore()
        if (wind > 0.05) {
          x.lineCap = 'round'
          for (let j = 0; j < 6; j++) {
            let q = (time * (0.09 + j * 0.012) + j * 0.37) % 1,
              len = (90 + j * 16) * k,
              wx = -len + (W + len * 2) * q,
              wy = H * (0.16 + j * 0.085)
            x.globalAlpha = wind * 0.75 * Math.sin(q * Math.PI)
            x.strokeStyle = '#ffffff'
            x.lineWidth = 2
            x.beginPath()
            x.moveTo(wx, wy)
            x.bezierCurveTo(wx + len * 0.35, wy - 9 * k, wx + len * 0.65, wy + 9 * k, wx + len, wy)
            x.stroke()
          }
          ;[
            [0.35, 0.24, '#b8323a', '#fff6e4'],
            [0.63, 0.36, '#7c2f55', '#e9a06b'],
          ].forEach(([fx, fy, c1, c2], j) => {
            x.globalAlpha = clamp(wind * 1.5)
            x.save()
            x.translate(W * fx + Math.sin(time * 0.7 + j * 2) * 16 * k, H * fy + Math.sin(time * 1.1 + j) * 10 * k)
            x.rotate(0.35 + Math.sin(time * 1.3 + j) * 0.12)
            x.scale(k, k)
            poly(c1, 0, -20, 16, 0, 0, 20, -16, 0)
            poly(c2, 0, -20, 16, 0, 0, 0)
            x.strokeStyle = c1
            x.lineWidth = 1.8
            x.beginPath()
            x.moveTo(0, 20)
            for (let q = 1; q < 8; q++) x.lineTo(Math.sin(time * 4 + q) * 5, 20 + q * 6)
            x.stroke()
            x.restore()
          })
          x.globalAlpha = 1
        }
        under(ly, fog * 0.78, fog * 0.6)
        box(rgba(tone('land')), 0, G - 3, W, H - G + 3)
        box(rgba(tone('road')), 0, G + H * 0.03, W, H)
        x.strokeStyle = 'rgba(238,241,238,.55)'
        x.lineWidth = 2.5 * k
        x.setLineDash([26 * k, 20 * k])
        x.beginPath()
        x.moveTo(0, G + H * 0.125)
        x.lineTo(W, G + H * 0.125)
        x.stroke()
        x.setLineDash([])
        let lamps = [W * 0.31, W * 0.665]
        at(W * 0.16, G, k, () => kiln(fl))
        at(W * 0.5, G, k, factory)
        at(W * 0.86, G, k, () => home(wind))
        at(W * 0.73, G + 4, k, people)
        lamps.forEach((px) =>
          at(px, G + 3, k, () => {
            box(sh(40, 48, 54), -2, -92, 4, 92)
            box(sh(40, 48, 54), -2, -92, 22, 4)
            box(night > 0 ? '#ffd98a' : sh(210, 212, 200), 12, -89, 12, 5)
          }),
        )
        at(truckX(), roadY(), k * 0.92, lorry)
        puffs.forEach((p) => {
          let o = Math.min(1, p.age * 2.4) * Math.min(1, (p.life - p.age) / 2.4) * 0.78 * (1 - (wind * 0.5 * p.age) / p.life),
            w = p.r * 1.35 * (1 + 0.8 * p.n * cur),
            h = p.r * 1.35 * (1 - 0.25 * p.n * cur)
          x.globalAlpha = clamp(o)
          x.drawImage(p.j ? dust : soot, p.x - w, p.y - h, w * 2, h * 2)
        })
        x.globalAlpha = 1
        let warm = 0.16 + 0.84 * clamp(cur * 1.5),
          th = (30 + 34 * cur) * k + 8
        for (let j = 0; j < 3; j++) {
          let up = th * (1 - j * 0.3),
            bg = x.createLinearGradient(0, ly - up, 0, ly + 8)
          bg.addColorStop(0, 'rgba(244,178,84,0)')
          bg.addColorStop(1, `rgba(${244 - j * 8},${168 - j * 20},${78 - j * 8},${warm * 0.42})`)
          x.fillStyle = bg
          x.beginPath()
          for (let q = 0; q <= W + 24; q += 24) x.lineTo(q, edge(q, ly))
          for (let q = W + 24; q >= -24; q -= 24) x.lineTo(q, ly - up + Math.sin(q * 0.016 + time * (0.8 + j * 0.3) + j * 2) * 6 * k)
          x.fill()
        }
        x.strokeStyle = `rgba(255,214,140,${warm * 0.9})`
        x.lineWidth = 2
        x.beginPath()
        for (let q = 0; q <= W + 24; q += 24) x.lineTo(q, edge(q, ly))
        x.stroke()
        light(W * 0.16, G - 12 * k, 105 * k, 0.2 + night * 0.4 + fl(1) * 0.14)
        lamps.forEach((px) => light(px + 18 * k, G - 84 * k, 74 * k, night * 0.75))
        if (night > 0) {
          let hx = truckX() + 63 * k,
            hy = roadY() - 22 * k,
            bg = x.createLinearGradient(hx, 0, hx + 190 * k, 0)
          bg.addColorStop(0, `rgba(255,226,160,${night * 0.5})`)
          bg.addColorStop(1, 'rgba(255,226,160,0)')
          poly(bg, hx, hy - 3 * k, hx + 190 * k, hy - 30 * k, hx + 190 * k, hy + 30 * k, hx, hy + 3 * k)
        }
        under(ly, fog * 0.2, fog * 0.26)
        if (handle.current) handle.current.style.transform = `translate3d(0,${ly}px,0)`
      }
      let settle = () => {
        cur = c.current / 100
        fog = cur ** 1.5
        for (let j = 0; j < 220; j++) step(0.055)
        trip = 0.32
        draw()
      }
      size()
      settle()
      u.current = () => {
        ;(n || l.current) && settle()
      }
      let ro = new ResizeObserver(() => {
        size()
        draw()
      })
      ro.observe(cv)
      if (n) return () => ro.disconnect()
      let io = new IntersectionObserver(
        ([q]) => {
          if (q.intersectionRatio >= 0.45 && !touched.current && !l.current) {
            touched.current = !0
            P(!0)
          }
        },
        {
          threshold: [0, 0.45],
        },
      )
      io.observe(cv)
      let stop = onFrame(cv, (now, d) => { if (!l.current) { step(d); draw() } })
      return () => { stop(); io.disconnect(); ro.disconnect() }
    }, [n])
  useEffect(() => u.current(), [o])
  return (
      <div className="panel overflow-hidden">
        <div className="relative overflow-hidden">
          <canvas
            ref={a}
            className="inv"
            style={{
              display: 'block',
              width: '100%',
              height: 'clamp(340px,56vw,560px)',
            }}
            role="img"
            aria-label={t({
              en: 'A kiln, a factory and a truck give off smoke. A lid of warm air above decides how high the smoke can rise.',
              ur: 'ایک بھٹہ، ایک فیکٹری اور ایک ٹرک دھواں چھوڑ رہے ہیں۔ اوپر گرم ہوا کا ڈھکن طے کرتا ہے کہ دھواں کتنا اوپر جا سکتا ہے۔',
            })}
          />
          <div
            ref={handle}
            aria-hidden="true"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              drag(e)
            }}
            onPointerMove={(e) => {
              e.buttons && drag(e)
            }}
            style={{
              position: 'absolute',
              left: 16,
              top: -22,
              minHeight: 44,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '0 16px 0 12px',
              borderRadius: 3,
              background: '#fff6e4',
              color: '#17352f',
              border: '1.5px solid #17352f',
              fontWeight: 600,
              fontSize: '.92rem',
              cursor: 'ns-resize',
              touchAction: 'none',
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
          >
            <svg width={16} height={20} viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 7 8 2l5 5M3 13l5 5 5-5M8 2v16" />
            </svg>
            <span>
              {t({
                en: 'Warm air',
                ur: 'گرم ہوا',
              })}
            </span>
          </div>
        </div>
        <div className="p-5 sm:p-7">
          <label className="mono block" htmlFor="lid">
            {t({
              en: 'Lower the lid of warm air',
              ur: 'گرم ہوا کا ڈھکن نیچے کریں',
            })}
          </label>
          <input
            id="lid"
            className="slider mt-3"
            type="range"
            min={0}
            max={100}
            value={o}
            onChange={(e) => take(+e.target.value)}
            aria-valuetext={t(
              o > 60
                ? {
                    en: 'Low lid, smoke trapped',
                    ur: 'نیچا ڈھکن، دھواں قید',
                  }
                : {
                    en: 'High lid, smoke escapes',
                    ur: 'اونچا ڈھکن، دھواں نکل جاتا ہے',
                  },
            )}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {!n && !i && (
              <button
                className="btn btn-sm"
                onClick={() => {
                  touched.current = !0
                  play ? P(!1) : (o >= 90 && s(8), P(!0))
                }}
              >
                <Icon name={play ? 'pause' : 'play'} size={16} />
                <span>
                  {t(
                    play
                      ? {
                          en: 'Pause',
                          ur: 'روکیں',
                        }
                      : {
                          en: 'Play day to night',
                          ur: 'دن سے رات چلائیں',
                        },
                  )}
                </span>
              </button>
            )}
            {[
              [
                8,
                {
                  en: 'Windy day',
                  ur: 'ہوا دار دن',
                },
              ],
              [
                45,
                {
                  en: 'Still evening',
                  ur: 'ساکن شام',
                },
              ],
              [
                92,
                {
                  en: 'November night',
                  ur: 'نومبر کی رات',
                },
              ],
            ].map(([e, n], r) => (
              <button key={e} className="pick" aria-pressed={r === (o > 60 ? 2 : o > 25 ? 1 : 0)} onClick={() => take(e)}>
                {t(n)}
              </button>
            ))}
          </div>
          <p className="display mt-4 text-[clamp(1.3rem,3.4vw,1.8rem)]" aria-live={play ? 'off' : 'polite'}>
            <motion.span
              key={o > 60 ? 2 : o > 25 ? 1 : 0}
              style={{
                display: 'inline-block',
              }}
              initial={
                n || i
                  ? !1
                  : {
                      opacity: 0,
                      y: 12,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.6,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {t(
                o > 60
                  ? {
                      en: 'A cold, still November night. The same smoke has nowhere to go.',
                      ur: 'نومبر کی سرد، ساکن رات۔ وہی دھواں، مگر جانے کی کوئی جگہ نہیں۔',
                    }
                  : o > 25
                    ? {
                        en: 'The lid is sinking and the smoke is starting to pile up.',
                        ur: 'ڈھکن نیچے آ رہا ہے اور دھواں جمع ہونے لگا ہے۔',
                      }
                    : {
                        en: 'A warm, windy day. Smoke rises and blows away.',
                        ur: 'گرم، ہوا دار دن۔ دھواں اٹھتا ہے اور اڑ جاتا ہے۔',
                      },
              )}
            </motion.span>
          </p>
          <p className="mt-2 text-[0.9rem]">
            {t({
              en: 'A cartoon of the idea, not a simulation of a real night.',
              ur: 'یہ خیال کا خاکہ ہے، کسی اصل رات کی نقل نہیں۔',
            })}
          </p>
        </div>
      </div>
  )
}
