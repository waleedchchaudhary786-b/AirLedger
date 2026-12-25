// @ts-nocheck
import { memo, useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang } from '../i18n'
import { onFrame } from '../ticker'
import { SETTLE, useReduced } from '../motion'
import { Icon, SourceChip } from './Bits'
import { SKYLINE } from './Skyline'

/* ------------ masks: where the air goes, one set of streams per mask ------------ */
const MKA = 'C190 172 214 172 232 186 C250 202 256 226 256 250 V322',
  MK = [
    {
      out: [
        ['M-300 96 C-120 96 40 130 136 144 C152 120 156 20 230 6 C300 -4 380 30 700 10', 30, 7],
        ['M-300 180 C-160 170 0 176 118 184 C106 150 128 90 146 30 C164 -10 240 -30 700 -40', 38, 9],
        ['M-300 250 C-120 240 30 220 119 206 C122 250 104 300 84 460', 28, 6],
        ['M-300 330 C-160 300 20 264 124 226 C132 268 76 330 44 460', 36, 8],
      ],
      in: [[`M-300 196 C-160 194 20 192 110 192 C140 190 150 180 164 178 ${MKA}`, 230, 7]],
    },
    {
      out: [
        ['M-300 180 C-160 170 0 176 118 186 C104 150 122 80 146 30 C164 -10 240 -30 700 -40', 38, 9],
        ['M-300 236 C-120 230 30 220 117 210 C122 254 100 300 84 460', 30, 7],
      ],
      in: [
        [`M-300 84 C-120 80 60 92 140 122 C160 134 146 160 164 178 ${MKA}`, 30, 7],
        [`M-300 320 C-100 306 60 300 128 270 C160 254 146 196 164 178 ${MKA}`, 38, 8],
      ],
    },
    {
      out: [['M-300 330 C-160 316 20 290 112 262 C108 300 88 350 72 460', 44, 7]],
      in: [
        [`M-300 90 C-140 90 50 110 128 158 C142 168 152 176 164 178 ${MKA}`, 30, 7],
        [`M-300 184 C-160 178 0 186 110 188 C136 188 150 182 164 178 ${MKA}`, 34, 9],
        [`M-300 272 C-140 262 40 250 120 218 C140 208 150 186 164 178 ${MKA}`, 28, 6],
      ],
    },
  ]
export function Masks({ items: w }) {
  let { l: t } = useLang(),
    rm = useReduced(),
    [r, i] = useState(0),
    a = w[r],
    flow = (e, t) => (
      <path
        key={e[0]}
        className={`mk-dots ${t}`}
        d={e[0]}
        strokeWidth={e[2]}
        style={{
          '--p': `${e[1]}px`,
          '--d': `${(e[1] / 62).toFixed(2)}s`,
        }}
      />
    )
  return (
    <div className="panel grid gap-6 p-5 sm:p-8 lg:grid-cols-2">
      <div className="maskstage" data-m={r} role="img" aria-label={`${t(a.t)}. ${t(a.v)}`}>
        <svg viewBox="0 0 400 420" preserveAspectRatio="xMidYMax meet" fill="none" aria-hidden="true">
          <defs>
            <clipPath id="mk-lungs">
              <path d="M246 322C226 312 200 338 192 372C188 392 192 404 204 402C222 400 244 396 246 380ZM266 322C286 312 312 338 320 372C324 392 320 404 308 402C290 400 268 396 266 380Z" />
            </clipPath>
          </defs>
          <circle cx="258" cy="160" r="168" fill="#e9a06b" fillOpacity=".28" />
          <circle cx="258" cy="160" r="132" fill="#e9a06b" />
          <path className="mk-haze" d="M-260 62H40M250 96H640M-180 286H110M300 236H700" stroke="#fff6e4" strokeOpacity=".34" strokeWidth="16" strokeLinecap="round" />
          <path
            d="M176 92C170 104 167 114 171 125C166 138 156 150 148 160C145 167 151 171 161 172C160 177 157 179 155 183C153 188 157 190 162 191C156 193 154 198 157 203C161 207 159 211 156 217C155 230 164 237 178 238C194 240 206 240 217 236C221 252 219 266 210 278C194 292 152 300 134 330C120 352 116 390 114 440H394C394 374 384 326 352 306C330 294 312 290 306 274C299 252 299 234 306 212C330 180 336 130 318 88C300 44 250 26 212 38C190 46 178 70 176 92Z"
            fill="#2d6156"
          />
          <path d="M176 92C178 70 190 46 212 38C250 26 300 44 318 88C336 130 330 180 306 212C290 206 280 190 282 168C270 158 262 142 262 122C236 118 200 112 176 92Z" fill="#17352f" />
          <path d="M184 129C190 134 198 134 204 129M248 152C256 140 270 148 266 162C264 172 256 174 252 182" stroke="#fff6e4" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
          <g className="mk-lungs">
            <g clipPath="url(#mk-lungs)">
              <rect x="180" y="308" width="152" height="100" fill="#f8ecd4" />
              <rect
                className="mk-fill"
                x="180"
                y="308"
                width="152"
                height="100"
                fill="#b8323a"
                style={{
                  transform: `scaleY(${Math.max(0.08, a.ok * 0.88)})`,
                }}
              />
            </g>
            <path d="M256 314C256 332 244 336 226 352M256 314C256 332 268 336 286 352" stroke="#f8ecd4" strokeWidth="9" strokeLinecap="round" />
          </g>
          <path d={`M164 178${MKA}`} stroke="#f8ecd4" strokeWidth="15" strokeLinecap="round" />
          <g key={`f${r}`} className="mk-flow">
            {MK[r].out.map((e) => flow(e, 'mk-out'))}
            {MK[r].in.map((e) => flow(e, 'mk-in'))}
          </g>
          <motion.g
            key={`m${r}`}
            initial={{
              opacity: 0,
              x: rm ? 0 : -46,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: rm ? 0 : 0.8,
              ease: SETTLE,
            }}
            stroke="#17352f"
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            {r === 0 && (
              <>
                <path d="M208 170C246 156 290 124 322 100M202 222C236 233 276 233 302 222" stroke="#e9a06b" strokeWidth="6" />
                <path d="M168 133C153 140 139 151 134 166C129 182 130 206 138 222C146 236 164 244 184 243C204 232 215 214 214 194C212 168 194 146 168 133Z" fill="#fffaf0" />
                <path d="M157 144C147 164 145 210 156 233M180 144C197 158 206 176 206 194C205 211 197 226 183 235" strokeOpacity=".35" strokeWidth="2.5" />
                <text x="174" y="199" textAnchor="middle" fontSize="19" fontWeight="700" fontFamily="var(--font-sans)" fill="#17352f" stroke="none" style={{ direction: 'ltr' }}>N95</text>
                <path d="M150 144C155 140 160 137 167 134" strokeWidth="6" />
              </>
            )}
            {r === 1 && (
              <>
                <path d="M216 174C238 140 266 138 266 162C264 192 238 206 218 212" stroke="#9cc4b8" strokeWidth="4" />
                <path d="M152 138C144 150 134 160 131 172C127 192 128 214 136 232C146 244 156 250 168 250L219 216C223 200 222 184 217 170C192 168 168 156 152 138Z" fill="#9cc4b8" fillOpacity=".94" />
                <path d="M132 174C158 186 190 190 220 188M129 200C158 210 190 210 220 204" strokeOpacity=".45" strokeWidth="2.5" />
              </>
            )}
            {r === 2 && (
              <>
                <path
                  d="M168 128C150 140 136 154 133 170C130 196 132 240 140 268C146 286 154 298 164 306C186 300 208 276 238 256C266 240 294 226 312 202C318 184 312 160 296 150C250 152 206 142 168 126Z"
                  fill="#7c2f55"
                  fillOpacity=".9"
                />
                <path d="M142 164C186 186 246 188 306 172M133 206C176 224 236 218 298 198M137 250C168 254 200 244 236 226" stroke="#fff6e4" strokeOpacity=".5" strokeWidth="2.5" />
              </>
            )}
          </motion.g>
        </svg>
      </div>
      <div>
        <div className="grid gap-2">
          {w.map((e, n) => (
            <button key={n} className="bandpick" aria-pressed={n === r} onClick={() => i(n)}>
              <Icon name={n === 0 ? 'check' : 'cross'} size={20} />
              <span>{t(e.t)}</span>
            </button>
          ))}
        </div>
        <p className="display mt-6 text-[clamp(1.6rem,4vw,2.2rem)]" aria-live="polite">
          {t(a.v)}
        </p>
        <p className="mt-2 text-[1.05rem]">{t(a.d)}</p>
        <p className="mt-4 text-[0.95rem]">
          {t({
            en: 'Children: N95 masks have not been tested for wide use in children. A small adult size will probably fit from about age seven, but smaller sizes are not sold.',
            ur: 'بچے: N95 ماسک بچوں کے عام استعمال کے لیے جانچے نہیں گئے۔ بڑوں کا چھوٹا سائز تقریباً سات برس کی عمر سے شاید پورا آئے، مگر اس سے چھوٹے سائز دستیاب نہیں۔',
          })}{' '}
          <SourceChip id="wa-doh" />
        </p>
        <div className="mt-4">
          <SourceChip id={a.src} />
        </div>
        <p className="mt-3 text-[0.85rem] opacity-85">
          {t({
            en: 'The moving dots show the idea: red ones reach the lungs. They are not a measured leak rate.',
            ur: 'چلتے نقطے صرف خیال دکھاتے ہیں: سرخ نقطے پھیپھڑوں تک پہنچتے ہیں۔ یہ رساؤ کی ناپی ہوئی شرح نہیں۔',
          })}
        </p>
      </div>
    </div>
  )
}

/* ------------ a room that clears step by step ------------ */
const RS = `<svg viewBox="0 0 400 440"><defs><linearGradient id="rm-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#86b5a6"/><stop offset="1" stop-color="#f3d3ae"/></linearGradient><radialGradient id="rm-puff"><stop offset="0" stop-color="#75694f" stop-opacity=".6"/><stop offset="1" stop-color="#75694f" stop-opacity="0"/></radialGradient><clipPath id="rm-w"><rect x="66" y="172" width="88" height="88"/></clipPath></defs>
<g class="rm-sun"><circle class="rm-halo" cx="326" cy="62" r="42" fill="#f6c566" opacity=".35"/><circle cx="326" cy="62" r="26" fill="#f6c566"/></g>
<g class="rm-line" transform="translate(-376 160) scale(.8)"><path d="${SKYLINE.MID}"/></g>
<g class="rm-birds" fill="none" stroke="#17352f" stroke-width="3" stroke-linecap="round"><path d="M172 62q9-10 17 0q8-10 17 0"/><path d="M212 40q7-8 13 0q6-8 13 0"/><path d="M226 74q6-7 11 0q5-7 11 0"/></g>
<g class="rm-out"><circle cx="10" cy="110" r="95" style="--d:0s"/><circle cx="210" cy="50" r="90" style="--d:-4s"/><circle cx="390" cy="100" r="100" style="--d:-8s"/><circle cx="-20" cy="320" r="90" style="--d:-6s"/><circle cx="420" cy="310" r="90" style="--d:-2s"/></g>
<rect x="-600" y="397" width="1600" height="300" fill="#17352f"/>
<g stroke="#17352f" stroke-width="3" stroke-linejoin="round"><path d="M70 110V84h46v26M64 84h58" fill="#4f8276"/><rect x="26" y="124" width="348" height="274" fill="#c98a5e"/><rect x="18" y="108" width="364" height="18" rx="3" fill="#b8323a"/><rect x="40" y="138" width="320" height="248" fill="#f8ecd4"/></g>
<path d="M42 318H358V384H42Z" fill="#dfc79d"/><path d="M42 318H358" stroke="#17352f" stroke-opacity=".35" stroke-width="2"/>
<g clip-path="url(#rm-w)"><rect x="66" y="172" width="88" height="88" fill="url(#rm-sky)"/><rect class="rm-smog" x="66" y="172" width="88" height="88" fill="#9c917a"/><g class="rm-out rm-in"><circle cx="80" cy="190" r="40" style="--d:-3s"/><circle cx="136" cy="240" r="42" style="--d:-7s"/></g><g fill="#e4eee2" fill-opacity=".5" stroke="#17352f" stroke-width="3"><rect class="rm-sash" x="66" y="172" width="44" height="88" style="--x:-36px"/><rect class="rm-sash" x="110" y="172" width="44" height="88" style="--x:36px"/></g></g>
<path d="M66 172H154V260H66ZM58 262H162M50 162H170" fill="none" stroke="#17352f" stroke-width="4" stroke-linecap="round"/>
<g fill="#e9a06b" stroke="#17352f" stroke-width="2.5" stroke-linejoin="round"><path class="rm-cur" style="--k:-9deg" d="M58 163h26c-2 36 4 66-6 105H54c6-34 2-68 4-105Z"/><path class="rm-cur" style="--k:-5deg" d="M162 163h-26c2 36-4 66 6 105h24c-6-34-2-68-4-105Z"/></g>
<g stroke="#17352f" stroke-width="3"><rect class="rm-gap" x="298" y="238" width="48" height="147"/><g class="rm-door"><rect x="298" y="238" width="48" height="147" fill="#4f8276"/><path d="M307 250h30v50h-30ZM307 314h30v56h-30Z" fill="none" stroke-width="2"/><circle cx="304" cy="308" r="2.5" fill="#e9a06b" stroke-width="1.5"/></g></g>
<g stroke="#17352f" stroke-width="2.5" stroke-linejoin="round"><rect x="284" y="164" width="54" height="42" fill="#fff6e4"/><path d="M289 201c12-20 20-20 28-8 6-8 11-6 16 8Z" fill="#2f8f83" stroke-width="1.5"/><circle cx="323" cy="177" r="4" fill="#e9a06b" stroke-width="1.5"/></g>
<g class="rm-plant" fill="#2f8f83" stroke="#17352f" stroke-width="2" stroke-linejoin="round"><path d="M142 368c-2-20-13-26-17-36 14 2 19 16 17 36Z"/><path d="M142 368c1-22 9-28 17-34 0 16-6 26-17 34Z"/><path d="M142 368c-5-26-1-38 1-48 7 12 6 32-1 48Z"/></g><path d="M130 366h24l-4 19h-16Z" fill="#b8323a" stroke="#17352f" stroke-width="2.5" stroke-linejoin="round"/>
<g fill="#e2b25d" stroke="#17352f" stroke-width="3"><path d="M180 370v15M280 370v15"/><rect x="176" y="312" width="108" height="46" rx="12"/><rect x="168" y="346" width="124" height="28" rx="9" fill="#e9a06b"/></g>
<g stroke="#17352f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
<g class="rm-p" style="--d:.35s"><path d="M191 350v34M205 350v34" stroke-width="8"/><g class="rm-b" style="--e:0s"><path d="M181 354c0-30 5-43 17-43s17 13 17 43Z" fill="#fff6e4"/><circle cx="198" cy="298" r="12.5" fill="#d9a97e"/><path d="M185.5 297c0-18 25-18 25 0-7-6-18-6-25 0Z" fill="#17352f"/><path d="M193.5 300v.1M202.5 300v.1" stroke-width="3"/><path class="rm-meh" d="M195 306h6" stroke-width="1.8"/><path class="rm-yay" d="M194 304.500q4 4.5 8 0" fill="none" stroke-width="1.8"/></g></g>
<g class="rm-p" style="--d:.18s"><path d="M227 352v22M237 352v22" stroke-width="7"/><g class="rm-b" style="--e:-1.300s"><path d="M219 356c0-23 4-32 13-32s13 9 13 32Z" fill="#b8323a"/><circle cx="232" cy="313" r="10.5" fill="#d9a97e"/><path d="M221.5 312c0-16 21-16 21 0-6-5-15-5-21 0Z" fill="#17352f"/><path d="M228.5 315v.1M235.5 315v.1" stroke-width="2.8"/><path class="rm-meh" d="M229.5 320h5" stroke-width="1.7"/><path class="rm-yay" d="M228.5 318.500q3.5 4 7 0" fill="none" stroke-width="1.7"/></g></g>
<g class="rm-p" style="--d:0s"><path d="M259 350v34M271 350v34" stroke-width="8"/><g class="rm-b" style="--e:-2.200s"><path d="M247 354c0-28 5-40 18-40s18 12 18 40Z" fill="#7c2f55"/><path d="M250 303c0-21 30-21 30 0 0 8 2 14 5 19h-40c3-5 5-11 5-19Z" fill="#a4587c"/><circle cx="265" cy="304" r="10" fill="#d9a97e" stroke-width="1.8"/><path d="M261.5 304v.1M268.5 304v.1" stroke-width="2.8"/><path class="rm-meh" d="M262.5 309h5" stroke-width="1.7"/><path class="rm-yay" d="M261.5 307.500q3.5 4 7 0" fill="none" stroke-width="1.7"/></g></g></g>
<g stroke="#17352f"><rect x="74" y="320" width="44" height="65" rx="8" fill="#fffaf0" stroke-width="3"/><path d="M84 326h16" stroke-width="2.5" stroke-linecap="round"/><circle class="rm-led" cx="109" cy="327" r="3" stroke-width="1.2"/><circle cx="96" cy="346" r="13.5" fill="#efe4cd" stroke-width="2.5"/><g class="rm-fan" fill="#17352f" stroke="none"><ellipse cx="96" cy="340" rx="3.4" ry="6"/><ellipse cx="96" cy="340" rx="3.4" ry="6" transform="rotate(120 96 346)"/><ellipse cx="96" cy="340" rx="3.4" ry="6" transform="rotate(240 96 346)"/></g><rect x="82" y="365" width="28" height="14" fill="#17352f" stroke-width="2"/><g class="rm-old"><rect x="82" y="365" width="28" height="14" fill="#5f5139" stroke-width="2"/><path d="M89 366v12M96 366v12M103 366v12" stroke-width="1.5"/></g><g class="rm-new"><rect x="82" y="365" width="28" height="14" fill="#fff" stroke-width="2"/><path d="M89 366v12M96 366v12M103 366v12" stroke-width="1.5"/></g></g>
<rect class="rm-dark" x="41" y="139" width="318" height="246" fill="#17352f"/>
<g class="rm-lamp"><path class="rm-cone" d="M216 186 164 344H304L252 186Z" fill="#ffe08f"/><path d="M234 138v30" stroke="#17352f" stroke-width="2.5"/><circle class="rm-bulb" cx="234" cy="187" r="6" stroke="#17352f" stroke-width="2"/><path d="M214 186h40l-10-19h-20Z" fill="#b8323a" stroke="#17352f" stroke-width="2.5" stroke-linejoin="round"/></g>
<g class="rm-flow" fill="none" stroke="#2f8f83" stroke-width="3" stroke-linecap="round"><path d="M88 312c-10-26-26-34-30-62"/><path d="M98 312c4-34 44-46 74-60"/><path d="M108 314c26-22 60-10 92-38"/></g>
<g class="rm-wind" fill="none" stroke="#4f9a8c" stroke-width="3" stroke-linecap="round"><path d="M100 196c44-22 66 26 116 6s76-14 120 6"/><path d="M104 218c40-14 60 24 108 10s66-16 96-4"/><path d="M100 240c36-10 60 18 98 12s50-14 84-8"/></g></svg>`
function RA({ v: e }) {
  let { reduced: t, calm: n } = useClarity(),
    r = useRef(null),
    i = useRef(e),
    a = useRef(n),
    o = useRef(() => {})
  ;((i.current = e),
    (a.current = n),
    useEffect(() => {
      let e = r.current,
        n = e.getContext('2d'),
        s = document.createElement('canvas')
      s.width = s.height = 64
      let c = s.getContext('2d'),
        l = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      ;(l.addColorStop(0, 'rgba(104,91,66,.55)'), l.addColorStop(0.55, 'rgba(112,99,75,.24)'), l.addColorStop(1, 'rgba(120,107,84,0)'), (c.fillStyle = l), c.fillRect(0, 0, 64, 64))
      let u = [],
        d = 0,
        f = Math.random,
        p = (e) => {
          let t = i.current,
            n = e ? [44 + f() * 312, 142 + f() * 240] : t[1] && !t[4] ? [312 + f() * 24, 380] : f() < 0.65 ? [76 + f() * 68, 184 + f() * 64] : [312 + f() * 24, 260 + f() * 110],
            r = 24 + f() * 24
          u.push({
            x: n[0],
            y: n[1],
            vx: (f() - 0.5) * 0.8,
            vy: (f() - 0.5) * 0.6,
            r: e ? r : 9,
            R: r,
            a: e ? 1 : 0,
            s: f() * 6.28,
            out: !1,
            eat: !1,
          })
        },
        m = () => {
          let e = i.current
          d += 0.03
          let t = Math.round(140 * (1 - e.filter(Boolean).length / 5) * (e[4] ? 0.35 : 1)),
            n = u.filter((e) => !e.out && !e.eat).length
          for (let e = 0; e < 2 && n < t && u.length < 190; e++) (p(!1), n++)
          if (n > t) {
            let e = 2
            for (let r of u) if (!r.out && !r.eat && ((r.out = !0), n--, --e === 0 || n <= t)) break
          }
          for (let t of u) {
            ;((t.vx += Math.sin(t.y * 0.028 + d * 0.9 + t.s) * 0.024), (t.vy += Math.cos(t.x * 0.024 - d * 0.7 + t.s) * 0.02 - 0.002))
            let n = e[2] ? [96, 346] : t.out && e[4] ? [110, 216] : null
            if (n) {
              let r = n[0] - t.x,
                i = n[1] - t.y,
                a = Math.hypot(r, i) + 1,
                o = ((e[3] ? 0.13 : 0.07) * (t.out ? 2.6 : 1)) / (1 + a / 130)
              ;((t.vx += (r / a) * o), (t.vy += (i / a) * o), a < 22 && (t.eat = !0))
            }
            ;((t.vx *= 0.955),
              (t.vy *= 0.955),
              (t.x += t.vx),
              (t.y += t.vy),
              (t.x < 44 || t.x > 356) && ((t.vx *= -1), (t.x = Math.min(356, Math.max(44, t.x)))),
              (t.y < 142 || t.y > 383) && ((t.vy *= -1), (t.y = Math.min(383, Math.max(142, t.y)))),
              t.eat ? ((t.a -= 0.09), (t.r *= 0.9)) : t.out ? (t.a -= n ? 0.005 : 0.012) : ((t.a = Math.min(1, t.a + 0.025)), t.r < t.R && (t.r += 0.22)))
          }
          u = u.filter((e) => e.a > 0)
        },
        h = () => {
          ;(n.setTransform(1.2, 0, 0, 1.2, 0, 0),
            n.clearRect(0, 0, 400, 440),
            n.save(),
            n.beginPath(),
            n.rect(41.5, 139.5, 317, 245),
            n.clip(),
            u.forEach((e) => {
              ;((n.globalAlpha = e.a * 0.62), n.drawImage(s, e.x - e.r, e.y - e.r, e.r * 2, e.r * 2))
            }),
            n.restore())
        }
      for (let e = 0; e < 130; e++) p(!0)
      for (let e = 0; e < 60; e++) m()
      if (
        (h(),
        (o.current = () => {
          if (t || a.current) {
            for (let e = 0; e < 500; e++) m()
            h()
          }
        }),
        t)
      ) {
        o.current()
        return
      }
      return onFrame(e, () => { if (!a.current) { m(); h() } }, 30)
    }, [t]))
  let s = e.join()
  return (useEffect(() => o.current(), [s]), (<canvas ref={r} width={480} height={528} />))
}
const RH = {
    __html: RS,
  },
  RB = memo(() => <div dangerouslySetInnerHTML={RH} />)
export function Room({ items: E }) {
  let { l: t } = useLang(),
    r = useReduced(),
    { calm: q0 } = useClarity(),
    q1 = useRef(null),
    q2 = useInView(q1, {
      once: !0,
      margin: '0px 0px -30% 0px',
    }),
    [q3, q4] = useState(r ? 5 : 0)
  useEffect(() => {
    if (r || q0) {
      q4(5)
      return
    }
    if (!q2) return
    let e = setInterval(() => q4((t) => (t >= 5 ? (clearInterval(e), t) : t + 1)), 900)
    return () => clearInterval(e)
  }, [q2, r, q0])
  let [i, a] = useState(() => {
    try {
      let e = JSON.parse(localStorage.getItem('lal-room') ?? '[]')
      return E.map((t, n) => !!e[n])
    } catch {
      return E.map(() => !1)
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem('lal-room', JSON.stringify(i))
    } catch {}
  }, [i])
  let c = i.filter(Boolean).length,
    q = i.map((e, t) => e && t < q3)
  return (
    <div className="panel grid overflow-hidden lg:grid-cols-[.9fr_1.1fr]">
      <div
        className="room"
        ref={q1}
        data-lit={q[0]}
        data-door={q[1]}
        data-shut={q[1] && !q[4]}
        data-on={q[2]}
        data-new={q[3]}
        data-clear={q[4]}
        data-good={q.filter(Boolean).length > 3}
        aria-hidden="true"
      >
        <div className="rm-stage">
          <RB />
          <RA v={q} />
        </div>
        <p className="mono" dir="ltr">
          {c}
          {' / '}
          {E.length}
        </p>
      </div>
      <ol className="roomlist">
        {E.map((n, r) => (
          <li key={r}>
            <button
              role="checkbox"
              aria-checked={i[r]}
              onClick={() => {
                ;(q4(5), a(i.map((e, t) => (t === r ? !e : e))))
              }}
            >
              <span className="tick">{i[r] && <Icon name="check" size={18} />}</span>
              <span>
                <strong>{t(n.t)}</strong>
                <span>{t(n.d)}</span>
              </span>
            </button>
            <SourceChip id={n.src} />
          </li>
        ))}
      </ol>
    </div>
  )
}
