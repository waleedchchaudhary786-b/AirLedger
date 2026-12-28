import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { useClarity, useClarityRange } from '../clarity'
import { useLang } from '../i18n'
import { BANDS, bandOf } from '../bands'
import { OPEN } from '../brand'
import { DISTRICTS, I26, PMETA, PN, pIso, saveDistrict, savedDistrict } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { MONTHS_LABEL } from '../data/months'
import { useLook } from '../me/look'
import { usePortrait } from '../me/usePortrait'
import { drawKite, heightOf, seeded } from '../paint'
import { paintOn } from '../painter'
import { onFrame } from '../ticker'
import { Icon, PageHead, SourceChip } from '../components/Bits'
import { DistrictSelect } from '../components/DistrictBits'
import { NextPage } from '../components/Extras'

/**
 * FLY THE YEAR. The smoke is real: its height is the district's PM2.5 for that day, on the same fixed scale as the kites on Home.
 * Hold to climb, let go to sink. Smoke wears the cloth out. Nothing about the course is invented or eased to make it playable.
 */
type Mode = 'ready' | 'fly' | 'cut' | 'home'
const DAYS_PER_S = 6.4
const puff = (() => { let c: HTMLCanvasElement | null = null; return () => { if (c) return c; c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d')!, g = x.createRadialGradient(48, 48, 4, 48, 48, 48); g.addColorStop(0, 'rgba(132,117,92,.85)'); g.addColorStop(0.55, 'rgba(124,109,86,.42)'); g.addColorStop(1, 'rgba(120,106,84,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); return c } })()

export default function Fly() {
  useClarityRange(0.55, 1)
  const { l, lang } = useLang()
  const { reduced } = useClarity()
  const [sel, setS] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict()))
  const [year, setYear] = useState(2026)
  const [mode, setMode] = useState<Mode>('ready')
  const [end, setEnd] = useState({ day: 0, smoke: 0, best: 0 })
  const cv = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null)
  const dateEl = useRef<HTMLSpanElement>(null), valEl = useRef<HTMLSpanElement>(null), cloth = useRef<HTMLElement>(null)
  const D = DISTRICTS[sel], a = year === 2025 ? 0 : I26, n = (year === 2025 ? I26 : PN) - a
  const v = useMemo(() => D.v.slice(a, a + n), [D, a, n])
  const key = `lal-fly-${D.id}-${year}`
  const g = useRef({ t: -5, y: 0, vy: 0, up: false, life: 1, hit: new Set<number>(), got: new Set<number>(), rot: 0, cutT: 0, shown: -1, tail: Array.from({ length: 12 }, () => ({ x: 0, y: 0 })) })
  const modeR = useRef(mode); modeR.current = mode
  const pick = (i: number) => { setS(i); saveDistrict(DISTRICTS[i].id); setMode('ready') }

  const reset = useCallback(() => { const s = g.current, H = cv.current?.clientHeight || 420, y0 = Math.max(34, Math.min(H * 0.3, H * (0.9 - 0.73 * heightOf(v[0])) - 0.15 * H)); Object.assign(s, { t: -5, y: y0, vy: 0, up: false, life: 1, rot: 0, cutT: 0, shown: -1 }); s.hit.clear(); s.got.clear(); s.tail.forEach((p) => { p.x = 0; p.y = s.y }) }, [v])
  useEffect(reset, [reset, sel, year])
  const start = () => { reset(); setMode('fly'); cv.current?.focus({ preventScroll: true }) }

  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!, roof = document.createElement('canvas'), R = seeded(17), wob = Array.from({ length: 64 }, () => R())
    let W = 0, H = 0, ready = false
    const size = () => { if (!stage.current) return; W = c.clientWidth; H = c.clientHeight; const q = Math.min(1.75, devicePixelRatio || 1); c.width = W * q; c.height = H * q; x.setTransform(q, 0, 0, q, 0, 0); if (g.current.y === 0) g.current.y = H * 0.3 }
    size(); const ro = new ResizeObserver(() => { size(); frame(performance.now(), 0) }); ro.observe(stage.current!)
    paintOn(roof, { kind: 'roofs', w: 1500, h: 230, far: 120, near: 66 }).then(() => { ready = true })
    const top = (d: number) => { const q = Math.max(0, Math.min(n - 1, d)), i = Math.floor(q), f = q - i, e = f * f * (3 - 2 * f), A = heightOf(v[i]), B = heightOf(v[Math.min(n - 1, i + 1)]); return H - H * (0.1 + 0.73 * (A + (B - A) * e)) }
    const finish = (m: Mode) => { const s = g.current, day = Math.max(0, Math.min(n - 1, Math.floor(s.t))); let best = day; try { best = Math.max(day, +(localStorage.getItem(key) ?? 0)); localStorage.setItem(key, String(best)) } catch { /* private mode */ } setEnd({ day, smoke: s.hit.size, best }); setMode(m) }
    const frame = (now: number, dt: number) => {
      const s = g.current, P = Math.max(26, W / 27), KX = W * (W < 600 ? 0.24 : 0.28), u = H / 460, fly = modeR.current === 'fly', T = now / 1000
      if (fly && dt) {
        if (!s.cutT) {
          s.t += dt * DAYS_PER_S * Math.min(1, 0.55 + Math.max(0, s.t + 5) * 0.05)
          s.vy += (s.up ? -1650 : 1180) * u * dt; s.vy = Math.max(-400 * u, Math.min(400 * u, s.vy)); s.y += s.vy * dt
          if (s.y < 20) { s.y = 20; s.vy = Math.max(0, s.vy) }
          const sy = top(s.t), deep = (s.y + 11 * u - sy) / (60 * u)
          if (s.y > H - 14) { s.y = H - 14; s.vy = Math.min(0, s.vy) }
          if (s.t >= 0 && deep > 0) { s.life -= dt * (0.34 + 0.5 * Math.min(1, deep)); s.hit.add(Math.floor(s.t)) } else s.life = Math.min(1, s.life + dt * 0.055)
          const day = Math.floor(s.t)
          if (day >= 0 && v[day] <= OPEN && !s.got.has(day)) { s.got.add(day); s.life = Math.min(1, s.life + 0.3) }
          if (s.life <= 0) { s.life = 0; s.cutT = now; s.vy = -160 * u }
          else if (s.t >= n - 1) finish('home')
        } else { s.vy += 760 * u * dt; s.y += s.vy * dt; s.rot += dt * 6; if (now - s.cutT > 1500) { finish('cut') } }
        s.rot += s.cutT ? 0 : ((s.vy / (400 * u)) * 0.55 - s.rot) * Math.min(1, dt * 9)
        const day = Math.max(0, Math.min(n - 1, Math.floor(s.t)))
        if (day !== s.shown) { s.shown = day; if (dateEl.current) dateEl.current.textContent = fmtDate(pIso(a + day), lang); if (valEl.current) { valEl.current.textContent = `${D.basis[a + day] === 'm' ? '' : '≈'}${v[day]}`; valEl.current.parentElement!.style.setProperty('--b', BANDS[bandOf(v[day]).i].color) } }
        if (cloth.current) cloth.current.style.transform = `scaleX(${s.life.toFixed(3)})`
      }
      // ---- picture
      x.clearRect(0, 0, W, H)
      if (ready) { const rw = 1500 * 0.9, off = ((s.t + 5) * P * 0.22) % rw; for (let X = -off; X < W; X += rw) x.drawImage(roof, X, H - 230 * 0.9, rw, 230 * 0.9) }
      const d0 = s.t - KX / P, d1 = s.t + (W - KX) / P, X = (d: number) => KX + (d - s.t) * P
      x.font = `600 ${lang === 'ur' ? 15 : 14}px ${lang === 'ur' ? 'Gulzar' : "'Hanken Grotesk Variable'"}`; x.textAlign = 'center'
      for (let d = Math.max(0, Math.floor(d0)); d <= Math.min(n - 1, d1); d++) { const iso = pIso(a + d); if (iso.endsWith('-01')) { x.strokeStyle = 'rgba(23,53,47,.32)'; x.lineWidth = 1; x.setLineDash([3, 6]); x.beginPath(); x.moveTo(X(d), 34); x.lineTo(X(d), H); x.stroke(); x.setLineDash([]); x.fillStyle = '#17352f'; x.fillText(MONTHS_LABEL[lang][+iso.slice(5, 7) - 1], X(d), 24) } }
      const crest = (dy: number, k: number) => { x.beginPath(); x.moveTo(-4, H + 4); for (let px = -4; px <= W + 12; px += 12) { const d = s.t + (px - KX) / P; x.lineTo(px, (d < -0.5 ? H - H * 0.02 : top(d)) + dy + Math.sin(d * 1.9 * k + T * 1.6) * 5 * u) } x.lineTo(W + 12, H + 4); x.closePath() }
      crest(-13 * u, 0.7); x.fillStyle = 'rgba(158,143,115,.45)'; x.fill()
      crest(0, 1); const G = x.createLinearGradient(0, H * 0.15, 0, H); G.addColorStop(0, 'rgba(112,98,77,.95)'); G.addColorStop(1, 'rgba(66,58,47,.97)'); x.fillStyle = G; x.fill()
      const spr = puff()
      for (let d = Math.max(0, Math.floor(d0) - 1); d <= Math.min(n - 1, d1 + 1); d++) for (let k = 0; k < 2; k++) { const w = wob[(d * 2 + k) % 64], q = d + k * 0.5, r = (24 + w * 26) * u * (1 + 0.1 * Math.sin(T * 1.3 + d)); x.globalAlpha = 0.75; x.drawImage(spr, X(q) - r + (w - 0.5) * 14, top(q) - r * 0.62 + Math.sin(T * 1.1 + d * 1.7) * 4, r * 2, r * 1.5) }
      x.globalAlpha = 1
      for (let d = Math.max(0, Math.floor(d0)); d <= Math.min(n - 1, d1); d++) if (v[d] <= OPEN && !s.got.has(d)) drawKite(x, X(d), top(d) - 62 * u + Math.sin(T * 2 + d) * 5, 9 * u, 3, 0.2)
      // ribbon, string, kite
      const ky = modeR.current === 'ready' ? s.y + Math.sin(T * 1.2) * 8 : s.y, kr = modeR.current === 'ready' ? Math.sin(T * 1.2 + 1) * 0.16 : s.rot, sz = (W < 600 ? 17 : 21) * Math.max(0.85, u), tl = s.tail
      tl[0].x = KX - Math.sin(kr) * sz; tl[0].y = ky + Math.cos(kr) * sz * 1.3
      const f = dt ? Math.min(1, dt * 26) : 1
      for (let i = 1; i < tl.length; i++) { tl[i].x += (tl[i - 1].x - 8.5 - tl[i].x) * f; tl[i].y += (tl[i - 1].y + Math.sin(T * 9 - i * 0.7) * 1.6 + 1.2 - tl[i].y) * f }
      if (!s.cutT) { x.strokeStyle = 'rgba(23,53,47,.7)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(KX, ky); x.quadraticCurveTo(KX - W * 0.08, (ky + H) / 2 + 40, -10, H - 20); x.stroke() }
      if (modeR.current !== 'home' && modeR.current !== 'cut') { x.strokeStyle = '#b8323a'; x.lineWidth = 3.4; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(tl[0].x, tl[0].y); tl.forEach((p) => x.lineTo(p.x, p.y)); x.stroke(); drawKite(x, KX, ky, sz, 0, kr); if (s.life < 0.97) { x.save(); x.globalAlpha = (1 - s.life) * 0.7; x.translate(KX, ky); x.rotate(kr); x.fillStyle = '#4a4034'; x.beginPath(); x.moveTo(0, -sz); x.lineTo(sz, 0); x.lineTo(0, sz); x.lineTo(-sz, 0); x.fill(); x.restore() } }
    }
    if (reduced && mode === 'ready') { frame(0, 0); const id = setTimeout(() => frame(0, 0), 500); return () => { clearTimeout(id); ro.disconnect() } }
    const stop = onFrame(c, frame)
    return () => { stop(); ro.disconnect() }
  }, [v, n, a, D, key, lang, reduced, mode])

  useEffect(() => {
    if (mode !== 'fly') return
    const dn = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); g.current.up = true } }, up = (e: KeyboardEvent) => { if (e.code === 'Space' || e.code === 'ArrowUp') g.current.up = false }
    const off = () => { g.current.up = false }
    addEventListener('keydown', dn); addEventListener('keyup', up); addEventListener('pointerup', off); addEventListener('pointercancel', off); addEventListener('blur', off)
    stage.current?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
    return () => { removeEventListener('keydown', dn); removeEventListener('keyup', up); removeEventListener('pointerup', off); removeEventListener('pointercancel', off); removeEventListener('blur', off) }
  }, [mode, reduced])

  const when = fmtDate(pIso(a + end.day), lang), done = mode === 'home', other = DISTRICTS.findIndex((d) => d.id === (D.id === 'chakwal' ? 'lahore' : 'chakwal')), O = DISTRICTS[other]
  const [said, setSaid] = useState(false)
  const share = async () => {
    const text = l(done ? { en: `I flew a kite over ${D.en}’s smoke for all of ${year}. The smoke is real daily PM2.5.`, ur: `میں نے ${D.ur} کے دھوئیں کے اوپر پورا ${year} پتنگ اڑائی۔ دھواں اصل روزانہ PM2.5 ہے۔` } : { en: `My kite over ${D.en} lasted until ${when}. The smoke is real daily PM2.5.`, ur: `${D.ur} پر میری پتنگ ${when} تک اڑی۔ دھواں اصل روزانہ PM2.5 ہے۔` }) + ' https://waleedchchaudhary786-b.github.io/AirLedger/#/fly'
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); setSaid(true); setTimeout(() => setSaid(false), 2200) } } catch { /* cancelled */ }
  }
  const me = usePortrait(useLook(), 232, mode === 'cut' ? { hr: 0.7, hp: -0.2, soot: 1 } : mode === 'home' ? { open: 1, flap: 0.8, tip: -0.3 } : undefined)
  return (
    <>
      <PageHead kind="fly" title={{ en: 'Fly over a real year.', ur: 'ایک اصل سال کے اوپر اڑائیں۔' }} desc={{ en: 'The smoke below you is your district’s air, day by day. Keep the kite above it.', ur: 'نیچے کا دھواں آپ کے ضلع کی ہوا ہے، دن بہ دن۔ پتنگ کو اس کے اوپر رکھیں۔' }} />
      <Sheet id="game">
        <div className="mb-4 flex flex-wrap items-end gap-3"><div className="w-full max-w-xs"><DistrictSelect id="fly-d" sel={sel} onSel={pick} label={{ en: 'District', ur: 'ضلع' }} /></div><div className="seg2" role="group" aria-label={l({ en: 'Year', ur: 'سال' })}>{[2025, 2026].map((y) => <button key={y} aria-pressed={y === year} onClick={() => { setYear(y); setMode('ready') }}>{y}</button>)}</div></div>
        <div ref={stage} className="fly" data-mode={mode} dir="ltr">
          <canvas ref={cv} tabIndex={0} role="application" aria-label={l({ en: 'Kite game. Hold the space bar to climb, let go to sink.', ur: 'پتنگ کا کھیل۔ اوپر جانے کے لیے اسپیس دبائے رکھیں، نیچے آنے کے لیے چھوڑ دیں۔' })} onPointerDown={(e) => { if (mode === 'fly') { e.preventDefault(); g.current.up = true } }} onContextMenu={(e) => e.preventDefault()} />
          <div className="fly-hud" dir={lang === 'ur' ? 'rtl' : 'ltr'} aria-hidden="true"><span ref={dateEl}>{fmtDate(pIso(a), lang)}</span><b dir="ltr"><span ref={valEl}>{v[0]}</span><small>µg/m³</small></b><span className="fly-cloth" title={l({ en: 'Cloth left', ur: 'باقی کپڑا' })}><i ref={cloth} /></span></div>
          {mode !== 'fly' && (
            <div className="fly-card" dir={lang === 'ur' ? 'rtl' : 'ltr'} aria-live="polite">
              {me ? <img className="fly-me" src={me} width={116} height={116} alt="" /> : <span className="fly-me" />}
              {mode === 'ready' ? (
                <><p className="display">{l({ en: 'Hold to climb. Let go to sink.', ur: 'اوپر جانے کے لیے دبائے رکھیں۔ نیچے آنے کے لیے چھوڑ دیں۔' })}</p><p>{l({ en: 'Smoke wears out the cloth. When it is gone, the string snaps.', ur: 'دھواں کپڑا گھسا دیتا ہے۔ کپڑا ختم تو ڈور کٹ گئی۔' })}</p><button className="btn" onClick={start}><Icon name="play" size={18} /><span>{l({ en: `Fly over ${D.en}, ${year}`, ur: `${D.ur}، ${year} پر اڑائیں` })}</span></button></>
              ) : (
                <><p className="display">{done ? l({ en: 'You flew the whole record.', ur: 'آپ نے پورا ریکارڈ پار کر لیا۔' }) : l({ en: `Cut down on ${when}.`, ur: `${when} کو کٹ گئی۔` })}</p>
                  <p>{done ? l({ en: `${end.smoke} of ${n} days got smoke on the cloth.`, ur: `${n} میں سے ${end.smoke} دن کپڑے پر دھواں لگا۔` }) : l({ en: `That day ${D.en} averaged ${D.basis[a + end.day] === 'm' ? '' : 'an estimated '}${v[end.day]} µg/m³. You passed ${end.day} of ${n} days. Your best is ${end.best}.`, ur: `اس دن ${D.ur} کا ${D.basis[a + end.day] === 'm' ? '' : 'تخمینی '}اوسط ${v[end.day]} مائیکروگرام تھا۔ آپ نے ${n} میں سے ${end.day} دن پار کیے۔ آپ کا بہترین ${end.best} ہے۔` })}</p>
                  <div className="flex flex-wrap justify-center gap-2"><button className="btn" onClick={start}><Icon name="reset" size={18} /><span>{l({ en: 'Fly again', ur: 'دوبارہ اڑائیں' })}</span></button><button className="btn btn-glaze" onClick={() => pick(other)}>{l({ en: `Try ${O.en}`, ur: `${O.ur} آزمائیں` })}</button><button className="btn btn-glaze" onClick={share}><Icon name={said ? 'check' : 'link'} size={18} /><span>{said ? l({ en: 'Copied', ur: 'نقل ہو گیا' }) : l({ en: 'Share', ur: 'شیئر کریں' })}</span></button></div></>
              )}
            </div>
          )}
        </div>
        <p className="mt-4 max-w-[72ch]">{l({ en: `One step is one day. The top of the smoke is that day’s PM2.5, on the same fixed scale as the kites on Home, so a hard month here was a hard month to breathe. Small suns are open-sky days, at ${OPEN} µg/m³ or less, and they mend the cloth. ≈ marks PAQI’s estimates. The record ends on ${fmtDate(PMETA.last, 'en')}.`, ur: `ایک قدم ایک دن ہے۔ دھوئیں کی اونچائی اس دن کا PM2.5 ہے، اسی پیمانے پر جو ہوم کی پتنگوں کا ہے، یعنی یہاں کا مشکل مہینہ سانس لینے کے لیے بھی مشکل تھا۔ چھوٹے سورج کھلے آسمان کے دن ہیں، ${OPEN} مائیکروگرام یا کم، اور وہ کپڑا ٹھیک کرتے ہیں۔ ≈ PAQI کے تخمینے کا نشان ہے۔ ریکارڈ ${fmtDate(PMETA.last, 'ur')} پر ختم ہوتا ہے۔` })} <SourceChip id="paqi-data" /></p>
      </Sheet>
      <NextPage to="/my-air" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'What did you breathe?', ur: 'آپ نے کیا سانس لیا؟' }} />
    </>
  )
}
