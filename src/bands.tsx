import type { Key } from './i18n'

/**
 * The six U.S. AQI bands for 24-hour PM2.5, using EPA's 2024 breakpoints in µg/m³
 * (sources: epa-aqi-2024, cfr-aqi). They apply to 24-hour means, so a monthly mean
 * is only ever compared with them as a guide.
 * Colour is only ever a helper. Each band also has a shape, a hatch pattern,
 * a name in both languages and a fixed place on the ladder.
 */
export type Band = {
  i: number
  from: number
  to: number
  color: string
  nameKey: Key
  sayKey: Key
}

export const BANDS: Band[] = [
  { i: 0, from: 0, to: 9.0, color: '#2f8f83', nameKey: 'band.0.name', sayKey: 'band.0.say' },
  { i: 1, from: 9.1, to: 35.4, color: '#cfa63a', nameKey: 'band.1.name', sayKey: 'band.1.say' },
  { i: 2, from: 35.5, to: 55.4, color: '#d9823a', nameKey: 'band.2.name', sayKey: 'band.2.say' },
  { i: 3, from: 55.5, to: 125.4, color: '#c2462f', nameKey: 'band.3.name', sayKey: 'band.3.say' },
  { i: 4, from: 125.5, to: 225.4, color: '#7c2f55', nameKey: 'band.4.name', sayKey: 'band.4.say' },
  { i: 5, from: 225.5, to: 700, color: '#3a1626', nameKey: 'band.5.name', sayKey: 'band.5.say' },
]

export const bandOf = (v: number) => BANDS.find((b) => v < b.to + 0.05) ?? BANDS[BANDS.length - 1]
export const bandRange = (i: number) => (i === 5 ? '225.5+' : `${BANDS[i].from.toFixed(1)}–${BANDS[i].to.toFixed(1)}`)

/** Value to fractional ladder position, used by the travelling marker. */
export const THRESHOLDS = [0, 9.05, 35.45, 55.45, 125.45, 225.45, 700]
export const POSITIONS = [0, 1, 2, 3, 4, 5, 6]

/** Six distinct shapes, so a band is never told apart by colour alone. */
export function Glyph({ i, size = 22 }: { i: number; size?: number }) {
  const c = BANDS[i].color
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinejoin: 'round' as const }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {i === 0 && <circle cx="12" cy="12" r="8" {...common} fill={c} fillOpacity={0.25} />}
      {i === 1 && <path d="M12 3 21 12 12 21 3 12Z" {...common} fill={c} fillOpacity={0.35} />}
      {i === 2 && <path d="M12 3.5 21 20H3Z" {...common} fill={c} fillOpacity={0.5} />}
      {i === 3 && <rect x="4" y="4" width="16" height="16" rx="1.5" {...common} fill={c} fillOpacity={0.7} />}
      {i === 4 && <path d="M12 2.8 20.6 8.6 17.4 19.2H6.6L3.4 8.6Z" {...common} fill={c} fillOpacity={0.85} />}
      {i === 5 && (
        <>
          <path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2Z" {...common} fill={c} />
          <path d="M12 7.5v6M12 16.2v.3" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

/** Hatch patterns, defined once and referenced as url(#band-N) anywhere. */
export function PatternDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {BANDS.map((b) => (
          <pattern key={b.i} id={`band-${b.i}`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill={b.color} fillOpacity={0.1 + b.i * 0.025} />
            {b.i === 0 && <circle cx="5" cy="5" r="0.01" />}
            {b.i === 1 && <circle cx="5" cy="5" r="1.1" fill={b.color} fillOpacity="0.55" />}
            {b.i === 2 && <line x1="0" y1="0" x2="0" y2="10" stroke={b.color} strokeOpacity="0.5" strokeWidth="1" />}
            {b.i === 3 && <line x1="0" y1="0" x2="0" y2="10" stroke={b.color} strokeOpacity="0.7" strokeWidth="2.2" />}
            {b.i === 4 && (
              <>
                <line x1="0" y1="0" x2="0" y2="10" stroke={b.color} strokeOpacity="0.7" strokeWidth="2" />
                <line x1="0" y1="5" x2="10" y2="5" stroke={b.color} strokeOpacity="0.6" strokeWidth="1.4" />
              </>
            )}
            {b.i === 5 && (
              <>
                <rect width="10" height="10" fill={b.color} fillOpacity="0.55" />
                <line x1="0" y1="0" x2="10" y2="10" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" />
              </>
            )}
          </pattern>
        ))}
        <pattern id="gap-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="6" height="6" fill="rgba(255, 250, 240,0.7)" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#17352f" strokeOpacity="0.5" strokeWidth="1" />
        </pattern>
      </defs>
    </svg>
  )
}

/** A small square swatch filled with a band's hatch. */
export function Swatch({ i, size = 26 }: { i: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false" style={{ borderRadius: 6, border: '1px solid rgba(23, 53, 47,.35)' }}>
      <rect width={size} height={size} fill={`url(#band-${i})`} />
    </svg>
  )
}
