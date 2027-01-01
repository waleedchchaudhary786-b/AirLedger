import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FETCHED, SOURCES, fmtDate, type Source } from '../data/sources'
import { useLang, type Bi } from '../i18n'
import { useReduced } from '../motion'

/** THE LIBRARY: every source on the site is a paper book on a shelf. Pull one out to see when it was written, when we read it and where it is. */
const SHELF: { t: Bi; c: string[]; ids: RegExp }[] = [
  { t: { en: 'Air readings and maps', ur: 'ہوا کی پیمائشیں اور نقشے' }, c: ['#1f5f5a', '#26756b', '#17443f'], ids: /^(paqi-data|smog-replay|wfp-|open-meteo|airnow-|nakai|crea-|epd-h1|aqli)/ },
  { t: { en: 'Health and safety', ur: 'صحت اور حفاظت' }, c: ['#8f2f3f', '#b8323a', '#6d2233'], ids: /^(who-ambient|lancet|nhs|epa-|cfr-|noaa-|who-|uc-|wa-|cdc-|rescue|berkeley|fastco)/ },
  { t: { en: 'Where the smoke comes from', ur: 'دھواں کہاں سے آتا ہے' }, c: ['#8a4a1c', '#a8641f', '#6b3514'], ids: /^(paqi-report|dawn-paqi|tribune-paqi|news-urban|tnt-|fao-|brecorder|profit|dailytimes|arab|tns-)/ },
  { t: { en: 'Cities that cleaned up', ur: 'وہ شہر جنہوں نے ہوا صاف کی' }, c: ['#4f5a16', '#6e7a26', '#3a420f'], ids: /^(krakow|beijing|unep|london-year)/ },
  { t: { en: 'London and the price of driving', ur: 'لندن اور گاڑی چلانے کی قیمت' }, c: ['#3f3768', '#5a4c93', '#2c2650'], ids: /^(bexley|tfl-|which|gbnews|imf|tax)/ },
  { t: { en: 'Punjab’s rules, in the news', ur: 'پنجاب کے قواعد، خبروں میں' }, c: ['#1f3f52', '#2f647e', '#16303f'], ids: /./ },
]
export function Library() {
  const { l, lang } = useLang()
  const reduced = useReduced()
  const all = useMemo(() => Object.values(SOURCES), [])
  const [q, setQ] = useState(''), [id, setId] = useState('paqi-data')
  const shelves = useMemo(() => { const left = new Set(all); return SHELF.map((s) => { const b = all.filter((x) => left.has(x) && s.ids.test(x.id)); b.forEach((x) => left.delete(x)); return { ...s, b } }) }, [all])
  const hit = (s: Source) => !q || `${s.outlet} ${s.note ?? ''} ${s.id} ${s.date ?? ''}`.toLowerCase().includes(q.toLowerCase().trim())
  const s = SOURCES[id], n = all.filter(hit).length
  return (
    <div className="lib">
      <div className="lib-top">
        <label className="block" htmlFor="lib-q"><span className="mono mb-1 block">{l({ en: 'Find a source', ur: 'ماخذ تلاش کریں' })}</span><input id="lib-q" type="search" className="field !bg-none w-full" value={q} onChange={(e) => setQ(e.target.value)} placeholder={l({ en: 'Dawn, EPA, 2024', ur: 'Dawn, EPA, 2024' })} /></label>
        <p className="mono" aria-live="polite">{l({ en: `${n} of ${all.length} sources`, ur: `${all.length} میں سے ${n} ماخذ` })}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={id} className="lib-card" initial={{ opacity: 0, rotateX: reduced ? 0 : -60 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ type: 'spring', stiffness: 170, damping: 18 }} aria-live="polite">
            <p className="display" dir="ltr">{s.outlet}</p>
            {s.note && <p className="mt-2" dir="ltr">{s.note}</p>}
            <p className="mt-3 text-[0.92rem]">{s.date && <>{l({ en: 'Written', ur: 'تاریخ' })}: {fmtDate(s.date, lang)}<br /></>}{l({ en: 'Read by us', ur: 'ہم نے پڑھا' })}: {fmtDate(s.fetched ?? FETCHED, lang)}</p>
            <a className="btn mt-4" href={s.url} target="_blank" rel="noopener noreferrer"><span>{l({ en: 'Open the source', ur: 'ماخذ کھولیں' })}</span><span aria-hidden="true">↗</span></a>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="lib-shelves">
        {shelves.map((h) => (
          <div key={h.t.en} className="shelf" hidden={!h.b.some(hit)}>
            <h3>{l(h.t)}</h3>
            <div className="shelf-b" dir="ltr">{h.b.map((x, i) => <button key={x.id} className="book" aria-pressed={x.id === id} disabled={!hit(x)} onClick={() => setId(x.id)} style={{ ['--b' as string]: h.c[i % 3], height: 152 + ((i * 47) % 62), width: 42 + ((i * 29) % 12) }} title={x.outlet}><span>{x.outlet}{x.date ? `, ${fmtDate(x.date, 'en')}` : ''}</span></button>)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
