/** THE MARK: a patang, the fighting kite of a Punjabi rooftop. It tugs when you point at it. */
export function LogoMark({ size = 38, light = false }: { size?: number; light?: boolean }) {
  if (size < 32) return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="logo-mark"><g>
      <path d="M12 1 21.5 10.5 12 20 2.5 10.5Z" fill="#b8323a" /><path d="M12 1 16.4 5.4 12 9.8 7.6 5.4Z" fill="#e9a06b" /><path d="M12 19 15.2 24H8.8Z" fill={light ? '#fff6e4' : '#17352f'} />
    </g></svg>
  )
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" aria-hidden="true" focusable="false" className="logo-mark">
      <g>
        <path d="M21 2 37 18 21 34 5 18Z" fill="#b8323a" />
        <path d="M21 2 27.6 8.6 21 15.2 14.4 8.6Z" fill="#fff6e4" />
        <path d="M21 2V34M5 18Q21 6.5 37 18" fill="none" stroke={light ? '#fff6e4' : '#17352f'} strokeWidth="1.6" />
        <path d="M21 32.5 26.5 41H15.5Z" fill={light ? '#fff6e4' : '#17352f'} />
      </g>
    </svg>
  )
}
