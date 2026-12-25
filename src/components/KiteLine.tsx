import { motion, useScroll, useSpring, useTransform, useVelocity } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useReduced } from '../motion'
import { LogoMark } from './Logo'

/** Your place on the page: a kite in the margin that climbs as you read, and leans when you scroll fast. */
export function KiteLine() {
  const reduced = useReduced()
  const [wide, setWide] = useState(false)
  useEffect(() => { const q = matchMedia('(min-width: 1340px)'), f = () => setWide(q.matches); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f) }, [])
  return reduced || !wide ? null : <Line />
}
function Line() {
  const { scrollY, scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 18 })
  const y = useTransform(p, [0, 1], ['62vh', '0vh'])
  const lean = useSpring(useTransform(useVelocity(scrollY), [-2400, 0, 2400], [-24, 0, 24], { clamp: true }), { stiffness: 90, damping: 9 })
  return (
    <div className="kline" aria-hidden="true">
      <motion.div style={{ y }}>
        <svg width="44" height="1200" viewBox="0 0 44 1200"><path d="M22 34C26 160 14 300 22 470S30 800 20 1200" fill="none" stroke="#17352f" strokeOpacity=".55" strokeWidth="1.3" /></svg>
        <motion.span style={{ rotate: lean }}><LogoMark size={44} /></motion.span>
      </motion.div>
    </div>
  )
}
