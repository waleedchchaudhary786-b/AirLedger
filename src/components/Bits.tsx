import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang, type Bi } from '../i18n'
import { FETCHED, SOURCES, fmtDate } from '../data/sources'
import { HeadKite } from './HeadKite'
import { KiteShape, type KiteKind } from './KiteShapes'
import { SETTLE, WordReveal, useReduced } from '../motion'

/* ------------------------------ icons ------------------------------ */
export type IconName = 'school' | 'lock' | 'truck' | 'hammer' | 'camera' | 'check' | 'cross' | 'search' | 'copy' | 'print' | 'play' | 'pause' | 'reset' | 'link' | 'up' | 'next' | 'prev' | 'plate' | 'ticket' | 'book' | 'timer' | 'spark' | 'down' | 'pencil' | 'calendar' | 'smoke' | 'map' | 'pin' | 'phone' | 'mask' | 'home' | 'heart' | 'child' | 'factory' | 'fire' | 'kiln' | 'bolt' | 'car'

const P: Record<IconName, ReactNode> = {
  school: <path d="M3 10 12 5l9 5-9 5-9-5Zm4 3v4c0 1.2 2.2 2.5 5 2.5s5-1.3 5-2.5v-4" />,
  lock: <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />,
  truck: <path d="M2 7h11v9H2zM13 10h4l3 3v3h-7zM6 19a1.7 1.7 0 1 0 0-.01M17 19a1.7 1.7 0 1 0 0-.01" />,
  hammer: <path d="m14 4 6 6-2.5 2.5-6-6zM12 8 3 17l3 3 9-9" />,
  camera: <path d="M3 8h4l1.5-2h7L17 8h4v11H3zM12 17.2a3.7 3.7 0 1 0 0-.01" />,
  check: <path d="m4 12.5 5 5L20 6.5" />,
  cross: <path d="M6 6l12 12M18 6 6 18" />,
  search: <><circle cx="10.5" cy="10.5" r="6.2" /><path d="m15.2 15.2 5 5" /></>,
  copy: <path d="M9 9h11v11H9zM5 15V4h11" />,
  print: <path d="M7 9V3h10v6M5 17H3v-7h18v7h-2M7 14h10v7H7z" />,
  play: <path d="M7 4.5v15l12-7.5z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  reset: <path d="M4 12a8 8 0 1 0 3-6.2M4 4v4.5h4.5" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  up: <path d="M12 19V5M5 12l7-7 7 7" />,
  next: <path d="M5 12h14M13 6l6 6-6 6" />,
  prev: <path d="M19 12H5M11 6l-6 6 6 6" />,
  plate: <path d="M3 8h18v8H3zM7 12h.01M11 12h2M17 12h.01" />,
  ticket: <path d="M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 8v10" />,
  book: <path d="M4 5c3-1 5-1 8 1 3-2 5-2 8-1v13c-3-1-5-1-8 1-3-2-5-2-8-1z" />,
  timer: <path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 1.5M9.5 2h5" />,
  down: <path d="M12 4v12M6 11l6 6 6-6M4 21h16" />,
  pencil: <path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4" />,
  calendar: <path d="M4 6h16v14H4zM4 10.5h16M8.5 3v4M15.5 3v4" />,
  smoke: <path d="M4 17h11a3 3 0 1 0-2.6-4.5A4.5 4.5 0 0 0 4 13.6M3 21h13M18 17h3M7 8.5c1.5-1.5 0-3 1.5-4.5M12 7c1.2-1.2 0-2.6 1.2-4" />,
  map: <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20zM9 4v13.5M15 6.5V20" />,
  pin: <path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11zM12 12.2a2.2 2.2 0 1 0 0-.01" />,
  phone: <path d="M6 3h3.5l1.5 4.5L9 9a13 13 0 0 0 6 6l1.5-2L21 14.5V18a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z" />,
  mask: <path d="M5 9c3 0 4.5-2 7-2s4 2 7 2v4c0 3.5-4 5.5-7 5.500S5 16.5 5 13zM5 10H3v3h2M19 10h2v3h-2M9 11.500h6M9 14.500h6" />,
  home: <path d="M3 11 12 4l9 7M6 9.500V20h12V9.500M10 20v-5.500h4V20" />,
  heart: <path d="M12 20S4 15 4 9.200A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.200C20 15 12 20 12 20zM7 12h2.500l1.5-2.5 2 4.5 1.2-2H17" />,
  child: <path d="M12 8.500a2.7 2.7 0 1 0 0-.01M7 13l5-1.5 5 1.500M12 11.500V16M9 21l3-5 3 5" />,
  factory: <path d="M3 20V10l5 3v-3l5 3V5h3l1 15zM3 20h18M16.5 8H21v12M7 16.500h.01M11 16.500h.01" />,
  fire: <path d="M12 21c4 0 6.5-2.7 6.5-6.200C18.5 10 14 8.5 13.5 3 10 5 9.5 8 10 10.5 8.5 10 8 9 8 8c-1.5 1.8-2.5 4-2.5 6.500C5.5 18.2 8 21 12 21z" />,
  kiln: <path d="M4 21v-7h16v7zM8 14V5h4v9M4 17.500h16M9 14v3.500M15 14v3.500M12 17.500V21M10 2.500h.01" />,
  bolt: <path d="M13 3 5 14h6l-1 7 8-11h-6z" />,
  car: <path d="M3 16v-3.500L5.5 7h11L20 12.500V16M3 16h18v-3M3 12.500h17M7 18.500a1.8 1.8 0 1 0 0-.01M17 18.500a1.8 1.8 0 1 0 0-.01" />,
  spark: <path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" />,
}

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {P[name]}
    </svg>
  )
}

/* ------------------------------ page head ------------------------------ */
export function PageHead({ title, desc, kind, art }: { title: Bi; desc?: Bi; kind: KiteKind; art?: ReactNode }) {
  const { l } = useLang()
  return (
    <header className="ph wrap pb-6 pt-32 md:pt-40">
      <h1 className="display mt-4 max-w-[17ch] text-[clamp(2.4rem,8vw,6.2rem)] [html[lang=ur]_&]:max-w-[22ch] [html[lang=ur]_&]:text-[clamp(2rem,6vw,4.6rem)]">
        <WordReveal text={l(title)} onMount delay={0.05} />
      </h1>
      {desc && (
        <motion.p className="mt-6 max-w-[52ch] text-[clamp(1.05rem,2vw,1.28rem)] font-medium" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}>
          {l(desc)}
        </motion.p>
      )}
      <HeadKite kind={kind}>{art}</HeadKite>
    </header>
  )
}

export function SectionHead({ title, body }: { n?: string; title: Bi; body?: Bi }) {
  const { l } = useLang()
  return (
    <div className="sec-head" data-two={!!body}>
      <h2 className="display max-w-[20ch] text-[clamp(1.9rem,4.6vw,3.6rem)]"><WordReveal key={l(title)} text={l(title)} delay={0.25} /></h2>
      {body && <p>{l(body)}</p>}
    </div>
  )
}

/** One large sentence with a figure beside it. */
export function Lead({ text, art, children }: { text: Bi; art: KiteKind; children?: ReactNode }) {
  const { l } = useLang()
  return (
    <div className="panel lead">
      <div><p className="lead-say">{l(text)}</p>{children}</div>
      <span className="lead-art" aria-hidden="true"><svg viewBox="-130 -128 260 250" className="ks" data-run="1"><KiteShape kind={art} /></svg></span>
    </div>
  )
}

/* ------------------------------ sourced chip ------------------------------ */
export function SourceChip({ id }: { id: string }) {
  const { lang, l } = useLang()
  const s = SOURCES[id]
  if (!s) return null
  return (
    <a className="chip sourced" href={s.url} target="_blank" rel="noopener noreferrer" title={`${l({ en: 'Fetched', ur: 'حاصل کیا گیا' })}: ${fmtDate(s.fetched ?? FETCHED, lang)}${s.note ? ' · ' + s.note : ''}`}>
      <Icon name="check" size={13} />
      <span>
        <bdi>{s.outlet}</bdi>{s.date && <>{lang === 'ur' ? '، ' : ', '}<span className="whitespace-nowrap">{fmtDate(s.date, lang)}</span></>}
      </span>
      <span aria-hidden="true">↗</span>
      <span className="sr-only">{l({ en: 'opens in a new tab', ur: 'نئے ٹیب میں کھلتا ہے' })}</span>
    </a>
  )
}

export const FetchedNote = () => {
  const { l, lang } = useLang()
  return (
    <p className="mono !normal-case !tracking-normal">
      {l({ en: 'Sources fetched', ur: 'ماخذ حاصل کیے گئے' })}: {fmtDate(FETCHED, lang)}
    </p>
  )
}

/* ------------------------------ accordion ------------------------------ */
export function Accordion({ items }: { items: { q: Bi; a: Bi }[] }) {
  const { l } = useLang()
  const [open, setOpen] = useState<number | null>(null)
  const reduced = useReduced()
  return (
    <div className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
      {items.map((it, i) => (
        <div key={i}>
          <h3>
            <button className="acc-btn" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              <span className="display text-[clamp(1.2rem,2.4vw,1.55rem)]">{l(it.q)}</span>
              <motion.span aria-hidden="true" animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.4, ease: SETTLE }} className="acc-plus">
                +
              </motion.span>
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0.1 : 0.55, ease: SETTLE }} style={{ overflow: 'hidden' }}>
                <p className="max-w-[62ch] pb-6 text-[1.04rem]">{l(it.a)}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  )
}

/* ------------------------------ glossary term ------------------------------ */
export function Term({ word, def }: { word: Bi; def: Bi }) {
  const { l } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <span className="term">
      <button className="term-btn" aria-expanded={open} onClick={() => setOpen(!open)} onBlur={() => setOpen(false)}>
        {l(word)}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span role="note" className="term-pop" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: SETTLE }}>
            {l(def)}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------ copy ------------------------------ */
export function CopyButton({ text, label }: { text: string; label: Bi }) {
  const { l } = useLang()
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(false), 2200)
    return () => clearTimeout(t)
  }, [done])
  return (
    <button
      className="btn btn-ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
        } catch {
          const ta = document.createElement('textarea')
          ta.value = text
          document.body.appendChild(ta)
          ta.select()
          try {
            document.execCommand('copy')
            setDone(true)
          } catch {
            /* nothing more to try */
          }
          ta.remove()
        }
      }}
    >
      <Icon name={done ? 'check' : 'copy'} size={18} />
      <span aria-live="polite">{done ? l({ en: 'Copied', ur: 'نقل ہو گیا' }) : l(label)}</span>
    </button>
  )
}
