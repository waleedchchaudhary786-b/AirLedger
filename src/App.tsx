import { Component, Suspense, lazy, useEffect, type ReactNode } from 'react'
import { HashRouter, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'

// The hosted preview cannot use #/paths, so it keeps the route in memory.
const Router = import.meta.env.VITE_MEMORY ? MemoryRouter : HashRouter
import { AnimatePresence, motion } from 'framer-motion'
import { LangProvider, useLang } from './i18n'
import { ClarityProvider, useClarity } from './clarity'
import { PatternDefs } from './bands'
import { Footer, Nav } from './components/Chrome'
import { SmokeScreen } from './components/SmokeScreen'
import { KiteLine } from './components/KiteLine'
import { Sky } from './components/Sky'
import Home from './pages/Home'
import { Palette, ToTop } from './components/Palette'
import { pauseOffscreen } from './ticker'
import { Flush } from './components/Flush'

// Every page but Home loads on demand, then quietly in advance once the browser is idle.
const load = {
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

function Pages() {
  const loc = useLocation()
  const { scrollTop, reduced } = useClarity()
  const { l } = useLang()
  return (
    <>
      <Flush k={loc.pathname} />
      <AnimatePresence mode="wait" initial={false} onExitComplete={scrollTop}>
        <motion.main
          id="main"
          key={loc.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { delay: reduced ? 0 : 0.06, duration: 0.4 } }}
          exit={{ opacity: 0, transition: { delay: reduced ? 0 : 0.18, duration: 0.24 } }}
        >
          <Net say={l({ en: 'This page did not open properly.', ur: 'یہ صفحہ ٹھیک سے نہیں کھلا۔' })} again={l({ en: 'Load it again', ur: 'دوبارہ لوڈ کریں' })}>
          <Suspense fallback={<div style={{ minHeight: '100svh' }} />}>
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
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

function Shell() {
  const { t } = useLang()
  usePrefetch()
  useEffect(pauseOffscreen, [])
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[var(--color-ink)] focus:px-4 focus:py-2 focus:text-[var(--color-pearl)]">
        {t('skip')}
      </a>
      <PatternDefs />
      <Sky />
      <Nav />
      <KiteLine />
      <Palette />
      <ToTop />
      <Pages />
      <Footer />
      <SmokeScreen />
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
