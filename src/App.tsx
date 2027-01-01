import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react'
import { HashRouter, MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'

// The hosted preview cannot use #/paths, so it keeps the route in memory.
const Router = import.meta.env.VITE_MEMORY ? MemoryRouter : HashRouter
import { AnimatePresence, motion, type MotionStyle } from 'framer-motion'
import { LangProvider, useLang } from './i18n'
import { ClarityProvider, useClarity } from './clarity'
import { PatternDefs } from './bands'
import { Footer, Nav } from './components/Chrome'
import { SmokeScreen } from './components/SmokeScreen'
import Home from './pages/Home'
import { Palette, ToTop } from './components/Palette'
import { pauseOffscreen } from './ticker'
import { Flush } from './components/Flush'
import { SHUT, Wings } from './components/Wings'
import { papers, worldOf } from './components/world'
import { gusts } from './gust'
import { chads } from './chads'
import { flit } from './flit'

const Me = lazy(() => import('./me/Me'))

// Every page but Home loads on demand, then quietly in advance once the browser is idle.
const load = {
  body: () => import('./pages/Body'),
  fixes: () => import('./pages/Fixes'),
  today: () => import('./pages/Today'),
  myair: () => import('./pages/MyAir'),
  fly: () => import('./pages/Fly'),
  punjab: () => import('./pages/Punjab'),
  causes: () => import('./pages/Causes'),
  protect: () => import('./pages/Protect'),
  ledger: () => import('./pages/Ledger'),
  ulez: () => import('./pages/Ulez'),
  classroom: () => import('./pages/Classroom'),
  about: () => import('./pages/About'),
}
const Body = lazy(load.body)
const Fixes = lazy(load.fixes)
const Today = lazy(load.today)
const Punjab = lazy(load.punjab)
const Causes = lazy(load.causes)
const Protect = lazy(load.protect)
const MyAir = lazy(load.myair)
const Fly = lazy(load.fly)
const Ledger = lazy(load.ledger)
const Ulez = lazy(load.ulez)
const Classroom = lazy(load.classroom)
const About = lazy(load.about)

function usePrefetch() {
  useEffect(() => {
    const go = () => Object.values(load).forEach((f) => f().catch(() => {}))
    const id = window.setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 4000 }) : go()), 2500)
    return () => clearTimeout(id)
  }, [])
}

/** If one page ever fails, the rest of the site stays up and the reader gets a way out. */
class Net extends Component<{ children: ReactNode; again: string; say: string }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <section className="wrap" style={{ minHeight: '70svh', paddingTop: '11rem' }}><p className="display text-[clamp(1.8rem,5vw,3rem)]">{this.props.say}</p><button className="btn mt-6" onClick={() => location.reload()}>{this.props.again}</button></section> : this.props.children }
}

/** Going back puts the reader where they were. A page fills in over its first moments, so this keeps asking until it is long enough and has settled. */
function useReturn(key: string, toTop: () => void) {
  const spots = useRef(new Map<string, number>()), now = useRef(key), next = useRef(key), type = useNavigationType()
  next.current = key
  useEffect(() => {
    history.scrollRestoration = 'manual'
    // not while the page is on its way out, or held still under the open menu: it can jump then
    const on = () => { if (next.current === now.current && document.body.style.overflow !== 'hidden') spots.current.set(now.current, scrollY) }
    addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  return () => {
    const y = type === 'POP' ? spots.current.get(key) ?? 0 : 0
    now.current = key; toTop()
    if (y < 200) return
    const t0 = performance.now(), off = () => { done = true }
    let done = false
    addEventListener('wheel', off, { once: true, passive: true }); addEventListener('touchstart', off, { once: true, passive: true })
    const go = () => { if (done) return; if (performance.now() - t0 > 160 && Math.abs(scrollY - y) > 3) scrollTo({ top: y, behavior: 'instant' }); if (performance.now() - t0 < 2800) requestAnimationFrame(go) }
    requestAnimationFrame(go)
  }
}

function Pages() {
  const loc = useLocation()
  const { scrollTop, reduced } = useClarity()
  const arrive = useReturn(loc.key, scrollTop)
  const { l } = useLang()
  return (
    <>
      <Wings k={loc.pathname} />
      <Flush k={loc.pathname} />
      <AnimatePresence mode="wait" initial={false} onExitComplete={arrive}>
        <motion.main
          id="main"
          key={loc.pathname}
          data-world={worldOf(loc.pathname)}
          style={papers(worldOf(loc.pathname)) as MotionStyle}
          // the paper wings do the change: the old page stays as it is until they have met, and the new one is there in full when they part
          initial={reduced ? { opacity: 0 } : false}
          animate={{ opacity: 1, transition: { duration: 0.2 } }}
          exit={{ opacity: reduced ? 0 : 0.99, transition: { duration: reduced ? 0.2 : SHUT } }}
        >
          <Net say={l({ en: 'This page did not open properly.', ur: 'یہ صفحہ ٹھیک سے نہیں کھلا۔' })} again={l({ en: 'Load it again', ur: 'دوبارہ لوڈ کریں' })}>
          <Suspense fallback={<div style={{ minHeight: '100svh' }} />}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/today" element={<Today />} />
            <Route path="/body" element={<Body />} />
            <Route path="/fixes" element={<Fixes />} />
            <Route path="/punjab" element={<Punjab />} />
            <Route path="/causes" element={<Causes />} />
            <Route path="/protect" element={<Protect />} />
            <Route path="/my-air" element={<MyAir />} />
            <Route path="/fly" element={<Fly />} />
            <Route path="/ledger" element={<Ledger />} />
            <Route path="/ulez" element={<Ulez />} />
            <Route path="/classroom" element={<Classroom />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Home />} />
          </Routes>
          </Suspense>
          </Net>
        </motion.main>
      </AnimatePresence>
    </>
  )
}

/** Ghutroo arrives once the page is up, so he never slows the first look. */
function MeLater() {
  const [on, setOn] = useState(false)
  useEffect(() => { const id = window.setTimeout(() => setOn(true), 1800); return () => clearTimeout(id) }, [])
  return on ? <Suspense fallback={null}><Me /></Suspense> : null
}

function Shell() {
  const { t } = useLang()
  usePrefetch()
  useEffect(pauseOffscreen, [])
  useEffect(gusts, [])
  useEffect(chads, [])
  useEffect(flit, [])
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[var(--color-ink)] focus:px-4 focus:py-2 focus:text-[var(--color-pearl)]">
        {t('skip')}
      </a>
      <PatternDefs />
      <Nav />
      <Palette />
      <ToTop />
      <Pages />
      <Footer />
      <SmokeScreen />
      <MeLater />
    </>
  )
}

export default function App() {
  return (
    <Router>
      <LangProvider>
        <ClarityProvider>
          <Shell />
        </ClarityProvider>
      </LangProvider>
    </Router>
  )
}
