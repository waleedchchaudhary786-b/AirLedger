import { openSmoke } from './SmokeScreen'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useClarity } from '../clarity'
import { useLang, type Bi } from '../i18n'
import { Icon, type IconName } from './Bits'
import { SETTLE } from '../motion'

type Cmd = { id: string; label: Bi; hint: Bi; icon: IconName; run: () => void }

/** Press Ctrl or Cmd + K (or /) to jump anywhere. Arrow keys and Enter work. */
/** A page builds its long part a moment after its head, so wait for the place to exist. */
export function whenThere(id: string, then: (el: HTMLElement) => void, tries = 24) {
  const el = document.getElementById(id)
  if (el) then(el); else if (tries) window.setTimeout(() => whenThere(id, then, tries - 1), 100)
}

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
        if (anchor) whenThere(anchor, (el) => scrollToY(el.getBoundingClientRect().top + window.scrollY - 90))
      }
      if (loc.pathname !== path) {
        nav(path)
        window.setTimeout(jump, 1000)
      } else jump()
    },
    [loc.pathname, nav, scrollToY],
  )

  const cmds: Cmd[] = useMemo(
    () => [
      { id: 'home', label: { en: 'Home', ur: 'ہوم' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'next', run: () => go('/') },
      { id: 'today', label: { en: 'Last full day on record', ur: 'ریکارڈ کا آخری مکمل دن' }, hint: { en: 'The record', ur: 'ریکارڈ' }, icon: 'spark', run: () => go('/ledger', 'today') },
      { id: 'machine', label: { en: 'Play the record (sky machine)', ur: 'ریکارڈ چلائیں (آسمان کی مشین)' }, hint: { en: 'Home', ur: 'ہوم' }, icon: 'play', run: () => go('/', 'machine') },
      { id: 'punjab', label: { en: 'Punjab map, all 36 districts', ur: 'پنجاب کا نقشہ، تمام 36 اضلاع' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'map', run: () => go('/punjab') },
      { id: 'myair', label: { en: 'What did you breathe?', ur: 'آپ نے کیا سانس لیا؟' }, hint: { en: 'My air', ur: 'میری ہوا' }, icon: 'smoke', run: () => go('/my-air') },
      { id: 'fly', label: { en: 'Play: fly over a real year', ur: 'کھیلیں: ایک اصل سال کے اوپر اڑائیں' }, hint: { en: 'Game', ur: 'کھیل' }, icon: 'play', run: () => go('/fly', 'game') },
      { id: 'listen', label: { en: 'Listen to a year of air', ur: 'ہوا کا ایک سال سنیں' }, hint: { en: 'My air', ur: 'میری ہوا' }, icon: 'play', run: () => go('/my-air', 'year') },
      { id: 'open', label: { en: 'Who saw an open sky', ur: 'کھلا آسمان کسے ملا' }, hint: { en: 'Punjab', ur: 'پنجاب' }, icon: 'spark', run: () => go('/punjab', 'open') },
      { id: 'myths', label: { en: 'Smog: true or not?', ur: 'سموگ: درست یا غلط؟' }, hint: { en: 'Causes', ur: 'وجوہات' }, icon: 'check', run: () => go('/causes', 'myths') },
      { id: 'live', label: { en: 'Now and the next three days', ur: 'ابھی اور اگلے تین دن' }, hint: { en: 'Punjab', ur: 'پنجاب' }, icon: 'timer', run: () => go('/punjab', 'live') },
      { id: 'cmp', label: { en: 'Compare two districts', ur: 'دو اضلاع کا موازنہ' }, hint: { en: 'Punjab', ur: 'پنجاب' }, icon: 'next', run: () => go('/punjab', 'compare') },
      { id: 'causes', label: { en: 'Causes: where the smoke comes from', ur: 'وجوہات: دھواں کہاں سے آتا ہے' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'factory', run: () => go('/causes') },
      { id: 'desk', label: { en: 'What do I do today?', ur: 'آج کیا کروں؟' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'check', run: () => go('/today', 'desk') },
      { id: 'hours', label: { en: 'Best hours to go out', ur: 'باہر جانے کے بہتر گھنٹے' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'timer', run: () => go('/today', 'hours') },
      { id: 'plan', label: { en: 'Plan a wedding, match or trip', ur: 'شادی، میچ یا سفر طے کریں' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'calendar', run: () => go('/today', 'plan') },
      { id: 'purifier', label: { en: 'What size of air purifier?', ur: 'پیوریفائر کتنا بڑا؟' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'home', run: () => go('/today', 'purifier') },
      { id: 'report', label: { en: 'Write a smoke complaint', ur: 'دھوئیں کی شکایت لکھیں' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'pencil', run: () => go('/today', 'report') },
      { id: 'card', label: { en: 'Save the fridge card', ur: 'فریج کارڈ محفوظ کریں' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'down', run: () => go('/today', 'card') },
      { id: 'aid', label: { en: 'Someone is having an asthma attack', ur: 'کسی کو دمے کا دورہ پڑ رہا ہے' }, hint: { en: 'Body', ur: 'جسم' }, icon: 'heart', run: () => go('/body', 'asthma') },
      { id: 'body', label: { en: 'What smog does to the body', ur: 'سموگ جسم کے ساتھ کیا کرتی ہے' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'heart', run: () => go('/body') },
      { id: 'fixes', label: { en: 'Cities that cleaned their air', ur: 'وہ شہر جنہوں نے ہوا صاف کی' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'check', run: () => go('/fixes') },
      { id: 'rights', label: { en: 'My right to clean air, and the fines', ur: 'صاف ہوا کا حق اور جرمانے' }, hint: { en: 'Fixes', ur: 'حل' }, icon: 'book', run: () => go('/fixes', 'rights') },
      { id: 'aqi', label: { en: 'Turn an AQI number into PM2.5', ur: 'AQI کو PM2.5 میں بدلیں' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'reset', run: () => go('/today', 'aqi') },
      { id: 'family', label: { en: 'Advice for my whole family', ur: 'میرے گھر والوں کے لیے مشورہ' }, hint: { en: 'Your day', ur: 'آپ کا دن' }, icon: 'child', run: () => go('/today', 'family') },
      { id: 'coach', label: { en: 'Should I go outside?', ur: 'کیا مجھے باہر جانا چاہیے؟' }, hint: { en: 'Protect', ur: 'بچاؤ' }, icon: 'heart', run: () => go('/protect', 'coach') },
      { id: 'masks', label: { en: 'Which mask works', ur: 'کون سا ماسک مؤثر ہے' }, hint: { en: 'Protect', ur: 'بچاؤ' }, icon: 'mask', run: () => go('/protect', 'masks') },
      { id: 'call', label: { en: 'Report smoke or call for help', ur: 'دھوئیں کی شکایت یا مدد کے لیے کال' }, hint: { en: 'Protect', ur: 'بچاؤ' }, icon: 'phone', run: () => go('/protect', 'call') },
      { id: 'ledger', label: { en: 'The record, long-term chart', ur: 'ریکارڈ، طویل مدتی چارٹ' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'book', run: () => go('/ledger') },
      { id: 'timeline', label: { en: 'Policy timeline', ur: 'پالیسی ٹائم لائن' }, hint: { en: 'The record', ur: 'ریکارڈ' }, icon: 'lock', run: () => go('/ledger', 'timeline') },
      { id: 'guess', label: { en: 'Draw your guess', ur: 'اپنا اندازہ بنائیں' }, hint: { en: 'The record', ur: 'ریکارڈ' }, icon: 'pencil', run: () => go('/ledger', 'guess') },
      { id: 'thisdate', label: { en: 'This date, every year', ur: 'یہ تاریخ، ہر سال' }, hint: { en: 'The record', ur: 'ریکارڈ' }, icon: 'calendar', run: () => go('/ledger', 'thisdate') },
      { id: 'ulez', label: { en: 'What would a ULEZ do here?', ur: 'یہاں ULEZ کیا کر سکتا ہے؟' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'camera', run: () => go('/ulez') },
      { id: 'design', label: { en: 'Design a Lahore ULEZ', ur: 'لاہور کا ULEZ ڈیزائن کریں' }, hint: { en: 'ULEZ', ur: 'ULEZ' }, icon: 'hammer', run: () => go('/ulez', 'design') },
      { id: 'classroom', label: { en: 'Classroom activity', ur: 'کلاس روم سرگرمی' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'school', run: () => go('/classroom') },
      { id: 'timer', label: { en: 'Discussion timer', ur: 'مباحثے کا ٹائمر' }, hint: { en: 'Classroom', ur: 'کلاس روم' }, icon: 'timer', run: () => go('/classroom', 'timer') },
      { id: 'about', label: { en: 'About and sources', ur: 'تعارف اور ماخذ' }, hint: { en: 'Page', ur: 'صفحہ' }, icon: 'link', run: () => go('/about') },
      { id: 'lang', label: lang === 'en' ? { en: 'Switch to Urdu', ur: 'اردو میں بدلیں' } : { en: 'Switch to English', ur: 'انگریزی میں بدلیں' }, hint: { en: 'Language', ur: 'زبان' }, icon: 'spark', run: () => { setLang(lang === 'en' ? 'ur' : 'en'); setOpen(false) } },
      { id: 'calm', label: calm ? { en: 'Resume motion', ur: 'حرکت دوبارہ شروع کریں' } : { en: 'Hold your breath (pause motion)', ur: 'سانس روکیں (حرکت روکیں)' }, hint: { en: 'Motion', ur: 'حرکت' }, icon: calm ? 'play' : 'pause', run: () => { setCalm(!calm); setOpen(false) } },
      { id: 'me', label: { en: 'Dress Ghutroo the pigeon', ur: 'غٹرو کبوتر کو سجائیں' }, hint: { en: 'Play', ur: 'کھیل' }, icon: 'pencil', run: () => { setOpen(false); window.dispatchEvent(new CustomEvent('lal:me', { detail: { dress: true } })) } },
      { id: 'smoke', label: { en: 'Bring back the smoke screen', ur: 'دھوئیں کا پردہ واپس لائیں' }, hint: { en: 'Play', ur: 'کھیل' }, icon: 'smoke', run: () => { setOpen(false); openSmoke({ mode: 'intro' }) } },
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
          <motion.div role="dialog" aria-modal="true" aria-label={l({ en: 'Jump to', ur: 'کہیں بھی جائیں' })} className="palette" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: SETTLE }}>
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
    // a marker 700px down, so nothing has to be read back from the page while it scrolls
    const m = document.createElement('i')
    m.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:700px;pointer-events:none'
    document.body.append(m)
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting))
    io.observe(m)
    return () => { io.disconnect(); m.remove() }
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
