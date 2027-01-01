import { useMemo } from 'react'
import { DISTRICTS } from '../data/punjab'
import { useLang } from '../i18n'
import { Seen } from '../motion'
import { openCount } from './Hero'
import { SourceChip } from './Bits'
import { Sun } from './Logo'

export function SkyLeague({ onSel }: { onSel: (i: number) => void }) {
  const { l } = useLang()
  const rows = useMemo(() => DISTRICTS.map((d, i) => ({ d, i, ...openCount(i, 2026) })).sort((a, b) => b.n - a.n), [])
  const some = rows.filter((r) => r.n), none = rows.filter((r) => !r.n)
  return (
    <Seen className="panel p-5 sm:p-8">
      <ul className="league">
        {some.map((r, k) => (
          <li key={r.d.id}><button onClick={() => onSel(r.i)}>
            <span className="league-n">{l(r.d)}</span>
            <span className="league-t" aria-hidden="true">{Array.from({ length: r.n }, (_, j) => <i key={j} className="up" style={{ ['--d' as string]: `${k * 30 + j * 20}ms`, ['--n' as string]: j }}><Sun size={19} /></i>)}</span>
            <span className="num" dir="ltr">{r.n}</span>
          </button></li>
        ))}
      </ul>
      <p className="display mt-7 text-[clamp(1.4rem,3.6vw,2.1rem)]">{l({ en: `${none.length} districts had none at all.`, ur: `${none.length} اضلاع میں ایک بھی نہیں آیا۔` })}</p>
      <div className="mt-4 flex flex-wrap gap-2">{none.map((r) => <button key={r.d.id} className="pick" onClick={() => onSel(r.i)}>{l(r.d)}</button>)}</div>
      <p className="mt-5 max-w-[70ch] text-[0.92rem]">{l({ en: 'Districts with few monitors lean on estimates, and those seldom drop this low. So a zero there means none on record, not proof that no clean day happened. Lahore was measured nearly every day.', ur: 'جن اضلاع میں مانیٹر کم ہیں وہاں زیادہ تر تخمینے ہیں، اور وہ اتنا نیچے کم ہی جاتے ہیں۔ اس لیے وہاں صفر کا مطلب ہے کہ ریکارڈ پر کوئی نہیں، یہ ثبوت نہیں کہ کوئی صاف دن آیا ہی نہیں۔ لاہور تقریباً ہر دن ناپا گیا۔' })} <SourceChip id="paqi-data" /></p>
    </Seen>
  )
}
