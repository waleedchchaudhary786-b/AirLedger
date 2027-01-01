import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'
import { useClarity } from '../clarity'
import { SHADE, book, dome, flower, pencil, puff, shape, tree } from './cutPaper'
import { papers, type World } from './world'

/**
 * THE SHEETS: below its stage a page is a pile of coloured paper, each sheet with a scissor-cut edge, sliding up over the one before.
 * On each edge a small paper thing lies folded flat, and stands up like a page in a pop-up book when it comes on screen.
 */
type Stand = 'grove' | 'minar' | 'wheat' | 'kiln' | 'rickshaw' | 'lamp' | 'pencils' | 'books' | 'people' | 'flowers' | 'pots'
const G = '#2d6b45', G2 = '#4a9159', CREAM = '#fff6e4', RED = '#c9403c', INK = '#1c2f3a'
export const person = (x: number, h: number, cloth: string, skin: string, scarf?: string) => { const r = h * 0.13, y = 130 - h + r; return `${shape(`M${x - h * 0.2} 130C${x - h * 0.17} ${130 - h * 0.5} ${x - h * 0.13} ${y + r * 1.4} ${x} ${y + r * 0.9}C${x + h * 0.13} ${y + r * 1.4} ${x + h * 0.17} ${130 - h * 0.5} ${x + h * 0.2} 130Z`, cloth)}<path d="M${x} ${y + r}C${x + h * 0.13} ${y + r * 1.4} ${x + h * 0.17} ${130 - h * 0.5} ${x + h * 0.2} 130H${x}Z" ${SHADE}/>${scarf ? shape(`M${x - r * 1.45} ${y + r * 1.9}C${x - r * 1.7} ${y - r * 1.5} ${x + r * 1.7} ${y - r * 1.5} ${x + r * 1.45} ${y + r * 1.9}Z`, scarf) : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${skin}"/>${scarf ? '' : shape(`M${x - r} ${y - r * 0.15}C${x - r} ${y - r * 1.5} ${x + r} ${y - r * 1.5} ${x + r} ${y - r * 0.15}C${x + r * 0.5} ${y - r * 0.6} ${x - r * 0.5} ${y - r * 0.6} ${x - r} ${y - r * 0.15}Z`, '#2a1a1c')}${shape(`M${x - r * 0.9} ${y + r * 0.1}H${x + r * 0.9}C${x + r * 0.8} ${y + r * 0.95} ${x + r * 0.3} ${y + r} ${x} ${y + r}C${x - r * 0.3} ${y + r} ${x - r * 0.8} ${y + r * 0.95} ${x - r * 0.9} ${y + r * 0.1}Z`, '#fffaf0')}` }
const pot = (x: number, r: number, c: string) => `${shape(`M${x - r * 0.45} ${130 - r * 1.9}H${x + r * 0.45}L${x + r * 0.4} ${130 - r * 1.6}C${x + r * 1.2} ${130 - r * 1.3} ${x + r * 1.1} ${130 - r * 0.2} ${x + r * 0.5} 130H${x - r * 0.5}C${x - r * 1.1} ${130 - r * 0.2} ${x - r * 1.2} ${130 - r * 1.3} ${x - r * 0.4} ${130 - r * 1.6}Z`, c)}<path d="M${x} ${130 - r * 1.9}H${x + r * 0.45}L${x + r * 0.4} ${130 - r * 1.6}C${x + r * 1.2} ${130 - r * 1.3} ${x + r * 1.1} ${130 - r * 0.2} ${x + r * 0.5} 130H${x}Z" ${SHADE}/>`
/** Drawn in a box 220 wide, standing on 130. */
const STANDS: Record<Stand, string> = {
  grove: `${tree(52, 130, 104, G)}${tree(88, 130, 70, G2)}${tree(150, 130, 84, G)}${flower(118, 112, 8, '#e86a7c')}<path d="M118 118V130" stroke="${G}" stroke-width="3"/>`,
  minar: `<rect x="66" y="36" width="16" height="94" fill="#c9553f"/><rect x="74" y="36" width="8" height="94" ${SHADE}/>${shape('M61 62H87V68H61ZM61 98H87V104H61Z', CREAM)}${dome(74, 36, 11, CREAM)}${shape('M90 130V78H168V130Z', '#dd6b4c')}${dome(129, 78, 25, '#fffaf0')}${shape('M117 130V104C117 95 126 93 129 87C132 93 141 95 141 104V130Z', '#5a1f1c')}<path d="M129 78H168V130H141V104C141 95 132 93 129 87Z" ${SHADE}/>`,
  wheat: Array.from({ length: 13 }, (_, i) => { const x = 34 + i * 12.5, h = 52 + ((i * 37) % 34), b = ((i * 13) % 9) - 4; return `<path d="M${x} 130Q${x} ${130 - h * 0.6} ${x + b} ${130 - h}" fill="none" stroke="#c98f2c" stroke-width="2.6"/>${[0, 1, 2, 3].map((k) => `<ellipse cx="${x + b + (k % 2 ? 4 : -4)}" cy="${130 - h + k * 6}" rx="3.4" ry="6" transform="rotate(${k % 2 ? 24 : -24} ${x + b} ${130 - h + k * 6})" fill="${k % 2 ? '#e3aa3c' : '#f2c25c'}"/>`).join('')}` }).join(''),
  kiln: `<g class="cut-p">${puff(116, 14, 9, '#8a7862')}</g><g class="cut-p cut-late">${puff(134, 4, 7, '#a39278')}</g>${shape('M96 130L102 34H120L126 130Z', '#d0573a')}<path d="M111 34H120L126 130H111Z" ${SHADE}/>${shape('M100 50H122L123 60H99Z', CREAM)}<rect x="98" y="28" width="26" height="8" rx="2" fill="#8f2f22"/>${shape('M44 130C44 104 58 98 76 98H146C164 98 178 104 178 130Z', '#8f2f22')}<g class="cut-g">${shape('M62 130V116C62 109 69 108 71 104C73 108 80 109 80 116V130ZM102 130V116C102 109 109 108 111 104C113 108 120 109 120 116V130ZM142 130V116C142 109 149 108 151 104C153 108 160 109 160 116V130Z', '#ffb14e')}</g>`,
  rickshaw: `<g class="cut-p">${puff(26, 112, 6, '#7d705d')}</g><g class="cut-j" transform="translate(-190 -99)">${shape('M236 214V166H350L374 190V214Z', '#2f8f83')}${shape('M228 168C228 138 250 126 282 126H326C346 126 356 144 364 166L356 170H236Z', '#ffc22e')}${shape('M250 164C252 146 264 142 286 142V164ZM296 164V142H320C334 142 340 152 346 164Z', '#123c44')}${shape('M286 164H296V200H286Z', '#1f6a5a')}<path d="M236 172H354" stroke="#d23b3f" stroke-width="5" stroke-dasharray="7 5"/>${flower(262, 190, 10, '#e86a7c')}${flower(324, 190, 10, CREAM)}<circle cx="370" cy="192" r="6" fill="#fff0a8"/><circle cx="262" cy="214" r="15" fill="#2a1a1c"/><circle cx="262" cy="214" r="6" fill="${CREAM}"/><circle cx="350" cy="214" r="15" fill="#2a1a1c"/><circle cx="350" cy="214" r="6" fill="${CREAM}"/></g>`,
  lamp: `<path d="M84 130V26C84 14 96 10 108 12" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${shape('M98 12H126L120 26H104Z', INK)}<path d="M104 26H120L136 78H88Z" fill="#ffd98a" opacity=".38"/><circle cx="112" cy="27" r="5" fill="#ffe3a0"/>${shape('M74 130L79 116H89L94 130Z', INK)}${tree(152, 130, 74, G)}`,
  pencils: `<g transform="translate(-76 -106)">${pencil(130, 150, '#2f8f83')}${pencil(156, 122, RED)}${pencil(182, 164, '#76549a')}${pencil(208, 138, '#e7923c')}</g>`,
  books: `${book(46, 112, 116, 18, RED)}${book(58, 95, 100, 17, '#2f8f83')}${book(50, 79, 92, 16, '#76549a')}${shape('M150 130L160 74L176 78L166 130Z', '#e7923c')}`,
  people: `${person(70, 92, '#2f7f7c', '#c68a5c')}${person(118, 98, '#8f3158', '#b9764a', '#e0566a')}${person(158, 62, '#d98a2e', '#c68a5c')}`,
  flowers: [44, 74, 104, 136, 164].map((x, i) => { const h = 46 + ((i * 29) % 38); return `<path d="M${x} 130Q${x + 5} ${130 - h * 0.5} ${x} ${130 - h}" fill="none" stroke="${G}" stroke-width="3.6"/><ellipse cx="${x + 8}" cy="${130 - h * 0.45}" rx="9" ry="4" transform="rotate(-28 ${x + 8} ${130 - h * 0.45})" fill="${G2}"/>${flower(x, 130 - h, 11, ['#e86a7c', CREAM, '#e7923c', '#c25468', CREAM][i])}` }).join(''),
  pots: `${pot(70, 24, '#c9653f')}${pot(118, 18, '#8f3a2c')}${pot(156, 13, '#d98a4a')}${flower(118, 84, 9, '#e86a7c')}${flower(108, 78, 7, CREAM)}`,
}
const SET: Record<World, Stand[]> = {
  punjab: ['minar', 'wheat', 'grove', 'people', 'pots'], air: ['flowers', 'people', 'grove', 'lamp'], fly: ['people', 'grove', 'minar'], record: ['books', 'lamp', 'minar', 'grove', 'pots'],
  causes: ['kiln', 'rickshaw', 'wheat', 'people', 'lamp'], protect: ['people', 'flowers', 'grove', 'pots'], ulez: ['rickshaw', 'lamp', 'people', 'grove', 'minar'], class: ['pencils', 'books', 'people', 'flowers'],
  today: ['people', 'rickshaw', 'pots', 'flowers', 'lamp'], about: ['grove', 'flowers', 'books'], body: ['people', 'flowers', 'lamp', 'grove', 'pots'], fix: ['grove', 'lamp', 'people', 'flowers', 'minar'],
}
type P = { world?: World; stand?: Stand | null; tone?: 0 | 1 | 2 | 3; children: ReactNode; inner?: string } & HTMLAttributes<HTMLElement>
export function Sheet({ world, stand, tone, children, className = '', inner = '', style, ...rest }: P) {
  const ref = useRef<HTMLElement>(null), pop = useRef<HTMLElement>(null)
  const { reduced, calm } = useClarity()
  const [n, setN] = useState<{ i: number; w: World } | null>(null), [up, setUp] = useState(false)
  useLayoutEffect(() => { const el = ref.current!, all = [...(el.parentElement?.querySelectorAll(':scope > .sheet') ?? [])]; setN({ i: Math.max(0, all.indexOf(el)), w: (el.closest<HTMLElement>('[data-world]')?.dataset.world as World) ?? 'punjab' }) }, [])
  useLayoutEffect(() => {
    if (!pop.current) return
    const io = new IntersectionObserver(([e]) => setUp(e.isIntersecting), { rootMargin: '0px 0px -14% 0px' }); io.observe(ref.current!.querySelector('.sheet-line')!)
    return () => io.disconnect()
  }, [n])
  const k = n?.i ?? 0, w = world ?? n?.w ?? 'punjab', set = SET[w], what = stand === null ? null : stand ?? set[k % set.length]
  return (
    <section ref={ref} className={`sheet ${className}`} data-k={tone ?? (k % 4)} data-cut={k % 3} style={{ ...(world ? papers(world) : null), ...style }} {...rest}>
      <i className="sheet-line" aria-hidden="true" />
      {what && n && <span ref={pop} className="stand" data-what={what} data-up={up || reduced || calm} data-side={k % 2} style={{ ['--at' as string]: `${[7, 9, 24, 14, 4][k % 5]}%` }} aria-hidden="true"><svg viewBox="0 0 220 134" className="ks cut" data-run={up ? '1' : '0'} dangerouslySetInnerHTML={{ __html: STANDS[what] }} /></span>}
      <div className={`wrap sheet-in ${inner}`}>{children}</div>
    </section>
  )
}
