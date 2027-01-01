import { useMemo, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { motion } from 'framer-motion'
import { useClarityRange } from '../clarity'
import { useLang } from '../i18n'
import { Later, Reveal, SETTLE, useReduced } from '../motion'
import { BANDS, Glyph, bandOf } from '../bands'
import { OPEN, BRAND } from '../brand'
import { DISTRICTS, PMETA, PN, pIndex, pIso, saveDistrict, savedDistrict } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { Icon, PageHead, SectionHead, SourceChip } from '../components/Bits'
import { Contents, NextPage } from '../components/Extras'
import { DistrictSelect } from '../components/DistrictBits'
import { Strokes, StrokesKey } from '../components/Strokes'
import { openSmoke } from '../components/SmokeScreen'

/** Berkeley Earth's rule of thumb: 22 µg/m³ of PM2.5 for one day does about the harm of one cigarette. */
const CIG = 22
const PRE = [
  { a: '2026-10-01', b: PMETA.last, t: { en: 'This smog season', ur: 'اس بار کا سموگ موسم' } },
  { a: '2026-01-01', b: PMETA.last, t: { en: '2026 so far', ur: '2026 اب تک' } },
  { a: '2025-01-01', b: '2025-12-31', t: { en: 'All of 2025', ur: 'پورا 2025' } },
]
const avgOf = (i: number, a: number, b: number) => { let s = 0; for (let k = a; k <= b; k++) s += DISTRICTS[i].v[k]; return s / (b - a + 1) }

function Cigs({ n }: { n: number }) {
  const reduced = useReduced()
  const whole = Math.ceil(n)
  return (
    <div className="cigs" dir="ltr" aria-hidden="true">
      {Array.from({ length: Math.min(24, whole) }, (_, i) => {
        const part = i === whole - 1 ? n - (whole - 1) : 1
        return (
          <span key={`${i}-${whole}`} className="cig">
            <motion.i initial={{ scaleY: 1 }} animate={{ scaleY: 1 - part * 0.92 }} transition={{ duration: reduced ? 0 : 1.5, delay: reduced ? 0 : 0.2 + i * 0.12, ease: SETTLE }} />
            <b />
            {!reduced && <u style={{ animationDelay: `${i * 0.43}s` }} />}
          </span>
        )
      })}
    </div>
  )
}

export default function MyAir() {
  useClarityRange(0.25, 0.95)
  const { l, t, lang } = useLang()
  const [sel, setS] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict()))
  const [a, setA] = useState(PRE[1].a)
  const [b, setB] = useState(PRE[1].b)
  const pick = (i: number) => { setS(i); saveDistrict(DISTRICTS[i].id) }
  const D = DISTRICTS[sel]
  const ia = Math.max(0, Math.min(PN - 1, pIndex(a))), ib = Math.max(ia, Math.min(PN - 1, pIndex(b)))
  const R = useMemo(() => {
    const days = ib - ia + 1
    let sum = 0, blue = 0, over = 0, hi = ia, lo = ia, m = 0
    for (let k = ia; k <= ib; k++) { const v = D.v[k]; sum += v; if (v <= OPEN) blue++; if (v > 35) over++; if (v > D.v[hi]) hi = k; if (v < D.v[lo]) lo = k; if (D.basis[k] === 'm') m++ }
    const all = DISTRICTS.map((_, i) => ({ i, v: avgOf(i, ia, ib) })).sort((p, q) => p.v - q.v)
    return { days, avg: sum / days, total: sum / CIG, blue, over, hi, lo, m, clean: all[0], dirty: all[35], rank: all.findIndex((q) => q.i === sel) + 1 }
  }, [D, ia, ib, sel])
  const per = R.avg / CIG, band = bandOf(R.avg)
  const swap = (na: string, nb: string) => { if (na && nb) { setA(na < nb ? na : nb); setB(na < nb ? nb : na) } }
  const range = `${fmtDate(pIso(ia), lang)} ${l({ en: 'to', ur: 'سے' })} ${fmtDate(pIso(ib), lang)}`
  const range1 = fmtDate(pIso(ia), lang)
  const msg = l({ en: `From ${fmtDate(pIso(ia), 'en')} to ${fmtDate(pIso(ib), 'en')}, ${D.en}’s air averaged ${Math.round(R.avg)} µg/m³ of PM2.5. By Berkeley Earth’s rough rule that is like ${per.toFixed(1)} cigarettes a day. Open-sky days: ${R.blue} of ${R.days}. ${BRAND.name.en}: ${BRAND.url}`, ur: `${fmtDate(pIso(ia), 'ur')} سے ${fmtDate(pIso(ib), 'ur')} تک ${D.ur} کی ہوا میں PM2.5 کا اوسط ${Math.round(R.avg)} مائیکروگرام رہا۔ برکلے ارتھ کے اندازے سے یہ روزانہ ${per.toFixed(1)} سگریٹ جیسا ہے۔ کھلے آسمان کے دن: ${R.days} میں سے ${R.blue}۔ ${BRAND.name.ur}: ${BRAND.url}` })
  const three = [R.clean, { i: sel, v: R.avg }, R.dirty].filter((x, k, arr) => arr.findIndex((y) => y.i === x.i) === k)

  return (
    <>
      <PageHead kind="air" title={{ en: 'What did you breathe?', ur: 'آپ نے کیا سانس لیا؟' }} desc={{ en: 'Choose where you live and the dates you were there. Nothing you enter leaves this page.', ur: 'اپنا ضلع اور وہ تاریخیں چنیں جب آپ وہاں تھے۔ آپ جو چنتے ہیں وہ اس صفحے سے باہر نہیں جاتا۔' }} tabs={<Contents items={[{ id: 'pick', t: { en: 'Your place and dates', ur: 'آپ کی جگہ اور دن' } }, { id: 'total', t: { en: 'What you breathed', ur: 'آپ نے کیا سانس لیا' } }, { id: 'else', t: { en: 'Somewhere else', ur: 'کہیں اور' } }, { id: 'year', t: { en: 'The whole year', ur: 'پورا سال' } }]} />} />
      <Later>
      <Sheet id="pick">
        <div className="panel p-5 sm:p-8">
          <div className="grid items-end gap-4 md:grid-cols-[1.3fr_1fr_1fr]">
            <DistrictSelect id="ma-d" sel={sel} onSel={pick} label={{ en: 'District', ur: 'ضلع' }} />
            <label className="block" htmlFor="ma-a"><span className="mono mb-1 block">{l({ en: 'From', ur: 'سے' })}</span><input id="ma-a" type="date" className="field !bg-none !pe-3 w-full" min={PMETA.start} max={PMETA.last} value={a} onChange={(e) => swap(e.target.value, b)} /></label>
            <label className="block" htmlFor="ma-b"><span className="mono mb-1 block">{l({ en: 'To', ur: 'تک' })}</span><input id="ma-b" type="date" className="field !bg-none !pe-3 w-full" min={PMETA.start} max={PMETA.last} value={b} onChange={(e) => swap(a, e.target.value)} /></label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">{PRE.map((p) => <button key={p.a} className="pick" aria-pressed={a === p.a && b === p.b} onClick={() => { setA(p.a); setB(p.b) }}>{l(p.t)}</button>)}</div>
        </div>
      </Sheet>

      <Sheet id="total" aria-live="polite">
        <div className="ma">
          <div className="ma-main">
            <p>{l(R.days === 1 ? { en: `On ${range1} in ${D.en}, the air did about as much harm as`, ur: `${range1} کو ${D.ur} کی ہوا نے تقریباً اتنا نقصان کیا جتنا` } : { en: `On an average day in ${D.en}, ${range}, the air did about as much harm as`, ur: `${D.ur} میں، ${range} تک، ایک اوسط دن کی ہوا نے تقریباً اتنا نقصان کیا جتنا` })}</p>
            <p className="ma-big"><span className="num" dir="ltr">{per.toFixed(1)}</span><span className="display">{l({ en: per.toFixed(1) === '1.0' ? 'cigarette' : 'cigarettes', ur: 'سگریٹ' })}</span></p>
            <Cigs n={per} />
            {R.days > 1 && <p className="ma-tot">{l({ en: `About ${Math.round(R.total).toLocaleString('en-GB')} over ${R.days} ${R.days === 1 ? 'day' : 'days'}.`, ur: `${R.days} دنوں میں تقریباً ${Math.round(R.total).toLocaleString('en-GB')}۔` })}</p>}
          </div>
          <div className="ma-side">
            <div><span className="num" dir="ltr">{Math.round(R.avg)}</span><p>{l({ en: 'µg/m³ of PM2.5 on average', ur: 'مائیکروگرام PM2.5 اوسطاً' })}<span className="flex items-center gap-2 font-semibold"><Glyph i={band.i} size={18} />{t(BANDS[band.i].nameKey)}</span></p></div>
            <div><span className="num" dir="ltr">{R.blue}</span><p>{l({ en: `open-sky days out of ${R.days}, at or under 15`, ur: `کھلے آسمان کے دن، ${R.days} میں سے، 15 یا کم` })}</p></div>
            <div><span className="num" dir="ltr">{R.over}</span><p>{l({ en: 'days over Punjab’s own limit of 35', ur: 'دن پنجاب کی اپنی حد 35 سے اوپر' })}</p></div>
            <div><span className="num" dir="ltr">{D.v[R.hi]}</span><p>{l({ en: `on the worst day, ${fmtDate(pIso(R.hi), 'en')}. The best was ${D.v[R.lo]} on ${fmtDate(pIso(R.lo), 'en')}`, ur: `بدترین دن، ${fmtDate(pIso(R.hi), 'ur')}۔ بہترین ${fmtDate(pIso(R.lo), 'ur')} کو ${D.v[R.lo]}` })}</p></div>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <a className="btn" href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener noreferrer"><Icon name="phone" size={18} /><span>{l({ en: 'Send on WhatsApp', ur: 'واٹس ایپ پر بھیجیں' })}</span></a>
          <button className="btn btn-ghost" onClick={() => openSmoke({ mode: 'hold', value: D.v[R.hi], title: { en: D.en, ur: D.ur }, sub: { en: `Your worst day, ${fmtDate(pIso(R.hi), 'en')}`, ur: `آپ کا بدترین دن، ${fmtDate(pIso(R.hi), 'ur')}` } })}><Icon name="smoke" size={18} /><span>{l({ en: 'Stand in your worst day', ur: 'اپنے بدترین دن میں کھڑے ہوں' })}</span></button>
        </div>
        <p className="mt-5 max-w-[72ch] text-[0.95rem]">{l({ en: `The cigarette figure is a rough rule from Berkeley Earth, an independent research group: 22 µg/m³ for a day is about one cigarette. It compares harm across whole populations. It is not a count for your own lungs, and it assumes you breathed outdoor air all day. ${R.m} of these ${R.days} days were measured, the rest estimated.`, ur: `سگریٹ والا عدد ایک آزاد تحقیقی گروپ برکلے ارتھ کا موٹا اندازہ ہے: ایک دن کے لیے 22 مائیکروگرام تقریباً ایک سگریٹ۔ یہ پوری آبادی کے نقصان کا موازنہ ہے، آپ کے اپنے پھیپھڑوں کی گنتی نہیں، اور یہ فرض کرتا ہے کہ آپ نے سارا دن باہر کی ہوا لی۔ ان ${R.days} دنوں میں سے ${R.m} ناپے گئے، باقی تخمینہ ہیں۔` })}</p>
        <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="berkeley-cig" /><SourceChip id="paqi-data" /><SourceChip id="crea-punjab" /></div>
      </Sheet>

      <Sheet id="else">
        <Reveal><SectionHead title={{ en: 'Same days, somewhere else.', ur: 'وہی دن، کہیں اور۔' }} body={{ en: `${D.en} came ${R.rank} of 36 for these dates, where 1 is the cleanest.`, ur: `ان تاریخوں میں ${D.ur} کا نمبر 36 میں سے ${R.rank} رہا، جہاں 1 سب سے صاف ہے۔` }} /></Reveal>
        <div className="panel p-5 sm:p-8"><ul className="else">{three.map((x) => <li key={x.i} data-me={x.i === sel}><span className="font-semibold">{l(DISTRICTS[x.i])}{x.i === sel ? l({ en: ', you', ur: '، آپ' }) : x.i === R.clean.i ? l({ en: ', cleanest', ur: '، سب سے صاف' }) : l({ en: ', dirtiest', ur: '، سب سے آلودہ' })}</span><span className="else-b" aria-hidden="true"><motion.i animate={{ scaleX: x.v / R.dirty.v }} initial={false} transition={{ duration: 0.8, ease: SETTLE }} style={{ background: BANDS[bandOf(x.v).i].color }} /></span><span className="num" dir="ltr">{Math.round(x.v)}</span></li>)}</ul></div>
      </Sheet>
      <Sheet id="year">
        <Reveal><SectionHead title={{ en: `Every day of ${b.slice(0, 4)}, one brush stroke.`, ur: `${b.slice(0, 4)} کا ہر دن، برش کی ایک لکیر۔` }} body={{ en: `${D.en}. Taller and darker means dirtier air. A small sun marks an open-sky day.`, ur: `${D.ur}۔ لمبی اور گہری لکیر کا مطلب زیادہ گندی ہوا ہے۔ چھوٹا سورج کھلے آسمان کا دن ہے۔` }} /></Reveal>
        <div className="panel p-4 sm:p-7"><Strokes sel={sel} year={+b.slice(0, 4)} /><StrokesKey /></div>
      </Sheet>
      <NextPage to="/ledger" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'Lahore’s long record', ur: 'لاہور کا طویل ریکارڈ' }} />
      </Later>
    </>
  )
}
