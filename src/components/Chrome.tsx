import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang, type Key } from '../i18n'
import { SETTLE } from '../motion'
import { LogoMark } from './Logo'

/* ---------------------------------- SKY ---------------------------------- */
/** The fixed atmosphere: gradient, sun, drifting haze, dust motes and grain. */
export function Sky() {
  const cv = useRef<HTMLCanvasElement>(null)
  const { clarity, calm, reduced } = useClarity()
  const calmRef = useRef(calm)
  calmRef.current = calm

  useEffect(() => {
    if (reduced) return
    const canvas = cv.current!
    const ctx = canvas.getContext('2d')!
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let w = 0
    let h = 0
    let raf = 0
    let c = clarity.get()
    const off = clarity.on('change', (v) => (c = v))
    const n = window.innerWidth < 700 ? 34 : 72
    const motes = Array.from({ length: n }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 2.1 + 0.6,
      vx: (Math.random() * 0.5 + 0.2) * 0.000012,
      ph: Math.random() * 6.28,
      a: Math.random() * 0.5 + 0.25,
    }))
    const resize = () => {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    let prev = performance.now()
    const loop = (t: number) => {
      const dt = Math.min(64, t - prev)
      prev = t
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h)
        const k = 1 - c
        for (const m of motes) {
          if (!calmRef.current) {
            m.x += m.vx * dt
            if (m.x > 1.02) m.x = -0.02
          }
          const y = m.y * h + Math.sin(t / 2600 + m.ph) * 9
          ctx.beginPath()
          ctx.arc(m.x * w, y, m.r, 0, 6.283)
          ctx.fillStyle = `rgba(92,82,64,${(m.a * k * 0.5).toFixed(3)})`
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      off()
    }
  }, [clarity, reduced])

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky-grad" />
      <div className="sun">
        <div className="sun-glow" />
        <div className="sun-disc" />
      </div>
      <div className="haze h1" />
      <div className="haze h2" />
      <div className="haze h3" />
      {!reduced && <canvas ref={cv} className="motes" />}
      <div className="grain" />
    </div>
  )
}

/* ---------------------------------- CURSOR ---------------------------------- */
/** A thin ring that trails the pointer and swells over links. Mouse users only. */
export function Cursor() {
  const { reduced } = useClarity()
  const [fine, setFine] = useState(false)
  const x = useSpring(-100, { stiffness: 260, damping: 28, mass: 0.6 })
  const y = useSpring(-100, { stiffness: 260, damping: 28, mass: 0.6 })
  const s = useSpring(1, { stiffness: 300, damping: 24 })

  useEffect(() => {
    setFine(matchMedia('(pointer: fine)').matches && !reduced)
  }, [reduced])

  useEffect(() => {
    if (!fine) return
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const el = e.target as HTMLElement | null
      s.set(el?.closest('a,button,[role=button]') ? 1.7 : 1)
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [fine, x, y, s])

  if (!fine) return null
  return <motion.div className="cursor" aria-hidden="true" style={{ x, y, scale: s }} />
}

/* ---------------------------------- GAUGE ---------------------------------- */
/** A ruler on the page edge. A small sun climbs it as the page clears. */
export function Gauge() {
  const { clarity } = useClarity()
  const { t } = useLang()
  const top = useTransform(clarity, [0, 1], ['100%', '0%'])
  return (
    <div className="gauge" role="img" aria-label={t('gauge.label')} title={t('gauge.label')}>
      <div className="track" />
      <motion.div className="dot" style={{ top }} />
    </div>
  )
}

/* ---------------------------------- NAV ---------------------------------- */
const LINKS: { to: string; k: Key; end?: boolean }[] = [
  { to: '/', k: 'nav.home', end: true },
  { to: '/ledger', k: 'nav.ledger' },
  { to: '/ulez', k: 'nav.ulez' },
  { to: '/classroom', k: 'nav.classroom' },
  { to: '/about', k: 'nav.about' },
]

function Wordmark() {
  const { lang } = useLang()
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Lahore Air Ledger · لاہور ایئر لیجر">
      <LogoMark size={34} />
      <span className="leading-none">
        <span className="display block max-w-[5.6rem] whitespace-normal text-[0.98rem] leading-[1.05] lg:max-w-none lg:whitespace-nowrap lg:text-[1.05rem]" style={{ fontFamily: lang === 'ur' ? 'var(--font-ur-display)' : undefined, lineHeight: lang === 'ur' ? 1.5 : undefined }}>
          {lang === 'ur' ? 'لاہور ایئر لیجر' : 'Lahore Air Ledger'}
        </span>
      </span>
    </Link>
  )
}

function Controls({ open, setOpen }: { open?: boolean; setOpen?: (b: boolean) => void }) {
  const { t, lang, setLang } = useLang()
  const { calm, setCalm } = useClarity()
  return (
    <div className="flex items-center gap-2">
      <button className={`icon-btn ${setOpen ? 'max-sm:!hidden' : ''}`} aria-label={lang === 'ur' ? 'تلاش اور کمانڈ' : 'Search and commands'} title="Ctrl K" onClick={() => window.dispatchEvent(new Event('lal:palette'))}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2" /><path d="m15.2 15.2 5 5" /></svg>
      </button>
      <button className="icon-btn" aria-pressed={calm} aria-label={calm ? t('breath.on') : t('breath.label')} title={t('breath.label')} onClick={() => setCalm(!calm)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          {calm ? <path d="M8 6v12M16 6v12" /> : <path d="M3 9c3-3 5 3 9 0s6-3 9 0M3 15c3-3 5 3 9 0s6-3 9 0" />}
        </svg>
      </button>
      <div className="seg" role="group" aria-label="Language">
        <span className="seg-thumb" style={{ insetInlineStart: lang === 'en' ? 3 : 'calc(50%)' }} />
        <button aria-pressed={lang === 'en'} onClick={() => setLang('en')} lang="en">EN</button>
        <button aria-pressed={lang === 'ur'} onClick={() => setLang('ur')} lang="ur" style={{ fontFamily: 'var(--font-ur)', lineHeight: 1.9 }}>اردو</button>
      </div>
      {setOpen && (
        <button className="icon-btn lg:hidden" aria-expanded={open} aria-label={open ? t('nav.close') : t('nav.menu')} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      )}
    </div>
  )
}

/** Desktop: a ledger index. Numbered tabs on a ruled strip, a sun that travels to the page you are on. */
function IndexStrip() {
  const { t } = useLang()
  const { scrollYProgress } = useScroll()
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  return (
    <nav className="ix" aria-label="Primary">
      <ol className="ix-list">
        {LINKS.map((l, i) => (
          <li key={l.to}>
            <NavLink to={l.to} end={l.end} className="ix-link">
              {({ isActive }) => (
                <>
                  {isActive && <motion.span layoutId="ix-tab" className="ix-tab" transition={{ type: 'spring', stiffness: 360, damping: 34 }} />}
                  {isActive && <motion.span layoutId="ix-sun" className="ix-sun" transition={{ type: 'spring', stiffness: 260, damping: 22 }} />}
                  <span className="ix-no" aria-hidden="true">0{i}</span>
                  <span className="ix-label" aria-current={isActive ? 'page' : undefined}>{t(l.k)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ol>
      <div className="ix-ruler" aria-hidden="true"><motion.i style={{ scaleX: fill }} /></div>
    </nav>
  )
}

export function Nav() {
  const { t, lang } = useLang()
  const { clarity } = useClarity()
  const loc = useLocation()
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()
  const bar = useSpring(clarity, { stiffness: 120, damping: 24 })

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > 140 && y > prev + 2 && !open)
  })
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <motion.header className="nav" animate={{ y: hidden ? -110 : 0 }} transition={{ duration: 0.6, ease: SETTLE }}>
      {/* desktop */}
      <div className="nav-desk">
        <div className="nd-brand"><Wordmark /><span className="nd-sub mono" aria-hidden="true">PM2.5 · 2019–2025</span></div>
        <IndexStrip />
        <div className="nd-tools"><Controls /></div>
      </div>
      {/* mobile: unchanged bar */}
      <div className="nav-bar lg:!hidden">
        <Wordmark />
        <div className="ms-auto"><Controls open={open} setOpen={setOpen} /></div>
        <div className="nav-progress" aria-hidden="true"><motion.i style={{ scaleX: bar }} /></div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[-1] px-6 pt-28 pb-10"
            style={{ background: 'color-mix(in srgb, var(--bg-mid) 94%, transparent)', backdropFilter: 'blur(22px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <nav className="mx-auto flex max-w-xl flex-col gap-1" aria-label="Mobile">
              {LINKS.map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.08 + i * 0.07, duration: 0.8, ease: SETTLE }}>
                  <NavLink to={l.to} end={l.end} className="display flex items-baseline justify-between border-b border-[var(--color-line)] py-4 text-[2.1rem]" aria-label={t(l.k)}>
                    <span>{t(l.k)}</span>
                    <span className="mono">0{i}</span>
                  </NavLink>
                </motion.div>
              ))}
              <motion.button initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8, ease: SETTLE }} className="btn btn-ghost mt-6 self-start sm:hidden" onClick={() => { setOpen(false); window.dispatchEvent(new Event('lal:palette')) }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2" /><path d="m15.2 15.2 5 5" /></svg>
                {lang === 'ur' ? 'تلاش' : 'Search'}
              </motion.button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

/* ---------------------------------- FOOTER ---------------------------------- */
export function Footer() {
  const { t } = useLang()
  return (
    <footer className="mt-24 border-t border-[var(--color-line)] pb-12 pt-10">
      <div className="wrap grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <p className="max-w-[56ch] text-[0.95rem]">{t('footer.rule')}</p>
        <div className="md:justify-self-end">
          <p className="mono">{t('footer.phase')}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="underline decoration-1 underline-offset-4">
                  {t(l.k)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
