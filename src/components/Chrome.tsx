import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang, type Key } from '../i18n'
import { SETTLE } from '../motion'
import { LogoMark } from './Logo'
import { BRAND } from '../brand'
import { Icon } from './Bits'
import { PaperSky } from './PaperSky'
import { openSmoke } from './SmokeScreen'

/* ---------------------------------- NAV ---------------------------------- */
const LINKS: { to: string; k: Key; end?: boolean }[] = [
  { to: '/', k: 'nav.home', end: true },
  { to: '/today', k: 'nav.today' },
  { to: '/punjab', k: 'nav.punjab' },
  { to: '/my-air', k: 'nav.myair' },
  { to: '/ledger', k: 'nav.ledger' },
  { to: '/causes', k: 'nav.causes' },
  { to: '/protect', k: 'nav.protect' },
  { to: '/ulez', k: 'nav.ulez' },
  { to: '/classroom', k: 'nav.classroom' },
  { to: '/about', k: 'nav.about' },
]

function Wordmark({ light = false, both = false }: { light?: boolean; both?: boolean }) {
  const { lang } = useLang()
  return (
    <Link to="/" className="wm" aria-label={`${BRAND.name.en} · ${BRAND.name.ur}`}>
      <LogoMark size={42} light={light} />
      {(both || lang === 'en') && <span className="wm-en" lang="en" dir="ltr">{BRAND.name.en}</span>}
      {(both || lang === 'ur') && <span className="wm-ur" lang="ur" dir="rtl">{BRAND.name.ur}</span>}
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
        <button className="icon-btn nav-burger" aria-expanded={open} aria-label={open ? t('nav.close') : t('nav.menu')} onClick={() => setOpen(!open)}>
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
  const { reduced, calm } = useClarity()
  const [hot, setHot] = useState<string | null>(null)
  return (
    <nav className="ix" aria-label="Primary" onPointerLeave={() => setHot(null)}>
      <ol className="ix-list">
        {LINKS.map((l) => (
          <li key={l.to}>
            <NavLink to={l.to} end={l.end} className="ix-link" onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !reduced && !calm) setHot(l.to) }} onClick={() => setHot(null)}>
              {({ isActive }) => (
                <>
                  {(hot ? hot === l.to : isActive) && <motion.span layoutId="ix-tab" className="ix-tab" transition={{ type: 'spring', stiffness: 210, damping: 19 }} />}
                  <span aria-current={isActive ? 'page' : undefined}>{t(l.k)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ol>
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
        <div className="nd-brand"><Wordmark /></div>
        <IndexStrip />
        <div className="nd-tools"><Controls /></div>
      </div>
      {/* mobile: unchanged bar */}
      <div className="nav-bar">
        <Wordmark />
        <div className="ms-auto"><Controls open={open} setOpen={setOpen} /></div>
        <div className="nav-progress" aria-hidden="true"><motion.i style={{ scaleX: bar }} /></div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[-1] overflow-y-auto px-6 pt-24 pb-10"
            style={{ background: '#fffaf0' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <nav className="mx-auto flex max-w-xl flex-col gap-1" aria-label="Mobile">
              {LINKS.map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.045, duration: 0.8, ease: SETTLE }}>
                  <NavLink to={l.to} end={l.end} className="display flex items-baseline justify-between border-b border-[var(--color-line)] py-2.5 text-[1.75rem]" aria-label={t(l.k)}>
                    <span>{t(l.k)}</span>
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
  const { pathname } = useLocation()
  const { t, lang } = useLang()
  const { reduced } = useClarity()
  return (
    <footer className="foot" data-roofs={pathname !== '/'}>
      {pathname !== '/' && <PaperSky mode="night" className="foot-sky" />}
      <div className="wrap grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <div>
          <Wordmark light both />
          <p className="mt-4 text-[1.2rem] font-semibold">{BRAND.line[lang]}</p>
          <p className="mt-3 max-w-[56ch] text-[0.95rem] opacity-90">{t('footer.rule')}</p>
          {!reduced && <button className="foot-smoke" onClick={() => openSmoke({ mode: 'intro' })}><Icon name="smoke" size={18} />{lang === 'ur' ? 'دھوئیں کا پردہ پھر دیکھیں' : 'Bring back the smoke screen'}</button>}
          <button className="foot-smoke ms-2" onClick={() => window.dispatchEvent(new CustomEvent('lal:me', { detail: { dress: true } }))}><Icon name="pencil" size={18} />{lang === 'ur' ? 'غٹرو کو سجائیں' : 'Dress Ghutroo'}</button>
        </div>
        <div className="md:justify-self-end">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem]">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="underline decoration-1 underline-offset-4">
                  {t(l.k)}
                </Link>
              </li>
            ))}
            <li><Link to="/fly" className="underline decoration-1 underline-offset-4">{t('portal.fly.title')}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
