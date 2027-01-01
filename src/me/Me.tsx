import { dock } from '../route'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useClarity } from '../clarity'
import { whenThere } from '../components/Palette'
import { DISTRICTS, PN, pIso, savedDistrict } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang, type Bi } from '../i18n'
import { SETTLE } from '../motion'
import { moving } from '../ticker'
import { Chat } from './Chat'
import { Life } from './Life'
import { LIMIT, type Go, type Reply } from './answers'
import { CLOTHS, FEATHERS, WEAR, setLook, useLook, type Look } from './look'
import { usePortrait } from './usePortrait'
import { forget, ledge, perch, survey, type Place } from './perches'

/**
 * GHUTROO THE PIGEON. He goes from heading to heading as you read, and answers questions about the air when you tap him.
 * He can be picked up, dropped, brushed (rub him), fed and dressed. This file is what you can do with him; Life moves him and Bird draws him.
 */
const read = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}

const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {}
}

const TIPS: Record<string, Bi> = {
  '/': { en: 'Each kite in the sky is a month. The higher it flies, the cleaner the air was. You can drag them.', ur: 'آسمان کی ہر پتنگ ایک مہینہ ہے۔ جتنی اونچی، ہوا اتنی صاف تھی۔ آپ انہیں کھینچ سکتے ہیں۔' },
  '/punjab': { en: 'Press play and watch the whole province change day by day.', ur: 'چلائیں دبائیں اور پورے صوبے کو دن بہ دن بدلتا دیکھیں۔' },
  '/causes': { en: 'Try the slider in the smoke scene. It shows how cold air traps the smoke.', ur: 'دھوئیں کے منظر میں سلائیڈر چلائیں۔ یہ دکھاتا ہے کہ ٹھنڈی ہوا دھوئیں کو کیسے روک لیتی ہے۔' },
  '/today': { en: 'Start with the desk. Tell it where you are and who it is for.', ur: 'میز سے شروع کریں۔ بتائیں آپ کہاں ہیں اور کس کے لیے پوچھ رہے ہیں۔' },
  '/protect': { en: 'Tell the first tool who you are and it changes its advice.', ur: 'پہلے ٹول کو بتائیں آپ کون ہیں، مشورہ اسی کے مطابق بدلے گا۔' },
  '/my-air': { en: 'Pick your dates and district. Then listen to the year.', ur: 'اپنی تاریخیں اور ضلع چنیں۔ پھر پورا سال سنیں۔' },
  '/fly': { en: 'Hold to climb, let go to sink. The smoke below is your district’s real year.', ur: 'اوپر جانے کے لیے دبا کر رکھیں، نیچے آنے کے لیے چھوڑ دیں۔ نیچے کا دھواں آپ کے ضلع کا اصل سال ہے۔' },
  '/ledger': { en: 'This page uses one long record from one place in Lahore, kept apart from the Punjab data.', ur: 'یہ صفحہ لاہور کی ایک جگہ کا طویل ریکارڈ استعمال کرتا ہے، جو پنجاب کے ڈیٹا سے الگ رکھا گیا ہے۔' },
  '/ulez': { en: 'Read what London did, then make your own version for Lahore.', ur: 'پڑھیں لندن نے کیا کیا، پھر لاہور کے لیے اپنا منصوبہ بنائیں۔' },
  '/classroom': { en: 'Everything here works on one shared screen.', ur: 'یہاں سب کچھ ایک مشترکہ اسکرین پر چلتا ہے۔' },
  '/about': { en: 'Found a mistake? This page tells you where each number came from.', ur: 'کوئی غلطی ملی؟ یہ صفحہ بتاتا ہے کہ ہر عدد کہاں سے آیا۔' },
}

const WORN: Bi[] = [
  { en: 'Nothing', ur: 'کچھ نہیں' },
  { en: 'Cap', ur: 'ٹوپی' },
  { en: 'Goggles', ur: 'چشمہ' },
  { en: 'Muffler', ur: 'مفلر' },
  { en: 'Marigold garland', ur: 'گیندے کا ہار' },
  { en: 'Letter', ur: 'خط' },
]

const PLUMAGE: Bi[] = [
  { en: 'Blue grey', ur: 'سرمئی' },
  { en: 'White', ur: 'سفید' },
  { en: 'Rust', ur: 'بھورا' },
  { en: 'Black', ur: 'کالا' },
  { en: 'Pied', ur: 'چتکبرا' },
]

/** Every answer brings him a twig. After seven there is an egg, and after ten it hatches. */
function Nest({ n }: { n: number }) {
  return n < 1 ? null : (
    <svg className="nest" viewBox="0 0 100 56" aria-hidden="true">
      {n >= 7 && n < 10 && (
        <g className="nest-egg">
          <ellipse cx="78" cy="30" rx="8.5" ry="10.5" fill="#fffaf0" stroke="#1d322c" strokeOpacity=".5" strokeWidth="1.4" />
          {n === 9 && <path d="M70 29l4 3 3-4 4 4 5-3" fill="none" stroke="#1d322c" strokeWidth="1.3" />}
        </g>
      )}
      {n >= 10 && (
        <g className="nest-chick">
          <ellipse cx="78" cy="33" rx="11" ry="10" fill="#f0cf86" stroke="#1d322c" strokeOpacity=".5" strokeWidth="1.4" />
          <circle cx="80" cy="20" r="8.5" fill="#f6dda2" stroke="#1d322c" strokeOpacity=".5" strokeWidth="1.4" />
          <path d="M76 12q1-5 4-4M80 11q3-4 5-1" fill="none" stroke="#c9963f" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M87 18 95 20.5 87 23.500Z" fill="#d9823a" />
          <circle cx="83" cy="19" r="1.9" fill="#1d322c" />
        </g>
      )}
      {['M8 34Q50 48 92 33', 'M12 40Q48 52 90 39', 'M4 30Q30 46 70 44', 'M30 45Q66 46 97 29', 'M16 45Q50 57 84 45', 'M2 35Q22 50 52 50', 'M48 50Q80 49 99 36'].slice(0, Math.min(7, n)).map((e, t) => (
        <path key={t} className="twig" d={e} fill="none" stroke={['#7a5230', '#94683f', '#5f3f25'][t % 3]} strokeWidth="4.2" strokeLinecap="round" />
      ))}
    </svg>
  )
}

const count = (k: string) => Math.max(0, Math.floor(Number(read(k))) || 0)

let plumes = 0

/** A feather left behind when he takes off for somewhere far. */
function dropPlume(x: number, y: number) {
  if (plumes++ % 2 || document.documentElement.dataset.lite === '1') return
  const el = document.createElement('i')
  el.className = 'me-plume'
  el.setAttribute('aria-hidden', 'true')
  el.style.transform = `translate(${x}px, ${y - 40}px)`
  document.body.append(el)
  const side = plumes % 4 ? 1 : -1
  const at = (n: number, i: number, a: number, o = 1) => ({ transform: `translate(${x + n * side}px, ${y - 40 + i}px) rotate(${a * side}deg)`, opacity: o })
  el.animate([at(0, 0, 0, 0), at(10, -22, 40), at(44, 8, 88), at(8, 44, 30), at(46, 84, 96), at(16, 122, 40, 0.9), at(36, 160, 80, 0)], { duration: 4200, easing: 'ease-in-out' }).onfinish = () => el.remove()
}

/** One thumbnail of the wardrobe. */
function Thumb({ who }: { who: Look }) {
  const src = usePortrait(who)
  return src ? <img src={src} alt="" draggable={false} /> : <span />
}

export default function Me() {
  const { l, lang, dir } = useLang()
  const { calm, reduced, scrollToY } = useClarity()
  const loc = useLocation()
  const nav = useNavigate()
  const look = useLook()
  const still = calm || reduced
  const rtl = dir === 'rtl'
  const [off, setOff] = useState(() => read('lal-me-off') === '1')
  const [open, setOpen] = useState(false)
  const [dressing, setDressing] = useState(false)
  const [hi, setHi] = useState(false)
  const [coo, setCoo] = useState<{ n: number; t?: Bi }>({ n: 0 })
  const [far, setFar] = useState(false)
  const [stay, setStay] = useState(() => read('lal-me-stay') === '1')
  const [homeX, setHomeX] = useState(() => {
    const e = Number(read('lal-me-x'))
    return e > 0 && e < 1 ? e : 0
  })
  const [size, setSize] = useState(() => ({ W: innerWidth, bird: innerWidth < 641 ? 82 : 116 }))
  const [dust, setDust] = useState(1)
  const [grain, setGrain] = useState(0)
  const [twigs, setTwigs] = useState(() => count('lal-nest'))
  const [sayH, setSayH] = useState(0)
  const [keys, setKeys] = useState({ gap: 0, h: 0 })
  const root = useRef<HTMLDivElement>(null)
  const birdEl = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const sayEl = useRef<HTMLDivElement>(null)
  const life = useRef<Life | null>(null)
  const hold = useRef<{ x: number; y: number; ox: number; oy: number; far: boolean; turns: number; dir: number; px: number } | null>(null)
  const dragged = useRef(false)
  const rub = useRef({ d: 0, t: 0, x: 0 })
  const away = useRef(false)
  const cooed = useRef(-9999)
  const chosen = useRef<string | null>(null)
  const edge = useRef<{ x: number; sink: number } | null>(null)
  const home = DISTRICTS.find((e) => e.id === savedDistrict()) ?? DISTRICTS[0]
  const pm = home.v[PN - 1]
  const measured = home.basis[PN - 1] === 'm'
  const smoggy = pm > LIMIT
  const masked = smoggy && !look.bare
  const say = useCallback((e?: Bi) => {
    setCoo((t) => ({ n: t.n + 1, t: e }))
    life.current?.do('coo')
  }, [])
  const { W, bird } = size
  const unit = bird * 0.42
  const minX = rtl ? 78 : 6
  const maxX = W - bird - (rtl ? 6 : 78)
  const x = homeX ? Math.max(minX, Math.min(maxX, rtl ? W - bird - homeX * W : homeX * W)) : rtl ? 44 - bird / 2 : W - 44 - bird / 2
  const sayW = Math.min(W - 16, 400)
  const sayX = Math.max(8, Math.min(W - sayW - 8, x - 14))
  const birdX = Math.max(sayX + 16, Math.min(sayX + sayW - bird - 16, x))
  const ledgeH = keys.gap ? 0 : dock() // he stands on the phone's bottom bar
  const bottom = (keys.gap ? 6 : 10) + keys.gap + ledgeH
  /** Send him to the best place there is now. Called when something about the page or the window has changed, never on every frame. */
  const settle = useRef((_now?: boolean) => {})
  settle.current = (now = false) => {
    const t = life.current
    if (!t || away.current || t.mode === 'held' || t.mode === 'fall') return
    t.sync()
    // talking: he stands on the window of his own talk
    if (open) { if (sayH) t.go({ key: `window${sayH}|${birdX}|${bottom}`, page: false, face: rtl ? -1 : 1, at: () => ({ x: birdX + bird / 2, y: innerHeight - bottom - sayH + 4 }) }, now); return }
    if (homeX && !(moving() && edge.current)) edge.current = ledge(x + bird / 2, unit, minX + bird / 2, maxX + bird / 2)
    const spot = moving() || !edge.current ? { x: x + bird / 2, sink: unit * 1.35 } : edge.current, up = !!document.querySelector('.to-top')
    // with nowhere on the page to stand: where he was last dropped, on the back-to-top button, or looking over the bottom edge
    const rest: Place = homeX
      ? { key: 'home', page: false, face: rtl ? -1 : 1, at: () => ({ x: spot.x, y: innerHeight - ledgeH - 3 + spot.sink }) }
      : { key: up ? 'button' : 'edge', page: false, front: true, face: rtl ? 1 : -1, at: () => ({ x: x + bird / 2, y: innerHeight - ledgeH - (up ? 66 : 4) + (W > 700 ? 0 : up ? unit * 1.2 : unit * 1.3) }) }
    // on a phone's home page the headline fills the width, so he sits on the reading card under the kites
    const card = W <= 700 && loc.pathname === '/' && !homeX && !stay && !still ? document.querySelector('.kh-tag') : null, c = card?.getBoundingClientRect()
    const onCard: Place | null = card && c && c.top > 150 && c.top < innerHeight - 14 ? { key: 'tag', page: true, face: rtl ? -1 : 1, el: card, at: () => { const r = card.getBoundingClientRect(); return r.width ? { x: W / 2 - 42, y: r.top + 4 } : null } } : null
    let to = stay || still ? rest : (onCard ?? perch(t.place, unit) ?? rest)
    if (chosen.current) { if (to.key === chosen.current || to === rest) to = rest; else chosen.current = null } // dropped somewhere by hand: he stays until the page offers something new
    if (to !== t.place || t.mode === 'stand') t.go(to, now)
  }
  const shownNow = !off
  useEffect(() => {
    if (!shownNow || !birdEl.current || !canvas.current) return
    const e = new Life(birdEl.current, canvas.current, look)
    life.current = e
    e.fit(unit)
    e.x = rtl ? innerWidth + 90 : -90
    e.y = innerHeight * 0.55
    survey()
    e.onleave = dropPlume
    e.onland = (t) => {
      setFar(e.x > innerWidth / 2)
      if (t) {
        if (t.el) {
          window.setTimeout(() => {
            forget(t.el)
            settle.current()
          }, 900)
        }
        return
      }
      chosen.current = perch(null, e.unit)?.key ?? 'home'
      const n = document.documentElement.clientWidth
      const r = e.unit / 0.42
      const i = e.x - r / 2
      const a = document.documentElement.dir === 'rtl'
      const o = Math.max(0.001, Math.min(0.99, (a ? n - r - i : i) / n))
      setHomeX(o)
      write('lal-me-x', o.toFixed(4))
    }
    const t = window.setTimeout(() => settle.current(), 500)
    return () => {
      clearTimeout(t)
      e.end()
      life.current = null
    }
  }, [shownNow])
  useEffect(() => {
    const e = life.current
    if (e) {
      e.look = look
      e.mask = masked
      e.soot = dust / 4
      e.still = still
      e.wake()
    }
  }, [look, masked, dust, still, shownNow])
  useEffect(() => {
    life.current?.fit(unit)
  }, [unit, shownNow])
  useEffect(() => {
    life.current?.watch(open && !dressing)
  }, [open, dressing, shownNow])
  useLayoutEffect(() => {
    settle.current()
  }, [open, sayH, birdX, bottom, x, stay, still, lang, bird])
  useEffect(() => {
    if (!shownNow) return
    let e = 0
    let t = 0
    let n = 0
    const r = () => {
      n = performance.now()
      settle.current()
    }
    const i = () => {
      clearTimeout(e)
      e = window.setTimeout(r, 200)
      if (performance.now() - n > 160) {
        r()
      }
    }
    const a = () => {
      clearTimeout(t)
      t = window.setTimeout(() => {
        if (moving()) return a()
        survey()
        requestAnimationFrame(() => settle.current())
      }, 260)
    }
    const o = new ResizeObserver(a)
    o.observe(document.body)
    addEventListener('scroll', i, { passive: true })
    return () => {
      removeEventListener('scroll', i)
      o.disconnect()
      clearTimeout(t)
      clearTimeout(e)
    }
  }, [shownNow, lang])
  useEffect(() => {
    const e = () => setSize({ W: document.documentElement.clientWidth, bird: innerWidth < 641 ? 82 : 116 })
    e()
    addEventListener('resize', e)
    return () => removeEventListener('resize', e)
  }, [])
  useEffect(() => {
    const e = (e: Event) => {
      write('lal-me-off', '0')
      setOff(false)
      setHi(false)
      setOpen(true)
      setDressing(!!(e as CustomEvent<{ dress?: boolean }>).detail?.dress)
      say()
    }
    addEventListener('lal:me', e)
    return () => removeEventListener('lal:me', e)
  }, [say])
  useLayoutEffect(() => {
    const e = sayEl.current
    if (!open || !e) {
      setSayH(0)
      return
    }
    const t = () => setSayH(e.offsetHeight)
    const n = new ResizeObserver(t)
    n.observe(e)
    t()
    return () => n.disconnect()
  }, [open, dressing])
  useEffect(() => {
    const e = window.visualViewport
    if (!open || !e) {
      setKeys({ gap: 0, h: 0 })
      return
    }
    const t = () => {
      const t = Math.max(0, Math.round(innerHeight - e.height - e.offsetTop))
      setKeys({ gap: t > 80 ? t : 0, h: Math.round(e.height) })
    }
    e.addEventListener('resize', t)
    e.addEventListener('scroll', t)
    t()
    return () => {
      e.removeEventListener('resize', t)
      e.removeEventListener('scroll', t)
    }
  }, [open])
  const path = useRef(loc.pathname)
  useEffect(() => {
    setOpen(false)
    setDressing(false)
    chosen.current = null
    const e = path.current !== loc.pathname
    path.current = loc.pathname
    const t = life.current
    if (!e || !t) return
    if (still) {
      const e = window.setTimeout(() => {
        survey()
        settle.current(true)
      }, 500)
      return () => clearTimeout(e)
    }
    away.current = true
    t.sync()
    const n = document.documentElement.dir === 'rtl' ? -1 : 1
    const r = t.x + n * innerWidth * 0.4
    t.go({ key: 'away', page: false, at: () => ({ x: r, y: -190 }) })
    const i = window.setTimeout(() => {
      t.x = n > 0 ? -110 : innerWidth + 110
      t.y = innerHeight * 0.5
      t.vx = t.vy = 0
      away.current = false
      survey()
      requestAnimationFrame(() => settle.current())
    }, 1500)
    return () => {
      clearTimeout(i)
      away.current = false
    }
  }, [loc.pathname, still])
  useEffect(() => {
    if (off || read('lal-me-hi')) return
    const e = window.setTimeout(() => {
      if (!away.current) {
        setHi(true)
        write('lal-me-hi', '1')
      }
    }, 6e3)
    const t = window.setTimeout(() => setHi(false), 15e3)
    return () => {
      clearTimeout(e)
      clearTimeout(t)
    }
  }, [off])
  useEffect(() => {
    if (off) return
    const e = window.setInterval(() => {
      if (!document.hidden) {
        setDust((e) => Math.min(4, e + 1))
      }
    }, 4e4)
    return () => clearInterval(e)
  }, [off])
  useEffect(() => {
    if (off || still) return
    const e = (e: PointerEvent) => { if (!(hold.current?.far && e.type === 'pointermove')) life.current?.lookAt(e.clientX, e.clientY, e.pointerType === 'mouse' ? 6 : 1.8) }
    const t = (t: PointerEvent) => {
      if (t.pointerType === 'mouse') {
        e(t)
      }
    }
    addEventListener('pointermove', t, { passive: true })
    addEventListener('pointerdown', e, { passive: true })
    return () => {
      removeEventListener('pointermove', t)
      removeEventListener('pointerdown', e)
    }
  }, [off, still, rtl])
  useEffect(() => {
    if (!open) return
    const e = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btn.current?.focus({ preventScroll: true })
      }
    }
    const t = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    addEventListener('keydown', e)
    addEventListener('pointerdown', t)
    return () => {
      removeEventListener('keydown', e)
      removeEventListener('pointerdown', t)
    }
  }, [open])
  useEffect(() => {
    if (open) {
      sayEl.current?.focus({ preventScroll: true })
    }
  }, [open])
  if (off) return null
  const brush = () => {
    const e = dust
    setDust(0)
    setCoo((t) => ({ n: t.n + 1, t: e > 1 ? { en: 'ahh, clean', ur: 'آہا، صاف' } : undefined }))
    life.current?.do('glad')
    const t = btn.current
    if (!still && t?.animate && e)
      for (let n = 0; n < 5 + e * 2; n++) {
        const e = document.createElement('i')
        e.className = 'me-dust'
        e.style.left = `${20 + ((n * 37) % 60)}%`
        e.style.top = `${25 + ((n * 23) % 55)}%`
        t.append(e)
        const r = ((n * 137) % 360) * (Math.PI / 180)
        const i = 40 + ((n * 31) % 40)
        e.animate(
          [
            { transform: 'scale(.6)', opacity: 0.9 },
            { transform: `translate(${Math.cos(r) * i}px, ${Math.sin(r) * i * 0.7 - 24}px) scale(2.4)`, opacity: 0 },
          ],
          { duration: 900 + (n % 4) * 120, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' },
        ).onfinish = () => e.remove()
      }
  }
  const feed = () => {
    if (!grain) {
      setGrain((e) => e + 1)
      window.setTimeout(() => life.current?.do('peck'), still ? 0 : 420)
      window.setTimeout(() => {
        setGrain(0)
        say({ en: 'more, please', ur: 'اور دیں' })
      }, 2100)
    }
  }
  const down = (e: React.PointerEvent) => {
    const t = life.current
    if (!(e.button || !t || away.current)) {
      dragged.current = false
      t.sync()
      hold.current = { x: e.clientX, y: e.clientY, ox: t.x - e.clientX, oy: t.y - e.clientY, far: false, turns: 0, dir: 0, px: e.clientX }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }
  const move = (e: React.PointerEvent) => {
    const t = hold.current
    const n = life.current
    if (!t || !n) {
      const t = performance.now()
      const n = rub.current
      if (t - n.t > 260) {
        n.d = 0
      }
      n.d += Math.abs(e.clientX - (n.x || e.clientX))
      n.x = e.clientX
      n.t = t
      if (e.pointerType === 'mouse' && n.d > 210) {
        n.d = -400
        brush()
      }
      return
    }
    const r = e.clientX - t.x
    const i = e.clientY - t.y
    const a = Math.sign(e.clientX - t.px)
    if (!(!t.far && Math.hypot(r, i) < 7)) {
      if (a && a !== t.dir) {
        t.turns++
        t.dir = a
      }
      t.px = e.clientX
      if (!t.far) {
        t.far = true
        dragged.current = true
        setHi(false)
        n.grab()
      }
      if (t.turns >= 4 && Math.abs(r) < 70 && Math.abs(i) < 60) {
        t.turns = -99
        brush()
      }
      n.drag(e.clientX + t.ox, e.clientY + t.oy)
    }
  }
  const up = () => {
    const e = hold.current
    const t = life.current
    hold.current = null
    if (e?.far && t) {
      if (open || still) {
        t.free()
        if (still && !open) {
          t.onland(null)
        }
        settle.current(still)
      } else {
        t.drop()
      }
    }
  }
  const goTo = (e: Go) => {
    setOpen(false)
    const t = () => {
      if (e.at) {
        whenThere(e.at, (e) => scrollToY(e.getBoundingClientRect().top + scrollY - 90))
      }
    }
    if (loc.pathname === e.to) {
      t()
    } else {
      nav(e.to)
      window.setTimeout(t, 1100)
    }
  }
  const answered = (e: Reply) => {
    if (e.lost) {
      life.current?.do('puzzled')
    } else {
      say()
    }
    setTwigs((e) => {
      const t = Math.min(12, e + 1)
      write('lal-nest', String(t))
      return t
    })
  }
  const lastDay = (e: 'en' | 'ur') => fmtDate(pIso(PN - 1), e)
  const tip = TIPS[loc.pathname] ?? TIPS['/']
  const est = measured ? { en: '', ur: '' } : { en: ' That day is an estimate.', ur: ' یہ دن تخمینہ ہے۔' }
  const first = {
    src: ['paqi-data', 'crea-punjab'],
    say:
      pm > LIMIT
        ? look.bare
          ? {
              en: `Salam! I took my mask off, but the air did not get better. ${home.en} averaged ${pm} µg/m³ on ${lastDay('en')}, over Punjab’s limit of ${LIMIT}.${est.en} Ask me about any district or date.`,
              ur: `السلام علیکم! میں نے ماسک اتار دیا، مگر ہوا بہتر نہیں ہوئی۔ ${lastDay('ur')} کو ${home.ur} کا اوسط ${pm} مائیکروگرام تھا، پنجاب کی حد ${LIMIT} سے اوپر۔${est.ur} کسی بھی ضلع یا تاریخ کا پوچھیں۔`,
            }
          : {
              en: `Salam! My mask is on because ${home.en} averaged ${pm} µg/m³ on ${lastDay('en')}, over Punjab’s limit of ${LIMIT}.${est.en} Ask me about any district or date. ${tip.en}`,
              ur: `السلام علیکم! میں نے ماسک اس لیے پہنا ہے کہ ${lastDay('ur')} کو ${home.ur} کا اوسط ${pm} مائیکروگرام تھا، پنجاب کی حد ${LIMIT} سے اوپر۔${est.ur} کسی بھی ضلع یا تاریخ کا پوچھیں۔ ${tip.ur}`,
            }
        : {
            en: `Salam! No mask today. ${home.en} averaged ${pm} µg/m³ on ${lastDay('en')}, within Punjab’s limit of ${LIMIT}.${est.en} Ask me about any district or date. ${tip.en}`,
            ur: `السلام علیکم! آج ماسک نہیں۔ ${lastDay('ur')} کو ${home.ur} کا اوسط ${pm} مائیکروگرام تھا، پنجاب کی حد ${LIMIT} کے اندر۔${est.ur} کسی بھی ضلع یا تاریخ کا پوچھیں۔ ${tip.ur}`,
          },
  }
  const pop = still
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.12 } }, transition: { duration: 0.15 } }
    : { initial: { opacity: 0, scale: 0.8, y: 26 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.9, y: 16, transition: { duration: 0.2 } }, transition: { duration: 0.46, ease: SETTLE } }
  return (
    <div className="me no-print" ref={root} data-open={open}>
      <AnimatePresence>
        {open && (
          <motion.div
            key="say"
            {...pop}
            ref={sayEl}
            tabIndex={-1}
            role="dialog"
            aria-label={l({ en: 'Talk to Ghutroo the pigeon', ur: 'غٹرو کبوتر سے بات کریں' })}
            className="me-say"
            data-chat={!dressing}
            data-kb={keys.gap > 0}
            style={{ outline: 0, left: sayX, width: sayW, bottom, maxHeight: keys.h ? Math.min(620, keys.h - ledgeH - bird - (keys.gap ? 78 : 50)) : undefined, transformOrigin: `${birdX - sayX + bird / 2}px 100%` }}
          >
            {dressing ? (
              <div className="me-dress">
                <button
                  className="me-x"
                  aria-label={l({ en: 'Close', ur: 'بند کریں' })}
                  onClick={() => {
                    setOpen(false)
                    btn.current?.focus({ preventScroll: true })
                  }}
                >
                  ×
                </button>
                <h2 className="display">{l({ en: 'Dress Ghutroo', ur: 'غٹرو کو سجائیں' })}</h2>
                <fieldset className="me-row">
                  <legend>{l({ en: 'Wearing', ur: 'پہناوا' })}</legend>
                  <div className="me-wear" role="radiogroup">
                    {WEAR.map((t, n) => (
                      <button
                        key={n}
                        role="radio"
                        aria-checked={look.wear === n}
                        aria-label={l(WORN[n])}
                        title={l(WORN[n])}
                        onClick={() => {
                          setLook({ wear: n })
                          say()
                        }}
                      >
                        <Thumb who={{ ...look, wear: n }} />
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="me-row">
                  <legend>{l({ en: 'Feathers', ur: 'پر' })}</legend>
                  <div className="me-opts" role="radiogroup">
                    {FEATHERS.map((t, n) => (
                      <button
                        key={n}
                        className="me-dot"
                        role="radio"
                        aria-checked={look.feather === n}
                        aria-label={l(PLUMAGE[n])}
                        title={l(PLUMAGE[n])}
                        style={{ ['--c' as string]: `linear-gradient(135deg, ${t[0]} 46%, ${t[1]} 46% 62%, ${t[2]} 62%)` }}
                        onClick={() => setLook({ feather: n })}
                      />
                    ))}
                  </div>
                </fieldset>
                {smoggy && (
                  <fieldset className="me-row">
                    <legend>{l({ en: 'Mask', ur: 'ماسک' })}</legend>
                    <div className="seg2" role="group">
                      {[false, true].map((t) => (
                        <button
                          key={String(t)}
                          aria-pressed={!!look.bare === t}
                          onClick={() => {
                            setLook({ bare: t })
                            say()
                          }}
                        >
                          {l(t ? { en: 'Off', ur: 'اتاریں' } : { en: 'On smoggy days', ur: 'سموگ والے دن' })}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {look.wear > 0 && (
                  <fieldset className="me-row">
                    <legend>{l({ en: 'Colour', ur: 'رنگ' })}</legend>
                    <div className="me-opts" role="radiogroup">
                      {CLOTHS.map((t, n) => (
                        <button
                          key={t}
                          className="me-dot"
                          role="radio"
                          aria-checked={look.cloth === n}
                          aria-label={l({ en: `Colour ${n + 1} of ${CLOTHS.length}`, ur: `رنگ ${n + 1}` })}
                          style={{ ['--c' as string]: t }}
                          onClick={() => setLook({ cloth: n })}
                        />
                      ))}
                    </div>
                  </fieldset>
                )}
                <div className="me-foot">
                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      setDressing(false)
                      say()
                    }}
                  >
                    {l({ en: 'Back to the talk', ur: 'واپس بات چیت پر' })}
                  </button>
                </div>
                <p className="!text-[0.85rem]">{l({ en: 'Saved on this device only.', ur: 'صرف اسی ڈیوائس پر محفوظ۔' })}</p>
              </div>
            ) : (
              <Chat
                first={first}
                mask={smoggy ? !look.bare : null}
                onMask={() => {
                  setLook({ bare: !look.bare })
                  say()
                }}
                onAsk={() => life.current?.do('think')}
                onAnswer={answered}
                onGo={goTo}
                onFeed={feed}
                onBrush={brush}
                onDress={() => setDressing(true)}
                onHide={() => {
                  write('lal-me-off', '1')
                  setOff(true)
                }}
                onClose={() => {
                  setOpen(false)
                  btn.current?.focus({ preventScroll: true })
                }}
                stay={stay}
                onStay={() => {
                  write('lal-me-stay', stay ? '0' : '1')
                  setStay(!stay)
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {open && !!sayH && twigs > 0 && (
        <div className="me-nest" style={{ left: birdX, bottom: bottom + sayH - 9, width: bird }}>
          <Nest n={twigs} />
        </div>
      )}
      <div className="me-page">
        <div className="me-bird" ref={birdEl} data-far={far} style={{ ['--b' as string]: `${bird}px` }}>
          <canvas ref={canvas} aria-hidden="true" />
          {hi && !open && (
            <motion.button
              {...pop}
              className="me-hi"
              onClick={() => {
                setHi(false)
                setOpen(true)
                say()
              }}
            >
              {l({ en: 'Salam! I am Ghutroo. Ask me about your air, or pick me up.', ur: 'السلام علیکم! میں غٹرو ہوں۔ اپنی ہوا کا پوچھیں، یا مجھے اٹھائیں۔' })}
            </motion.button>
          )}
          <button
            ref={btn}
            className="me-btn"
            aria-expanded={open}
            aria-label={l({ en: 'Ghutroo the pigeon: ask a question', ur: 'غٹرو کبوتر: سوال پوچھیں' })}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onDragStart={(e) => e.preventDefault()}
            onClick={() => {
              if (dragged.current) {
                dragged.current = false
              } else {
                setHi(false)
                setDressing(false)
                setOpen((e) => !e)
                if (!open) {
                  say()
                }
              }
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && !open && !hold.current && life.current?.mode === 'stand' && performance.now() - cooed.current > 5e3) {
                cooed.current = performance.now()
                say()
              }
            }}
          >
            {coo.n > 0 && !still && (
              <span key={coo.n} className="me-coo" aria-hidden="true">
                {l(coo.t ?? { en: 'ghutar ghoon', ur: 'غٹرغوں' })}
              </span>
            )}
          </button>
          {grain > 0 && (
            <span className="me-grain" aria-hidden="true">
              {Array.from({ length: 7 }, (e, t) => (
                <i key={t} style={{ left: `${(rtl ? -4 : 52) + ((t * 29) % 46)}%`, animationDelay: `${t * 45}ms, ${900 + t * 130}ms` }} />
              ))}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
