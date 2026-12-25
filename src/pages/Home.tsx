import { Suspense, lazy, startTransition, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInView, useScroll, useTransform } from 'framer-motion'
import { useClarityRange } from '../clarity'
import { useLang, type Key } from '../i18n'
import { DrawRule, Reveal, Hoist, WordReveal } from '../motion'
import { LedgerChart } from '../components/LedgerChart'
import { TimeMachine } from '../components/TimeMachine'
import { Kites, Skyline } from '../components/Skyline'
import { KiteShape, type KiteKind } from '../components/KiteShapes'
import { Rooftops } from '../components/Rooftops'
import { DataStatus, Faq } from './HomeExtras'

const Hero = lazy(() => import('../components/Hero'))
const HomePunjab = lazy(() => import('../components/HomePunjab'))

/* ------------------------------ LEDGER (scroll-drawn chart) ------------------------------ */
function LedgerSection() {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useTransform(scrollYProgress, [0.06, 0.94], [0, 1], { clamp: true })
  return (
    <section className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <DrawRule className="mb-7" />
        <h2 className="display mt-3 max-w-[18ch] text-[clamp(2rem,5.4vw,4.2rem)]"><WordReveal key={t('ledger.title')} text={t('ledger.title')} delay={0.25} /></h2>
        <p className="mt-5 max-w-[56ch] text-[1.08rem]">{t('ledger.body')}</p>
      </Reveal>
      <div ref={ref} className="mt-8" style={{ height: '230svh' }}>
        <div className="sticky top-[84px]">
          <div className="panel p-3 sm:p-6">
            <LedgerChart progress={p} />
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------ PORTALS ------------------------------ */
const PORTALS: { to: string; kite: KiteKind; title: Key; desc: Key }[] = [
  { to: '/punjab', kite: 'punjab', title: 'portal.punjab.title', desc: 'portal.punjab.desc' },
  { to: '/my-air', kite: 'air', title: 'portal.myair.title', desc: 'portal.myair.desc' },
  { to: '/fly', kite: 'fly', title: 'portal.fly.title', desc: 'portal.fly.desc' },
  { to: '/ledger', kite: 'record', title: 'portal.ledger.title', desc: 'portal.ledger.desc' },
  { to: '/causes', kite: 'causes', title: 'portal.causes.title', desc: 'portal.causes.desc' },
  { to: '/protect', kite: 'protect', title: 'portal.protect.title', desc: 'portal.protect.desc' },
  { to: '/ulez', kite: 'ulez', title: 'portal.ulez.title', desc: 'portal.ulez.desc' },
  { to: '/classroom', kite: 'class', title: 'portal.classroom.title', desc: 'portal.classroom.desc' },
]

/** The page's own kite, moving only while the card is on screen. */
function PortalArt({ kind }: { kind: KiteKind }) {
  const ref = useRef<SVGSVGElement>(null)
  const on = useInView(ref)
  return <svg ref={ref} className="portal-art ks" data-run={on ? '1' : '0'} viewBox="-130 -98 260 170" aria-hidden="true"><g className="portal-k"><KiteShape kind={kind} /></g></svg>
}

function Portals() {
  const { t, l } = useLang()
  return (
    <section className="wrap py-[clamp(3rem,8vh,6rem)]">
      <Reveal>
        <DrawRule className="mb-7" />
        <h2 className="display text-[clamp(2rem,5.4vw,4.2rem)]"><WordReveal key={l({ en: 'e', ur: 'u' })} text={l({ en: 'Go further in.', ur: 'اور آگے جائیں۔' })} delay={0.25} /></h2>
      </Reveal>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {PORTALS.map((p, i) => (
          <Hoist key={p.to} i={i} className="grid">
            <Link
              to={p.to}
              className="portal panel h-full"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                e.currentTarget.style.setProperty('--px', `${e.clientX - r.left}px`)
                e.currentTarget.style.setProperty('--py', `${e.clientY - r.top}px`)
              }}
            >
              <PortalArt kind={p.kite} />
              <h3 className="display text-[clamp(1.6rem,2.6vw,2.1rem)]">{t(p.title)}</h3>
              <p className="max-w-[34ch] text-[0.98rem]">{t(p.desc)}</p>
              <span className="mt-auto inline-flex items-center gap-2 font-semibold">
                {t('portal.open')}
              </span>
            </Link>
          </Hoist>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------ CLOSING ------------------------------ */
function Closing() {
  const { t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  return (
    <section ref={ref} className="closing relative mt-10 overflow-hidden pb-[clamp(14rem,34vh,24rem)] pt-[clamp(5rem,16vh,11rem)] text-center">
      <div className="wrap relative z-[1]">
        <h2 className="display mx-auto max-w-[20ch] text-[clamp(2.1rem,6vw,5rem)]">
          <WordReveal key={t('closing.title')} text={t('closing.title')} />
        </h2>
        <Reveal delay={0.2} className="mt-9">
          <Link to="/punjab" className="btn">
            <span>{t('portal.punjab.title')}</span>
          </Link>
        </Reveal>
      </div>
      <Kites />
      <Skyline progress={scrollYProgress} />
      <Rooftops roofs={false} className="roofs-home" />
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
      <Suspense fallback={<div style={{ minHeight: '120svh' }} id="punjab" />}><HomePunjab /></Suspense>
      {rest ? <><TimeMachine /><LedgerSection /><DataStatus /><Portals /><Faq /><Closing /></> : <div style={{ minHeight: '500svh' }} />}
    </>
  )
}
