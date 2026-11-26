import { motion } from 'framer-motion'
import { useClarity } from '../clarity'

/**
 * THE MARK: a grid of dust that thins from left to right until a single sun is left.
 * Heavy particles on the left, light ones on the right, sun in the corner.
 * It is the whole site in one glyph: smog on one side, clear sky on the other.
 */
const COLS = [7, 14.3, 21.6, 28.9]
const R = [3.1, 2.3, 1.6, 1.0]

export function LogoMark({ size = 34, tile = false }: { size?: number; tile?: boolean }) {
  const { reduced } = useClarity()
  const ink = tile ? '#eef1ee' : '#1d2226'
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true" focusable="false" className="logo-mark">
      {tile && <rect width="36" height="36" rx="10" fill="#1d2226" />}
      {COLS.flatMap((x, c) =>
        [7, 14.3, 21.6, 28.9].map((y, r) => {
          if (c === 3 && r === 0) return null
          return (
            <motion.circle
              key={`${c}-${r}`}
              className={`dot dot-${c}`}
              cx={x}
              cy={y}
              r={R[c] * (1 - r * 0.04)}
              fill={ink}
              initial={{ scale: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: reduced ? 0 : 0.15 + c * 0.1 + r * 0.05, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            />
          )
        }),
      )}
      <motion.g
        initial={{ scale: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: reduced ? 0 : 0.7, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        <circle cx="28.9" cy="7" r="5.4" fill="#e8a33d" opacity="0.28" />
        <circle cx="28.9" cy="7" r="4.1" fill="#e8a33d" />
      </motion.g>
    </svg>
  )
}

/** Favicon, kept in step with the mark above. */
export const FAVICON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 36 36'><rect width='36' height='36' rx='10' fill='#1d2226'/>` +
      COLS.flatMap((x, c) => COLS.map((y, r) => (c === 3 && r === 0 ? '' : `<circle cx='${x}' cy='${y}' r='${(R[c] * (1 - r * 0.04)).toFixed(2)}' fill='#eef1ee'/>`))).join('') +
      `<circle cx='28.9' cy='7' r='4.3' fill='#e8a33d'/></svg>`,
  )
