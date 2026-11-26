import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Icon, type IconName } from './Bits'
import { SETTLE } from '../motion'

type Cmd = { id: string; label: Bi; hint: Bi; icon: IconName; run: () => void }

/** Press Ctrl or Cmd + K (or /) to jump anywhere. Arrow keys and Enter work. */
export function Palette() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const nav = useNavigate()
  const loc = useLocation()
  const { lang, setLang, l, t } = useLang()
  const { calm, setCalm, scrollToY } = useClarity()

  const go = useCallback(
    (path: string, anchor?: string) => {
      setOpen(false)
      const jump = () => {
        if (!anchor) return
        const el = document.getElementById(anchor)
        if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - 90)
      }
      if (loc.pathname !== path) {
        nav(path)
        window.setTimeout(jump, 1500)
      } else jump()
    },
    [loc.pathname, nav, scrollToY],
  )

  const cmds: Cmd[] = useMemo(
    () => [
      { id: 'home', label: { en: 'Home', ur: 'ہوم' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'next', run: () => go('/') },
      { id: 'today', label: { en: "Today's reading (sample)", ur: 'آج کی ریڈنگ (نمونہ)' }, hint: { en: 'Home', ur: 'ہوم' }, icon: 'spark', run: () => go('/', 'today') },
      { id: 'ledger', label: { en: 'The record, long-term chart', ur: 'ریکارڈ، طویل مدتی چارٹ' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'book', run: () => go('/ledger') },
      { id: 'timeline', label: { en: 'Policy timeline', ur: 'پالیسی ٹائم لائن' }, hint: { en: 'The record', ur: 'ریکارڈ' }, icon: 'lock', run: () => go('/ledger', 'timeline') },
      { id: 'ulez', label: { en: 'What would a ULEZ do here?', ur: 'یہاں ULEZ کیا کر سکتا ہے؟' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'camera', run: () => go('/ulez') },
      { id: 'design', label: { en: 'Design a Lahore ULEZ', ur: 'لاہور کا ULEZ ڈیزائن کریں' }, hint: { en: 'ULEZ', ur: 'ULEZ' }, icon: 'hammer', run: () => go('/ulez', 'design') },
      { id: 'classroom', label: { en: 'Classroom activity', ur: 'کلاس روم سرگرمی' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'school', run: () => go('/classroom') },
      { id: 'timer', label: { en: 'Discussion timer', ur: 'مباحثے کا ٹائمر' }, hint: { en: 'Classroom', ur: 'کلاس روم' }, icon: 'timer', run: () => go('/classroom', 'timer') },
      { id: 'about', label: { en: 'About and sources', ur: 'تعارف اور ماخذ' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'link', run: () => go('/about') },
      { id: 'lang', label: lang === 'en' ? { en: 'Switch to Urdu', ur: 'اردو میں بدلیں' } : { en: 'Switch to English', ur: 'انگریزی میں بدلیں' }, hint: { en: 'Language', ur: 'زبان' }, icon: 'spark', run: () => { setLang(lang === 'en' ? 'ur' : 'en'); setOpen(false) } },
      { id: 'calm', label: calm ? { en: 'Resume motion', ur: 'حرکت دوبارہ شروع کریں' } : { en: 'Hold your breath (pause motion)', ur: 'سانس روکیں (حرکت روکیں)' }, hint: { en: 'Motion', ur: 'حرکت' }, icon: calm ? 'play' : 'pause', run: () => { setCalm(!calm); setOpen(false) } },
      { id: 'copy', label: { en: 'Copy link to this page', ur: 'اس صفحے کا لنک نقل کریں' }, hint: { en: 'Share', ur: 'شیئر' }, icon: 'copy', run: () => { try { navigator.clipboard.writeText(window.location.href) } catch { /* ignore */ } setOpen(false) } },
    ],
    [go, lang, setLang, calm, setCalm],
  )

  const list = useMemo(() => {
    const n = q.trim().toLowerCase()
    if (!n) return cmds
    return cmds.filter((c) => (c.label.en + ' ' + c.label.ur + ' ' + c.hint.en).toLowerCase().includes(n))
  }, [q, cmds])

  useEffect(() => setI(0), [q, open])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select')) {
        e.preventDefault()
        setOpen(true)
      } else if (e.key === 'Escape') setOpen(false)
    }
    const ev = () => setOpen(true)
    window.addEventListener('keydown', key)
    window.addEventListener('lal:palette', ev)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('lal:palette', ev)
    }
  }, [])
  useEffect(() => {
    if (open) {
      setQ('')
      requestAnimationFrame(() => input.current?.focus())
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <motion.div role="dialog" aria-modal="true" aria-label={l({ en: 'Jump to', ur: 'کہیں بھی جائیں' })} className="palette" initial={{ opacity: 0, y: -16, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: SETTLE }}>
            <div className="palette-in">
              <Icon name="search" size={20} />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={l({ en: 'Jump to a page or tool…', ur: 'کوئی صفحہ یا ٹول تلاش کریں…' })}
                aria-label={l({ en: 'Jump to', ur: 'کہیں بھی جائیں' })}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(list.length - 1, x + 1)) }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)) }
                  if (e.key === 'Enter') list[i]?.run()
                }}
              />
              <kbd>Esc</kbd>
            </div>
            <ul role="listbox" className="palette-list">
              {list.length === 0 && <li className="p-5 text-center">{l({ en: 'Nothing found', ur: 'کچھ نہیں ملا' })}</li>}
              {list.map((c, k) => (
                <li key={c.id} role="option" aria-selected={k === i}>
                  <button className="palette-row" data-on={k === i} onMouseEnter={() => setI(k)} onClick={c.run}>
                    <Icon name={c.icon} size={18} />
                    <span className="flex-1 text-start">{l(c.label)}</span>
                    <span className="mono !normal-case">{l(c.hint)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="palette-foot mono !normal-case">{t('site.name')} · Ctrl K</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Floating "back to the top" with a climbing sun. */
export function ToTop() {
  const { scrollToY } = useClarity()
  const { l } = useLang()
  const [show, setShow] = useState(false)
  useEffect(() => {
    const f = () => setShow(window.scrollY > 700)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.button className="to-top" aria-label={l({ en: 'Back to top', ur: 'اوپر جائیں' })} initial={{ opacity: 0, y: 24, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.8 }} transition={{ duration: 0.5, ease: SETTLE }} onClick={() => scrollToY(0)}>
          <Icon name="up" size={22} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
