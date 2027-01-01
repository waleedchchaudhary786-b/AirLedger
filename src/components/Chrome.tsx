import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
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
import { Dock, Rail } from './Dock'
import { GROUPS, TRAIL, jumpTo, stopOf, useWhere } from '../route'

/* ---------------------------------- NAV ---------------------------------- */
const LINKS: Item[] = TRAIL.slice(1)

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

const find = () => window.dispatchEvent(new Event('lal:palette'))
const Lens = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.2" /><path d="m15.2 15.2 5 5" /></svg>
function Search() {
  const { lang } = useLang()
  return <button className="icon-btn" aria-label={lang === 'ur' ? 'تلاش اور کمانڈ' : 'Search and commands'} title="Ctrl K" onClick={find}><Lens /></button>
}
function Tongue() {
  const { lang, setLang } = useLang()
  return (
    <div className="seg" role="group" aria-label="Language">
      <span className="seg-thumb" style={{ insetInlineStart: lang === 'en' ? 3 : 'calc(50%)' }} />
      <button aria-pressed={lang === 'en'} onClick={() => lang !== 'en' && turnPage(() => setLang('en'))} lang="en">EN</button>
      <button aria-pressed={lang === 'ur'} onClick={() => lang !== 'ur' && turnPage(() => setLang('ur'))} lang="ur" style={{ fontFamily: 'var(--font-ur)', lineHeight: 1.9 }}>اردو</button>
    </div>
  )
}

/** The phone's bar is a strip of open sky over the rooftops. The sun crosses it as the page is read, and the haze leaves. */
function Sky() {
  const { scrollYProgress } = useScroll(), { lang } = useLang()
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 22 })
  const x = useTransform(p, (v) => `${(lang === 'ur' ? 1 - v : v) * 100}%`), y = useTransform(p, (v) => 19 - Math.sin(Math.min(1, Math.max(0, v)) * Math.PI) * 10)
  const haze = useTransform(p, [0, 0.85], [0.75, 0]), far = useTransform(p, (v) => -v * 26), near = useTransform(p, (v) => -v * 60)
  return (
    <span className="barsky" aria-hidden="true">
      <motion.i className="rf-far" style={{ x: far }} />
      <motion.i className="rf-haze" style={{ opacity: haze }} />
      <motion.i className="rf-path" style={{ x }}><motion.i className="rf-sun" style={{ y }}><svg viewBox="-20 -20 40 40" width="28" height="28">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M-2.6-12 0-19 2.6-12Z" fill="#d9622b" transform={`rotate(${i * 30})`} />)}<circle r="11" fill="#f3a53a" /><circle r="7.500" fill="#f9c566" /></svg></motion.i></motion.i>
      <motion.i className="rf-near" style={{ x: near }} />
    </span>
  )
}
/** The other language, on a flag that hangs from the eaves. */
function Flag() {
  const { lang, setLang } = useLang(), to = lang === 'en' ? 'ur' : 'en'
  return <button className="tflag" lang={to} aria-label={to === 'ur' ? 'اردو میں پڑھیں' : 'Read in English'} onClick={() => turnPage(() => setLang(to))}><span key={to}>{to === 'ur' ? 'اردو' : 'EN'}</span></button>
}

/** In the phone's bar: the site's name at the top of a page, then the page and section being read. Tapping it lists the sections. */
function Here({ list, setList }: { list: boolean; setList: (b: boolean) => void }) {
  const { t, l } = useLang(), { pathname } = useLocation(), { parts, at } = useWhere(), stop = stopOf(pathname), on = !!stop && at >= 0 && parts.length > 1
  return (
    <div className="here" data-on={on}>
      <AnimatePresence mode="wait" initial={false}>
        {on ? (
          <motion.button key="p" className="here-b" aria-expanded={list} onClick={() => setList(!list)} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.28, ease: SETTLE }}>
            <span className="here-n"><small>{t(stop.k)}</small><strong>{l(parts[at].t)}</strong></span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ rotate: list ? '180deg' : '0deg' }}><path d="m6 9 6 6 6-6" /></svg>
          </motion.button>
        ) : <motion.div key="w" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.28, ease: SETTLE }}><Wordmark /></motion.div>}
      </AnimatePresence>
    </div>
  )
}
function PartList({ close }: { close: () => void }) {
  const { l } = useLang(), { parts, at } = useWhere()
  return <motion.ol className="here-l" initial={{ opacity: 0, y: -14, scaleY: 0.86 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -10, transition: { duration: 0.14 } }} transition={{ duration: 0.34, ease: SETTLE }}>{parts.map((p, i) => <li key={p.id}><button aria-current={i === at ? 'location' : undefined} onClick={() => { close(); jumpTo(p.id) }}>{l(p.t)}</button></li>)}</motion.ol>
}

/** The opened menu on a phone: a coloured sheet drops down with four named strings of flags on it, each flag a small window into its page. */
function FlagMenu({ close }: { close: () => void }) {
  const { t, l, lang } = useLang()
  return (
    <motion.div className="fm" initial={{ y: '-104%' }} animate={{ y: 0 }} exit={{ y: '-104%' }} transition={{ duration: 0.62, ease: [0.5, 0, 0.12, 1] }}>
      <nav className="fm-in" aria-label={t('nav.menu')}>
        <div className="fm-top"><button className="fm-t fm-find" onClick={() => { close(); find() }}><Lens /><span>{lang === 'ur' ? 'ضلع، صفحہ یا سوال تلاش کریں' : 'Find a district, page or answer'}</span></button></div>
        {GROUPS.map((g, n) => (
          <section key={n} className="fm-g" aria-label={l(g.t)}>
            <h2>{l(g.t)}</h2>
            <div className="fm-row">
              <svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M-6 3Q150 30 306 3" fill="none" stroke="#fff6e4" strokeWidth="2.4" vectorEffect="non-scaling-stroke" /></svg>
              {g.items.map((q, i) => { const w = worldOf(q.to); return (
                <NavLink key={q.to} to={q.to} className="fm-a" data-cut={(n * 3 + i) % 4} style={{ ...papers(w), ['--i' as string]: n * 3 + i, ['--y' as string]: `${[9, 14, 9][i]}px` }} onClick={close}>
                  <svg viewBox="150 0 300 236" preserveAspectRatio="xMidYMax slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: cutScene(w) }} /><span>{t(q.k)}</span>
                </NavLink>
              ) })}
            </div>
          </section>
        ))}
      </nav>
    </motion.div>
  )
}

export function Nav() {
  const loc = useLocation()
  const [open, setOpen] = useState(false)
  const [list, setList] = useState(false)
  const [hidden, setHidden] = useState(false)
  /** The page changing height, as it does when the language changes, is not the reader scrolling. */
  const tall = useRef(0)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    if (Math.abs(y - prev) < 3) return
    const same = tall.current === document.documentElement.scrollHeight
    tall.current = document.documentElement.scrollHeight
    setHidden(y > 140 && y > prev && !open && (same || hidden))
    if (y > prev + 8) setList(false)
  })
  useEffect(() => { setOpen(false); setList(false); setHidden(false) }, [loc.pathname])
  useEffect(() => {
    if (!open && !list) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setList(false) } }
    const out = (e: PointerEvent) => { if (!(e.target as Element).closest('.nav')) setList(false) }
    addEventListener('keydown', key); addEventListener('pointerdown', out)
    return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out) }
  }, [open, list])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
    <motion.header className="nav" animate={{ y: hidden && !open ? -110 : 0 }} transition={{ duration: 0.6, ease: SETTLE }}>
      {/* desktop */}
      <div className="nav-desk">
        <div className="nd-brand"><Wordmark /></div>
        <Jhandi items={LINKS} />
        <div className="nd-tools"><div className="flex items-center gap-2"><Search /><Tongue /></div></div>
      </div>
      {/* phone and tablet */}
      <div className="nav-bar" style={papers(worldOf(loc.pathname))}>
        <Sky />
        <Here list={list && !open} setList={setList} />
        <div className="nav-r"><Search /><Flag /></div>
      </div>

      <AnimatePresence>{list && !open && <PartList close={() => setList(false)} />}</AnimatePresence>
    </motion.header>
    {/* outside the bar, which slides away while reading and would carry the menu off with it */}
    <AnimatePresence>{open && <FlagMenu close={() => setOpen(false)} />}</AnimatePresence>
    <Dock open={open} setOpen={setOpen} />
    <Rail />
    </>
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
          <nav className="foot-g" aria-label={lang === 'ur' ? 'تمام صفحات' : 'All pages'}>{GROUPS.map((g, i) => <div key={i}><h2>{g.t[lang]}</h2><ul>{g.items.map((q) => <li key={q.to}><Link to={q.to} aria-current={q.to === pathname ? 'page' : undefined}>{t(q.k)}</Link></li>)}</ul></div>)}</nav>
        </div>
      </div>
    </footer>
  )
}
