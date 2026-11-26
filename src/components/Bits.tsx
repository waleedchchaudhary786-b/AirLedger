import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang, type Bi } from '../i18n'
import { FETCHED, SOURCES, fmtDate } from '../data/sources'
import { SETTLE, WordReveal, useReduced } from '../motion'

/* ------------------------------ icons ------------------------------ */
export type IconName = 'school' | 'lock' | 'truck' | 'hammer' | 'camera' | 'check' | 'cross' | 'search' | 'copy' | 'print' | 'play' | 'pause' | 'reset' | 'link' | 'up' | 'next' | 'prev' | 'plate' | 'ticket' | 'book' | 'timer' | 'spark'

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
export function PageHead({ eyebrow, title, desc }: { eyebrow: Bi; title: Bi; desc?: Bi }) {
  const { l } = useLang()
  return (
    <header className="wrap pb-6 pt-32 md:pt-40">
      <motion.p className="mono" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: SETTLE }}>
        {l(eyebrow)}
      </motion.p>
      <h1 className="display mt-4 max-w-[17ch] text-[clamp(2.4rem,8vw,6.2rem)] [html[lang=ur]_&]:max-w-[22ch] [html[lang=ur]_&]:text-[clamp(2rem,6vw,4.6rem)]">
        <WordReveal text={l(title)} onMount delay={0.7} />
      </h1>
      {desc && (
        <motion.p className="mt-6 max-w-[52ch] text-[clamp(1.05rem,2vw,1.28rem)] font-medium" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 1, ease: SETTLE }}>
          {l(desc)}
        </motion.p>
      )}
    </header>
  )
}

export function SectionHead({ n, title, body }: { n: string; title: Bi; body?: Bi }) {
  const { l } = useLang()
  return (
    <div className="mb-8">
      <p className="mono">{n}</p>
      <h2 className="display mt-3 max-w-[20ch] text-[clamp(1.9rem,4.6vw,3.6rem)]">{l(title)}</h2>
      {body && <p className="mt-4 max-w-[60ch] text-[1.08rem]">{l(body)}</p>}
    </div>
  )
}

/* ------------------------------ sourced chip ------------------------------ */
export function SourceChip({ id }: { id: string }) {
  const { lang, l } = useLang()
  const s = SOURCES[id]
  if (!s) return null
  return (
    <a className="chip sourced" href={s.url} target="_blank" rel="noopener noreferrer" title={`${l({ en: 'Fetched', ur: 'حاصل کیا گیا' })}: ${fmtDate(FETCHED, lang)}${s.note ? ' · ' + s.note : ''}`}>
      <Icon name="check" size={13} />
      <span>
        {s.outlet} · {fmtDate(s.date, lang)}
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
          <motion.span role="note" className="term-pop" initial={{ opacity: 0, y: 6, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: SETTLE }}>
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
