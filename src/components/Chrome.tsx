import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang } from '../i18n'
import { SETTLE } from '../motion'
import { LogoMark } from './Logo'
import { BRAND } from '../brand'
import { Icon } from './Bits'
import { cutScene } from './cutPaper'
import { Jhandi, type Item } from './Jhandi'
import { turnPage } from './Wings'
import { papers, worldOf } from './world'
import { PaperSky } from './PaperSky'
import { openSmoke } from './SmokeScreen'

/* ---------------------------------- NAV ---------------------------------- */
const LINKS: Item[] = [
  { to: '/today', k: 'nav.today', say: 'portal.today.desc' },
  { to: '/punjab', k: 'nav.punjab', say: 'portal.punjab.desc' },
  { to: '/my-air', k: 'nav.myair', say: 'portal.myair.desc' },
  { to: '/ledger', k: 'nav.ledger', say: 'portal.ledger.desc' },
  { to: '/causes', k: 'nav.causes', say: 'portal.causes.desc' },
  { to: '/body', k: 'nav.body', say: 'portal.body.desc' },
  { to: '/protect', k: 'nav.protect', say: 'portal.protect.desc' },
  { to: '/fixes', k: 'nav.fix', say: 'portal.fix.desc' },
  { to: '/ulez', k: 'nav.ulez', say: 'portal.ulez.desc' },
  { to: '/classroom', k: 'nav.classroom', say: 'portal.classroom.desc' },
  { to: '/about', k: 'nav.about', say: 'portal.about.desc' },
]
const ALL: Item[] = [{ to: '/', k: 'nav.home', end: true }, ...LINKS]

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
        <button aria-pressed={lang === 'en'} onClick={() => lang !== 'en' && turnPage(() => setLang('en'))} lang="en">EN</button>
        <button aria-pressed={lang === 'ur'} onClick={() => lang !== 'ur' && turnPage(() => setLang('ur'))} lang="ur" style={{ fontFamily: 'var(--font-ur)', lineHeight: 1.9 }}>اردو</button>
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

/** The opened menu on a phone: a coloured sheet drops down with four strings of flags on it, each flag a small window into its page. */
function FlagMenu({ close }: { close: () => void }) {
  const { t, lang } = useLang()
  const rows = [ALL.slice(0, 3), ALL.slice(3, 6), ALL.slice(6, 9), ALL.slice(9)]
  return (
    <motion.div className="fm" initial={{ y: '-104%' }} animate={{ y: 0 }} exit={{ y: '-104%' }} transition={{ duration: 0.62, ease: [0.5, 0, 0.12, 1] }}>
      <nav className="fm-in" aria-label="Mobile">
        {rows.map((r, n) => (
          <div key={n} className="fm-row">
            <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M-6 3Q150 30 306 3" fill="none" stroke="#fff6e4" strokeWidth="2.4" vectorEffect="non-scaling-stroke" /></svg>
            {r.map((q, i) => { const w = q.to === '/' ? 'fly' : worldOf(q.to); return (
              <NavLink key={q.to} to={q.to} end={q.end} className="fm-a" data-cut={(n * 3 + i) % 4} style={{ ...papers(w), ['--i' as string]: n * 3 + i, ['--y' as string]: `${[9, 14, 9][i]}px` }} onClick={close}>
                <svg viewBox="180 0 240 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: cutScene(w) }} /><span>{t(q.k)}</span>
              </NavLink>
            ) })}
          </div>
        ))}
        <div className="fm-end">
          <button className="btn btn-glaze sm:hidden" onClick={() => { close(); window.dispatchEvent(new Event('lal:palette')) }}><Icon name="search" size={18} /><span>{lang === 'ur' ? 'تلاش' : 'Search'}</span></button>
          <Link to="/fly" className="btn btn-glaze" onClick={close}><Icon name="play" size={18} /><span>{t('portal.fly.title')}</span></Link>
        </div>
      </nav>
      <i className="fm-edge" aria-hidden="true" />
    </motion.div>
  )
}

export function Nav() {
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
        <Jhandi items={LINKS} />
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
          <FlagMenu close={() => setOpen(false)} />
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
      {pathname !== '/' && !reduced && <button className="foot-moon" onClick={() => window.dispatchEvent(new Event('lal:flock'))} aria-label={lang === 'ur' ? 'کبوتر اڑائیں' : 'Send up the pigeons'} title={lang === 'ur' ? 'کبوتر اڑائیں' : 'Send up the pigeons'} />}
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
            {ALL.map((l) => (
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
