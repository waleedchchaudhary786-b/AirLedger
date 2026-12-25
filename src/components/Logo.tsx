/**
 * THE MARK: a window opened onto a clear sky. Its shutters are shaped like lungs, because the sky outside is the air you breathe.
 * Khula means open and aasman means sky. The shutters open a little further when you point at it (index.css).
 */
const FRAME = 'M15 41V20C15 15 18.5 14 20.8 11.5C22.5 9.7 23.5 7.5 24 4.500C24.5 7.5 25.5 9.7 27.2 11.500C29.5 14 33 15 33 20V41Z'
export function LogoMark({ size = 38, light = false }: { size?: number; light?: boolean }) {
  return <svg width={size} height={size} viewBox="0.5 1 47 45" aria-hidden="true" focusable="false" className="logo-mark"><Mark light={light} small={size < 30} /></svg>
}
/** The drawing alone, for use inside another svg. Below 30 px the slats go and the lines thicken. */
export function Mark({ light = false, small = false }: { light?: boolean; small?: boolean }) {
  const slat = { stroke: '#fff6e4', strokeWidth: 1.8, strokeLinecap: 'round' as const, fill: 'none' }
  return (
    <>
      <g className="lm-l"><path d="M13 15.500C7.5 14.5 2.6 21 1.7 30.500C1 38 2.8 43.5 6.5 43.500C10 43.5 13 41 13 37Z" fill="#b8323a" />{!small && <path d="M10.3 21.5 6 24.500M10.3 28 4.8 31.500M10.3 34.5 5.3 38" {...slat} />}</g>
      <g className="lm-r"><path d="M35 15.500C40.5 14.5 45.4 21 46.3 30.500C47 38 45.2 43.5 41.5 43.500C38 43.5 35 41 35 37Z" fill="#b8323a" />{!small && <path d="M37.7 21.5 42 24.500M37.7 28 43.2 31.500M37.7 34.5 42.7 38" {...slat} />}</g>
      <path d={FRAME} fill="#a9d3c0" />
      <circle className="lm-sun" cx="24" cy="24.5" r={small ? 5.4 : 4.8} fill="#e9a06b" />
      <path d="M15 33.500C18.5 30.8 21.5 34.6 24.5 33S29.5 31 33 33.500V41H15Z" fill="#2f8f83" />
      <path d={FRAME} fill="none" stroke={light ? '#fff6e4' : '#17352f'} strokeWidth={small ? 3.2 : 2.5} strokeLinejoin="round" />
    </>
  )
}
/** An open-sky day: a small sun. */
export const Sun = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 1V4.500M12 19.500V23M1 12H4.500M19.5 12H23M4.2 4.2 6.7 6.700M17.3 17.3 19.8 19.800M4.2 19.8 6.7 17.300M17.3 6.7 19.8 4.2" stroke="#d2693c" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="12" cy="12" r="5.4" fill="#e9a06b" stroke="#d2693c" strokeWidth="1.4" />
  </svg>
)
