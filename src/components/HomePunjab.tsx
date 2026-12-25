import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useInView } from 'framer-motion'
import { DISTRICTS, PN, pIndex, pIso, saveDistrict, savedDistrict } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang } from '../i18n'
import { Reveal, useReduced } from '../motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { SectionHead, SourceChip, Icon } from './Bits'
import { PunjabMap, type MapApi } from './PunjabMap'
import { DistrictSelect } from './DistrictBits'
import { openSmoke } from './SmokeScreen'
import { moving } from '../ticker'

/** Home: the province first. The map plays autumn 2026 once, then rests on the newest day. */
const FROM = pIndex('2026-10-01')
export default function HomePunjab() {
  const { l, t, lang } = useLang()
  const reduced = useReduced()
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { margin: '0px 0px -25% 0px' })
  const api = useRef<MapApi>(null)
  const [i, setI] = useState(reduced ? PN - 1 : FROM)
  const [sel, setS] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict()))
  const pick = useMemo(() => (k: number) => { setS(k); saveDistrict(DISTRICTS[k].id) }, [])
  useEffect(() => { api.current?.set(DISTRICTS.map((d) => d.v[i]), DISTRICTS.map((d) => d.basis[i] !== 'm')) }, [i])
  const [run, setRun] = useState(0)
  useEffect(() => {
    if (!seen || reduced) return
    const id = setInterval(() => !moving() && setI((p) => { if (p >= PN - 1) { clearInterval(id); return p } return p + 1 }), 130)
    return () => clearInterval(id)
  }, [seen, reduced, run])
  const v = DISTRICTS[sel].v[i], b = bandOf(v)
  const top = DISTRICTS.map((d, k) => ({ k, v: d.v[i] })).sort((a, c) => c.v - a.v).slice(0, 3)
  const over = DISTRICTS.filter((d) => d.v[i] > 35).length
  return (
    <section id="punjab" className="wrap scroll-mt-24 py-[clamp(4rem,12vh,8rem)]">
      <Reveal><SectionHead title={{ en: 'Watch the smog arrive, district by district.', ur: 'سموگ کو ضلع بہ ضلع آتے دیکھیں۔' }} /></Reveal>
      <div ref={box} className="hp">
        <div className="hp-map"><PunjabMap api={api} sel={sel} onSel={pick} uid="hp" /></div>
        <div className="panel hp-card">
          <p className="mono !normal-case">{fmtDate(pIso(i), lang)}</p>
          <div className="hp-prog" dir="ltr" aria-hidden="true"><i style={{ transform: `scaleX(${(i - FROM) / (PN - 1 - FROM)})` }} /></div>
          <DistrictSelect id="hp-d" sel={sel} onSel={pick} label={{ en: 'Your district', ur: 'آپ کا ضلع' }} />
          <p className="mt-4 flex items-end gap-3"><span className="num text-[clamp(4.6rem,16vw,8rem)]" dir="ltr">{Math.round(v)}</span><span className="mb-3 leading-snug"><span className="mono block !normal-case">µg/m³</span><span className="flex items-center gap-2 font-semibold"><Glyph i={b.i} size={20} />{t(BANDS[b.i].nameKey)}</span></span></p>
          <p className="mt-2">{l({ en: `${over} of 36 districts were over Punjab’s daily limit of 35.`, ur: `36 میں سے ${over} اضلاع پنجاب کی روزانہ حد 35 سے اوپر تھے۔` })}</p>
          <p className="mono mt-5">{l({ en: 'Highest that day', ur: 'اس دن سب سے زیادہ' })}</p>
          <div className="mt-2 flex flex-wrap gap-2">{top.map((x) => <button key={x.k} className="pick" aria-pressed={x.k === sel} onClick={() => pick(x.k)}>{l(DISTRICTS[x.k])} <b dir="ltr">{x.v}</b></button>)}</div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/punjab" className="btn"><Icon name="map" size={18} /><span>{l({ en: 'Open the full map', ur: 'پورا نقشہ کھولیں' })}</span></Link>
            <button className="btn btn-ghost" onClick={() => openSmoke({ mode: 'hold', value: v, title: DISTRICTS[sel], sub: { en: fmtDate(pIso(i), 'en'), ur: fmtDate(pIso(i), 'ur') } })}><Icon name="smoke" size={18} /><span>{l({ en: 'Stand in this smoke', ur: 'اس دھوئیں میں کھڑے ہوں' })}</span></button>
            {!reduced && i >= PN - 1 && <button className="btn btn-ghost btn-sm self-center" onClick={() => { setI(FROM); setRun(run + 1) }}><Icon name="reset" size={16} /><span>{l({ en: 'Again', ur: 'دوبارہ' })}</span></button>}
          </div>
          <p className="mt-5 text-[0.88rem]">{l({ en: 'Stripes and ≈ mark estimates by PAQI. The rest were measured.', ur: 'دھاریاں اور ≈ PAQI کے تخمینے ہیں۔ باقی ناپا گیا ہے۔' })}</p>
          <div className="mt-2"><SourceChip id="paqi-data" /></div>
        </div>
      </div>
    </section>
  )
}
