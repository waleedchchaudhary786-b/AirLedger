import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DAYS } from '../data/aq'
import { BY_ID, PMETA, pIndex } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang } from '../i18n'
import { Seen } from '../motion'
import { Icon, SourceChip } from './Bits'
import { MonthLines, monthsOf } from './DistrictBits'

/** Why the two Lahore records are kept apart: on every shared day the U.S. monitor read higher. */
const L = BY_ID.get('lahore')!
const PAIR = DAYS.filter(([d, v]) => v != null && d >= PMETA.start).map(([d, v]) => ({ d, us: v as number, pq: L.v[pIndex(d)] }))
const mean = (k: 'us' | 'pq') => Math.round(PAIR.reduce((s, p) => s + p[k], 0) / PAIR.length)
const US = mean('us'), PQ = mean('pq'), HIGHER = PAIR.filter((p) => p.us > p.pq).length

export function TwoRecords() {
  const { l, lang } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(340)
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width)))); ro.observe(ref.current!); return () => ro.disconnect() }, [])
  const H = 230, hi = 400, X = (i: number) => 34 + (i / (PAIR.length - 1)) * (W - 46), Y = (v: number) => 10 + (1 - Math.min(v, hi) / hi) * (H - 36)
  return (
    <div className="grid gap-5">
      <div className="panel p-5 sm:p-8">
        <Seen className="grid gap-6 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <p className="flex items-end gap-9" dir="ltr"><span><span className="num text-[clamp(3.4rem,10vw,5.4rem)]">{US}</span><span className="mono block !normal-case">● U.S.</span></span><span><span className="num text-[clamp(3.4rem,10vw,5.4rem)]">{PQ}</span><span className="mono block !normal-case">○ PAQI</span></span></p>
            <p className="mt-4 text-[1.05rem]">{l({ en: `For ${PAIR.length} complete days in January and February 2025 both were running. The U.S. monitor read higher on ${HIGHER} of them, about ${(US / PQ).toFixed(1)} times as high on average.`, ur: `جنوری اور فروری 2025 کے ${PAIR.length} مکمل دنوں میں دونوں چل رہے تھے۔ ان میں سے ${HIGHER} دن امریکی مانیٹر نے زیادہ بتایا، اوسطاً تقریباً ${(US / PQ).toFixed(1)} گنا۔` })}</p>
            <p className="mt-3 text-[1.05rem]">{l({ en: 'One is a single monitor at one address. The other averages many across the city. If we joined them, Lahore would seem to get much cleaner overnight. It did not, so we keep two records.', ur: 'ایک ہی پتے پر لگا ایک مانیٹر ہے۔ دوسرا شہر بھر کے کئی مانیٹروں کا اوسط ہے۔ اگر ہم انہیں جوڑ دیتے تو لگتا لاہور راتوں رات بہت صاف ہو گیا۔ ایسا نہیں ہوا، اس لیے ہم دو ریکارڈ رکھتے ہیں۔' })}</p>
          </div>
          <div ref={ref} dir="ltr">
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={l({ en: `Daily PM2.5 from both sources, ${PAIR[0].d} to ${PAIR[PAIR.length - 1].d}`, ur: 'دونوں ماخذ سے روزانہ PM2.5' })} style={{ display: 'block' }}>
              {[0, 200, 400].map((v) => <g key={v}><line x1={34} x2={W - 8} y1={Y(v)} y2={Y(v)} stroke="#17352f" strokeOpacity={v ? 0.16 : 0.8} /><text x={28} y={Y(v) + 4} textAnchor="end" fontSize="10.5" fontFamily="var(--font-mono)">{v}</text></g>)}
              {PAIR.map((p, i) => <g key={p.d} className="show" style={{ ['--d' as string]: `${i * 18}ms` }}><title>{`${fmtDate(p.d, lang)} · ${Math.round(p.us)} / ${p.pq}`}</title><line x1={X(i)} x2={X(i)} y1={Y(p.us)} y2={Y(p.pq)} stroke="#c2462f" strokeWidth="2.4" /><circle cx={X(i)} cy={Y(p.us)} r={W < 420 ? 2.6 : 3.8} fill="#17352f" /><circle cx={X(i)} cy={Y(p.pq)} r={W < 420 ? 2.4 : 3.4} fill="#fffaf0" stroke="#17352f" strokeWidth="1.5" /></g>)}
              <text x={34} y={H - 5} fontSize="10.5" fontFamily="var(--font-mono)">{fmtDate(PAIR[0].d, 'en')}</text><text x={W - 8} y={H - 5} textAnchor="end" fontSize="10.5" fontFamily="var(--font-mono)">{fmtDate(PAIR[PAIR.length - 1].d, 'en')}</text>
            </svg>
          </div>
        </Seen>
        <div className="mt-5 flex flex-wrap gap-2"><SourceChip id="airnow-lahore" /><SourceChip id="paqi-data" /></div>
      </div>
      <div className="panel p-5 sm:p-8">
        <p className="display text-[clamp(1.4rem,3.4vw,2rem)]">{l({ en: 'Lahore since the U.S. monitor went quiet', ur: 'امریکی مانیٹر خاموش ہونے کے بعد کا لاہور' })}</p>
        <div className="mt-4"><MonthLines label={l({ en: 'Monthly PM2.5 in Lahore, PAQI network, 2025 and 2026', ur: 'لاہور میں ماہانہ PM2.5، PAQI نیٹ ورک، 2025 اور 2026' })} series={[{ name: '2026', v: monthsOf(L, 2026) }, { name: '2025', v: monthsOf(L, 2025), dash: '2 6', w: 2.2 }]} /></div>
        <Link to="/punjab" className="btn btn-ghost mt-5"><Icon name="map" size={18} /><span>{l({ en: 'See it next to 35 other districts', ur: 'باقی 35 اضلاع کے ساتھ دیکھیں' })}</span></Link>
      </div>
    </div>
  )
}
