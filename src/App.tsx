import { useRef } from 'react'
import { HashRouter, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'

// The hosted preview cannot use #/paths, so it keeps the route in memory.
const Router = import.meta.env.VITE_MEMORY ? MemoryRouter : HashRouter
import { AnimatePresence, motion } from 'framer-motion'
import { LangProvider, useLang } from './i18n'
import { ClarityProvider, useClarity } from './clarity'
import { PatternDefs } from './bands'
import { Cursor, Footer, Gauge, Nav, Sky } from './components/Chrome'
import Home from './pages/Home'
import Ledger from './pages/Ledger'
import Ulez from './pages/Ulez'
import Classroom from './pages/Classroom'
import About from './pages/About'
import { Palette, ToTop } from './components/Palette'
import { CALM } from './motion'

/** A bank of fog drifts across, and the new page lifts out of it. */
function Fog({ k }: { k: string }) {
  const first = useRef(true)
  const { dir } = useLang()
  const { reduced } = useClarity()
  const skip = first.current
  first.current = false
  if (skip) return null
  const s = dir === 'rtl' ? -1 : 1
  return reduced ? (
    <motion.div key={k} className="fog" style={{ insetInlineStart: 0, width: '100vw', background: '#d9d2bf' }} initial={{ opacity: 0 }} animate={{ opacity: [0, 0.9, 0] }} transition={{ duration: 0.6, times: [0, 0.5, 1] }} />
  ) : (
    <motion.div key={k} className="fog" initial={{ x: `${-100 * s}%` }} animate={{ x: [`${-100 * s}%`, '0%', `${100 * s}%`] }} transition={{ duration: 1.15, times: [0, 0.42, 1], ease: CALM }} />
  )
}

function Pages() {
  const loc = useLocation()
  const { scrollTop, reduced } = useClarity()
  return (
    <>
      <Fog k={loc.pathname} />
      <AnimatePresence mode="wait" initial={false} onExitComplete={scrollTop}>
        <motion.main
          id="main"
          key={loc.pathname}
          initial={{ opacity: 0, filter: reduced ? 'blur(0px)' : 'blur(10px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)', transition: { delay: reduced ? 0 : 0.5, duration: 0.7 } }}
          exit={{ opacity: 0, filter: reduced ? 'blur(0px)' : 'blur(10px)', transition: { duration: 0.35 } }}
        >
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/ledger" element={<Ledger />} />
            <Route path="/ulez" element={<Ulez />} />
            <Route path="/classroom" element={<Classroom />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
    </>
  )
}

function Shell() {
  const { t } = useLang()
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[var(--color-ink)] focus:px-4 focus:py-2 focus:text-[var(--color-pearl)]">
        {t('skip')}
      </a>
      <PatternDefs />
      <Sky />
      <Cursor />
      <Nav />
      <Palette />
      <ToTop />
      <Gauge />
      <Pages />
      <Footer />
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
