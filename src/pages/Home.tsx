import { Suspense, lazy, startTransition, useEffect, useRef, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { Link } from 'react-router-dom'
import { useScroll, useTransform } from 'framer-motion'
import { useClarityRange } from '../clarity'
import { useLang, type Key } from '../i18n'
import { Reveal, WordReveal } from '../motion'
import { LedgerChart } from '../components/LedgerChart'
import { TimeMachine } from '../components/TimeMachine'
import { Desk } from '../components/Desk'
import HomePunjab from '../components/HomePunjab'
import { PaperSky } from '../components/PaperSky'
import { Jharokha, type WindowKind } from '../components/Haveli'
import { DataStatus, Faq } from './HomeExtras'

const Hero = lazy(() => import('../components/Hero'))

/* ------------------------------ LEDGER (scroll-drawn chart) ------------------------------ */
function LedgerSection() {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useTransform(scrollYProgress, [0.06, 0.94], [0, 1], { clamp: true })
  return (
    <Sheet world="air" tone={0}>
      <Reveal>
        <h2 className="display max-w-[18ch] text-[clamp(2rem,5.4vw,4.2rem)]"><WordReveal key={t('ledger.title')} text={t('ledger.title')} delay={0.25} /></h2>
        <p className="mt-5 max-w-[56ch] text-[1.08rem]">{t('ledger.body')}</p>
      </Reveal>
      <div ref={ref} className="mt-8" style={{ height: '230svh' }}>
        <div className="sticky top-[84px]">
          <div className="panel p-3 sm:p-6">
            <LedgerChart progress={p} />
          </div>
        </div>
      </div>
    </Sheet>
  )
}

/* ------------------------------ PORTALS ------------------------------ */
const PORTALS: { to: string; art: WindowKind; title: Key; desc: Key }[] = [
  { to: '/today', art: 'today', title: 'portal.today.title', desc: 'portal.today.desc' },
  { to: '/punjab', art: 'punjab', title: 'portal.punjab.title', desc: 'portal.punjab.desc' },
  { to: '/my-air', art: 'air', title: 'portal.myair.title', desc: 'portal.myair.desc' },
  { to: '/fly', art: 'fly', title: 'portal.fly.title', desc: 'portal.fly.desc' },
  { to: '/ledger', art: 'record', title: 'portal.ledger.title', desc: 'portal.ledger.desc' },
  { to: '/causes', art: 'causes', title: 'portal.causes.title', desc: 'portal.causes.desc' },
  { to: '/body', art: 'body', title: 'portal.body.title', desc: 'portal.body.desc' },
  { to: '/protect', art: 'protect', title: 'portal.protect.title', desc: 'portal.protect.desc' },
  { to: '/fixes', art: 'fix', title: 'portal.fix.title', desc: 'portal.fix.desc' },
  { to: '/ulez', art: 'ulez', title: 'portal.ulez.title', desc: 'portal.ulez.desc' },
  { to: '/classroom', art: 'class', title: 'portal.classroom.title', desc: 'portal.classroom.desc' },
  { to: '/about', art: 'about', title: 'portal.about.title', desc: 'portal.about.desc' },
]

function Portals() {
  const { t, l } = useLang()
  return (
    <Sheet world="ulez" tone={3} id="pages" className="wall" stand={null}>
      <Reveal>
        <h2 className="display text-[clamp(2rem,5.4vw,4.2rem)]"><WordReveal key={l({ en: 'e', ur: 'u' })} text={l({ en: 'Go further in.', ur: 'اور آگے جائیں۔' })} delay={0.25} /></h2>
      </Reveal>
      <div className="haveli">{PORTALS.map((p, i) => <Jharokha key={p.to} to={p.to} kind={p.art} title={t(p.title)} desc={t(p.desc)} i={i} />)}</div>
    </Sheet>
  )
}

/* ------------------------------ THE DESK ------------------------------ */
function DeskSection() {
  const { l } = useLang()
  return (
    <Sheet world="today" id="desk" tone={0}>
      <Reveal><h2 className="display mb-8 max-w-[18ch] text-[clamp(2rem,5.4vw,4.2rem)]"><WordReveal key={l({ en: 'e', ur: 'u' })} text={l({ en: 'What do I do today?', ur: 'آج کیا کروں؟' })} delay={0.25} /></h2></Reveal>
      <Desk />
    </Sheet>
  )
}

/* ------------------------------ CLOSING ------------------------------ */
function Closing() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  return (
    <section ref={ref} className="sheet closing" data-cut="0" data-k="9">
      <i className="sheet-line" aria-hidden="true" />
      <PaperSky lift={scrollYProgress} />
      <div className="wrap closing-say">
        <h2 className="display mx-auto max-w-[20ch] text-[clamp(2.1rem,6vw,5rem)]"><WordReveal key={t('closing.title')} text={t('closing.title')} /></h2>
        <Reveal delay={0.2} className="mt-9"><Link to="/punjab" className="btn"><span>{t('portal.punjab.title')}</span></Link></Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  useClarityRange(0.86, 1)
  // the first screen comes first; the rest is built in small slices once the browser is free
  const [rest, setRest] = useState(false)
  useEffect(() => {
    const go = () => startTransition(() => setRest(true))
    const id = window.setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 900 }) : go()), 120)
    return () => clearTimeout(id)
  }, [])
  return (
    <>
      <Suspense fallback={<div style={{ minHeight: '100svh' }} />}><Hero /></Suspense>
      {rest ? <><DeskSection /><Portals /><HomePunjab /><TimeMachine /><LedgerSection /><DataStatus /><Faq /><Closing /></> : <div style={{ minHeight: '500svh' }} />}
    </>
  )
}
