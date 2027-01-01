import { useEffect, useMemo, useRef, useState } from 'react'
import { BRAND } from '../brand'
import { BANDS, Glyph, bandOf, bandRange } from '../bands'
import { SAY } from '../data/advice'
import { MONTHS_FULL, MONTHS_LABEL } from '../data/months'
import { DISTRICTS, PN, pIndex, pIso, savedDistrict } from '../data/punjab'
import { fmtDate } from '../data/sources'
import { useLang, type Bi } from '../i18n'
import { giveFile } from '../paintData'
import { Icon, SourceChip, type IconName } from './Bits'
import { DistrictSelect } from './DistrictBits'
import { pkNow } from './Desk'

/* ------------------------------ plan ahead ------------------------------ */
/** Pick a month and see every real day of it in the last two years. Days, not a forecast. */
export function PlanMonth() {
  const { l, t, lang } = useLang()
  const [sel, setSel] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict())), [m, setM] = useState(() => (+pkNow().day.slice(5, 7)) % 12), [hot, setHot] = useState<number | null>(null)
  const D = DISTRICTS[sel]
  const years = useMemo(() => [2025, 2026].map((y) => {
    const a = pIndex(`${y}-${String(m + 1).padStart(2, '0')}-01`), len = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), days = Array.from({ length: len }, (_, k) => (a + k < PN ? a + k : -1)).filter((i) => i >= 0)
    return { y, len, lead: new Date(Date.UTC(y, m, 1)).getUTCDay(), days, ok: days.filter((i) => D.v[i] <= 35.4).length }
  }), [D, m])
  const month = lang === 'ur' ? MONTHS_LABEL.ur[m] : MONTHS_FULL[m], full = years.filter((y) => y.days.length === y.len), n = full.reduce((s, y) => s + y.days.length, 0), ok = full.reduce((s, y) => s + y.ok, 0)
  return (
    <div className="plan">
      <div className="plan-ask">
        <div className="max-w-xs"><DistrictSelect id="plan-d" sel={sel} onSel={setSel} label={{ en: 'District', ur: 'ضلع' }} /></div>
        <div className="plan-m" role="group" aria-label={l({ en: 'Month', ur: 'مہینہ' })}>{MONTHS_LABEL[lang].map((q, i) => <button key={i} aria-pressed={i === m} onClick={() => { setM(i); setHot(null) }}>{q}</button>)}</div>
        <p className="display dial-big" aria-live="polite">{l({ en: `In ${month}, ${ok} of ${n} days were fine for most people.`, ur: `${month} میں ${n} میں سے ${ok} دن زیادہ تر لوگوں کے لیے ٹھیک تھے۔` })}</p>
        <p className="mt-3 max-w-[48ch]">{l({ en: 'That counts days up to 35.4 µg/m³, the first two bands. It is what happened, not a promise about next time. If a wedding, a match or an outdoor exam can move, move it to a kinder month.', ur: 'یہ 35.4 مائیکروگرام تک کے دن ہیں، یعنی پہلے دو درجے۔ یہ وہ ہے جو ہو چکا، آئندہ کا وعدہ نہیں۔ اگر شادی، میچ یا کھلے میدان کا امتحان آگے پیچھے ہو سکتا ہے تو بہتر مہینے میں رکھیں۔' })}</p>
        <div className="mt-4"><SourceChip id="paqi-data" /></div>
      </div>
      <div className="plan-years">
        {years.map((Y) => (
          <div key={Y.y} className="cal" dir="ltr">
            <p className="cal-y"><b className="num">{Y.y}</b>{Y.days.length > 0 && Y.days.length < Y.len && <span>{l({ en: `only ${Y.days.length} days on record`, ur: `ریکارڈ میں صرف ${Y.days.length} دن` })}</span>}</p>
            <div className="cal-g" key={`${sel}${m}`}>
              {Array.from({ length: Y.lead }, (_, i) => <i key={`x${i}`} />)}
              {Y.days.map((i, k) => { const b = bandOf(D.v[i]), say = `${fmtDate(pIso(i), lang)}: ${D.basis[i] === 'm' ? '' : '≈'}${D.v[i]} µg/m³, ${t(b.nameKey)}`; return <button key={i} style={{ ['--b' as string]: b.color, ['--i' as string]: k }} data-hot={hot === i} data-dark={b.i !== 1 && b.i !== 2} aria-label={say} title={say} onClick={() => setHot(hot === i ? null : i)}><span>{k + 1}</span><Glyph i={b.i} size={18} /></button> })}
            </div>
            <p className="cal-say" dir={lang === 'ur' ? 'rtl' : 'ltr'}>{hot != null && Y.days.includes(hot) ? `${fmtDate(pIso(hot), lang)}: ${D.basis[hot] === 'm' ? '' : '≈'}${D.v[hot]} µg/m³, ${t(bandOf(D.v[hot]).nameKey)}` : Y.days.length ? l({ en: 'Tap a day to read it.', ur: 'دن پر ٹیپ کریں۔' }) : l({ en: 'No days on record yet.', ur: 'ابھی کوئی دن ریکارڈ پر نہیں۔' })}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------ purifier ------------------------------ */
/** Smoke CADR from the room's floor area: two thirds of it, or all of it in heavy smoke (wa-cleaner). */
export function Purifier() {
  const { l } = useLang()
  const [w, setW] = useState(12), [d, setD] = useState(14), [heavy, setHeavy] = useState(true)
  const area = w * d, cfm = Math.ceil(area * (heavy ? 1 : 2 / 3)), m3 = Math.round(cfm * 1.699)
  const W = 120 + w * 8.4, H = 56 + d * 4.2, X = 200 - W / 2, Y = 176 - H / 2 // a little paper room, drawn to scale
  const slide = (id: string, k: Bi, v: number, set: (n: number) => void) => <label className="slide" htmlFor={id}><span>{l(k)} <b dir="ltr">{v} ft</b></span><input id={id} type="range" min={8} max={24} value={v} onChange={(e) => set(+e.target.value)} /></label>
  return (
    <div className="pur">
      <div className="pur-room" aria-hidden="true" dir="ltr">
        <svg viewBox="20 8 360 262">
          <path d={`M${X + 6} ${Y - 92}h${W}v${H + 100}h${-W}Z`} fill="#120906" opacity=".18" />
          <path d={`M${X} ${Y - 100}h${W}v100h${-W}Z`} fill="var(--t4)" /><path d={`M${X} ${Y}h${W}l26 ${H}h${-W - 52}Z`} fill="var(--t6)" />
          <path d={`M${X + W * 0.6} ${Y - 78}h${Math.min(64, W * 0.3)}v46h${-Math.min(64, W * 0.3)}Z`} fill="var(--t1)" stroke="#fffaf0" strokeWidth="5" />
          <path d={`M${X + 14} ${Y - 26}h${W * 0.42}v30h${-W * 0.42}Z`} fill="var(--t2)" /><path d={`M${X + 8} ${Y - 6}h${W * 0.42 + 12}v16h${-W * 0.42 - 12}Z`} fill="var(--t3)" />
          {[0, 1, 2].map((i) => <ellipse key={i} className="pur-air" style={{ ['--i' as string]: i }} cx={X + W * 0.62} cy={Y + H * 0.42} rx={W * 0.3} ry={H * 0.34} fill="none" stroke="#2f8f83" strokeWidth="4" strokeLinecap="round" strokeDasharray="26 18" />)}
          <g transform={`translate(${X + W * 0.62} ${Y + H * 0.42})`}><path d="M-17 14V-34C-17 -42 17 -42 17 -34V14Z" fill="#120906" opacity=".2" transform="translate(4 4)" /><path d="M-17 14V-34C-17 -42 17 -42 17 -34V14Z" fill="#fffaf0" /><path d="M-10 -26H10M-10 -18H10M-10 -10H10M-10 -2H10" stroke="#17352f" strokeWidth="3" strokeLinecap="round" /></g>
        </svg>
        <p dir="ltr">{area} ft²</p>
      </div>
      <div className="pur-say">
        {slide('pur-w', { en: 'Room width', ur: 'کمرے کی چوڑائی' }, w, setW)}{slide('pur-d', { en: 'Room length', ur: 'کمرے کی لمبائی' }, d, setD)}
        <div className="seg2 mt-4" role="group">{[true, false].map((q) => <button key={String(q)} aria-pressed={heavy === q} onClick={() => setHeavy(q)}>{q ? l({ en: 'Smog season', ur: 'سموگ کا موسم' }) : l({ en: 'Rest of the year', ur: 'باقی سال' })}</button>)}</div>
        <p className="mt-6">{l({ en: 'Look for a smoke CADR of at least', ur: 'سموک CADR کم از کم اتنا ہو' })}</p>
        <p className="pur-n" aria-live="polite"><bdi dir="ltr"><b className="num">{cfm}</b> CFM</bdi><span><bdi dir="ltr">{m3} m³/h</bdi></span></p>
        <ul className="ticks">
          <li><Icon name="check" size={18} /><span>{l({ en: 'CADR is how much clean air the machine really gives. If a box only shows “coverage”, look for another one.', ur: 'CADR بتاتا ہے کہ مشین واقعی کتنی صاف ہوا دیتی ہے۔ ڈبے پر صرف "کوریج" لکھی ہو تو دوسری دیکھیں۔' })}</span></li>
          <li><Icon name="cross" size={18} /><span>{l({ en: 'Avoid ionizer, ozone and UV types. Buy a filter machine.', ur: 'آئیونائزر، اوزون اور UV والی مشینیں نہ لیں۔ فلٹر والی لیں۔' })}</span></li>
          <li><Icon name="check" size={18} /><span>{l({ en: 'Cheaper: a MERV 13 filter fixed to the back of a certified box fan from 2012 or later. Change it when it looks dirty.', ur: 'سستا طریقہ: 2012 یا بعد کے تصدیق شدہ باکس فین کے پیچھے MERV 13 فلٹر۔ گندا نظر آئے تو بدل دیں۔' })}</span></li>
        </ul>
        <p className="desk-note mt-4">{l({ en: 'For ceilings about 8 feet high. A higher ceiling or an open door needs a bigger number.', ur: 'تقریباً 8 فٹ اونچی چھت کے لیے۔ اونچی چھت یا کھلے دروازے کے لیے بڑا عدد چاہیے۔' })}</p>
        <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="wa-cleaner" /><SourceChip id="epa-diy" /></div>
      </div>
    </div>
  )
}

/* ------------------------------ report smoke ------------------------------ */
const KINDS: { icon: IconName; t: Bi; say: Bi }[] = [
  { icon: 'fire', t: { en: 'Burning waste', ur: 'جلتا کچرا' }, say: { en: 'Garbage or leaves are being burned in the open.', ur: 'کھلے میں کچرا یا پتے جلائے جا رہے ہیں۔' } },
  { icon: 'kiln', t: { en: 'Smoky kiln', ur: 'دھواں دیتا بھٹہ' }, say: { en: 'A brick kiln is giving off thick smoke.', ur: 'اینٹوں کا بھٹہ گاڑھا دھواں چھوڑ رہا ہے۔' } },
  { icon: 'factory', t: { en: 'Factory', ur: 'فیکٹری' }, say: { en: 'A factory is giving off thick smoke.', ur: 'ایک فیکٹری گاڑھا دھواں چھوڑ رہی ہے۔' } },
  { icon: 'truck', t: { en: 'Smoky vehicle', ur: 'دھواں دیتی گاڑی' }, say: { en: 'A vehicle is giving off thick smoke.', ur: 'ایک گاڑی گاڑھا دھواں چھوڑ رہی ہے۔' } },
]
/** Writes the complaint for you. Nothing leaves the page unless you send it yourself. */
export function Report() {
  const { l, lang } = useLang()
  const [k, setK] = useState(0), [place, setPlace] = useState(''), [more, setMore] = useState(''), [sel, setSel] = useState(() => DISTRICTS.findIndex((d) => d.id === savedDistrict())), [done, setDone] = useState(false)
  const now = pkNow(), hh = `${String(now.h).padStart(2, '0')}:${String(now.m).padStart(2, '0')}`, D = DISTRICTS[sel]
  const text = l({
    en: `Smoke complaint, ${D.en}\n${KINDS[k].say.en}\nPlace: ${place || '________'}\nSeen: ${fmtDate(now.day, 'en')}, ${hh}${more ? `\nDetails: ${more}` : ''}\nPlease send a team to check and stop it. I can share photos.`,
    ur: `دھوئیں کی شکایت، ${D.ur}\n${KINDS[k].say.ur}\nجگہ: ${place || '________'}\nوقت: ${fmtDate(now.day, 'ur')}، ${hh}${more ? `\nتفصیل: ${more}` : ''}\nبراہ کرم ٹیم بھیج کر اسے رکوائیں۔ میں تصویریں دے سکتا/سکتی ہوں۔`,
  })
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2200) } catch { /* the text can still be selected by hand */ } }
  return (
    <div className="rep">
      <div className="rep-ask">
        <div className="rep-k" role="group" aria-label={l({ en: 'What do you see?', ur: 'آپ کیا دیکھ رہے ہیں؟' })}>{KINDS.map((x, i) => <button key={i} className="who" aria-pressed={i === k} onClick={() => setK(i)}><Icon name={x.icon} size={24} /><span>{l(x.t)}</span></button>)}</div>
        <div className="mt-4"><DistrictSelect id="rep-d" sel={sel} onSel={setSel} label={{ en: 'District', ur: 'ضلع' }} /></div>
        <label className="mt-4 block" htmlFor="rep-p"><span className="mono mb-1 block">{l({ en: 'Where exactly? A road, a landmark or a map pin', ur: 'بالکل کہاں؟ سڑک، نشانی یا نقشے کا پن' })}</span><input id="rep-p" className="field !bg-none w-full" value={place} maxLength={160} onChange={(e) => setPlace(e.target.value)} /></label>
        <label className="mt-4 block" htmlFor="rep-m"><span className="mono mb-1 block">{l({ en: 'Anything else, like a number plate', ur: 'اور کچھ، جیسے گاڑی کا نمبر' })}</span><input id="rep-m" className="field !bg-none w-full" value={more} maxLength={240} onChange={(e) => setMore(e.target.value)} /></label>
      </div>
      <div className="rep-letter">
        <p className="rep-text" dir={lang === 'ur' ? 'rtl' : 'ltr'}>{text}</p>
        <div className="rep-do">
          <a className="btn" href="tel:1373"><Icon name="phone" size={18} /><span>{l({ en: 'Call 1373', ur: '1373 پر کال کریں' })}</span></a>
          <button className="btn btn-ghost" onClick={copy}><Icon name={done ? 'check' : 'copy'} size={18} /><span>{done ? l({ en: 'Copied', ur: 'کاپی ہو گیا' }) : l({ en: 'Copy the words', ur: 'متن کاپی کریں' })}</span></button>
          <a className="btn btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><Icon name="phone" size={18} /><span>{l({ en: 'Share on WhatsApp', ur: 'واٹس ایپ پر بھیجیں' })}</span></a>
        </div>
      </div>
      <div className="rep-note">
        <p>{l({ en: '1373 is Punjab’s smog helpline. The Green Punjab app takes the same complaints. Read the words out on the call, or paste them in the app with your photos. Take photos from a safe distance and do not argue with anyone. For a fire that threatens people, call 1122.', ur: '1373 پنجاب کی سموگ ہیلپ لائن ہے۔ گرین پنجاب ایپ بھی یہی شکایات لیتی ہے۔ کال پر یہ متن پڑھ دیں، یا تصویروں کے ساتھ ایپ میں ڈالیں۔ تصویر محفوظ فاصلے سے لیں اور کسی سے بحث نہ کریں۔ آگ سے لوگوں کو خطرہ ہو تو 1122 پر کال کریں۔' })}</p>
        <p className="mt-2">{l({ en: 'Burning solid waste in the open is banned under Punjab’s 2023 smog rules, the province’s environment agency says.', ur: 'صوبائی ماحولیاتی ادارے کے مطابق پنجاب کے 2023 کے سموگ قواعد کے تحت کھلے میں کچرا جلانا منع ہے۔' })}</p>
        <div className="mt-3 flex flex-wrap gap-2"><SourceChip id="green-punjab" /><SourceChip id="dawn-burning-ban" /></div>
      </div>
    </div>
  )
}

/* ------------------------------ the fridge card ------------------------------ */
const MARK = ['M12 4A8 8 0 1 1 11.99 4Z', 'M12 3 21 12 12 21 3 12Z', 'M12 3.5 21 20H3Z', 'M4 4H20V20H4Z', 'M12 2.8 20.6 8.6 17.4 19.2H6.6L3.4 8.6Z', 'M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2Z']
/** One picture with the whole plan on it, to save, send or print and stick on the fridge. */
export function FridgeCard() {
  const { l, t, lang } = useLang()
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let off = false
    const ur = lang === 'ur', disp = ur ? "'Gulzar'" : "'Young Serif'", body = ur ? "'Noto Nastaliq Urdu'" : "'Hanken Grotesk Variable'"
    const draw = async () => {
      await Promise.all([document.fonts.load(`40px ${disp}`, 'aکھ'), document.fonts.load(`600 20px ${body}`, 'aکھ'), document.fonts.load(`400 20px ${body}`, 'aکھ')]).catch(() => {})
      const c = cv.current; if (off || !c) return
      const x = c.getContext('2d')!, W = 1080, H = 1500, L = 64, X = ur ? W - L : L
      x.fillStyle = '#1f3f52'; x.fillRect(0, 0, W, H)
      const wave = (y: number, fill: string, s: number) => { x.fillStyle = '#12090640'; for (const o of [-9, 0]) { if (!o) x.fillStyle = fill; x.beginPath(); x.moveTo(0, y + o); for (let i = 0; i <= W; i += 12) x.lineTo(i, y + o + 13 * Math.sin(i / 90 + s) + 6 * Math.sin(i / 37 + s * 2)); x.lineTo(W, H); x.lineTo(0, H); x.fill() } }
      const put = (q: string, px: number, py: number, size: number, col: string, f = body, w = 400, al: CanvasTextAlign = ur ? 'right' : 'left') => { x.font = `${w} ${size}px ${f}`; x.fillStyle = col; x.textAlign = al; x.direction = ur ? 'rtl' : 'ltr'; x.fillText(q, px, py) }
      const wrap = (q: string, px: number, py: number, size: number, col: string, max: number, lh: number, w = 400) => { x.font = `${w} ${size}px ${body}`; let line = '', y = py; q.split(' ').forEach((p) => { if (line && x.measureText(line + ' ' + p).width > max) { put(line, px, y, size, col, body, w); y += lh; line = p } else line = line ? line + ' ' + p : p }); put(line, px, y, size, col, body, w); return y }
      put(ur ? 'آج ہوا کیسی ہے؟' : 'How is the air today?', X, ur ? 130 : 124, ur ? 78 : 82, '#fff6e4', disp)
      put(ur ? 'PM2.5 دیکھیں، پھر اپنی قطار پڑھیں۔' : 'Check PM2.5, then read your row.', X, ur ? 196 : 178, ur ? 26 : 30, '#fad491', body, 600)
      wave(234, '#fdf1d6', 1)
      BANDS.forEach((b, i) => {
        const y = 278 + i * 158
        x.fillStyle = '#12090624'; x.beginPath(); x.roundRect(L - 20 + 5, y + 7, W - 2 * L + 40, 142, 30); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.roundRect(L - 20, y, W - 2 * L + 40, 142, 30); x.fill()
        x.save(); x.beginPath(); x.roundRect(L - 20, y, W - 2 * L + 40, 142, 30); x.clip(); x.fillStyle = b.color; x.fillRect(ur ? W - L - 90 : L - 20, y, 110, 142); x.restore()
        x.save(); x.translate((ur ? W - L - 90 : L - 20) + 55 - 36, y + 71 - 36); x.scale(3, 3); x.fillStyle = '#fffaf0'; x.fill(new Path2D(MARK[i])); x.restore()
        const tx = ur ? W - L - 118 : L + 118
        put(t(b.nameKey), tx, y + (ur ? 46 : 40), ur ? 24 : 28, '#17352f', body, 700)
        x.font = "700 26px 'Hanken Grotesk Variable'"; x.fillStyle = '#17352f'; x.direction = 'ltr'; x.textAlign = ur ? 'left' : 'right'; x.fillText(bandRange(i), ur ? L + 10 : W - L - 10, y + 40)
        put(`${ur ? 'بچے، بزرگ، مریض: ' : 'Children, older people, patients: '}${l(SAY[i].s[0])}`, tx, y + (ur ? 88 : 80), ur ? 20 : 24, '#17352f')
        put(`${ur ? 'باقی سب: ' : 'Everyone else: '}${l(SAY[i].e[0])}`, tx, y + (ur ? 124 : 115), ur ? 20 : 24, '#34524a')
      })
      wave(1252, '#1f3f52', 3)
      const tel: [string, string][] = ur ? [['1122', 'سانس میں دشواری، سینے میں درد یا نیلے ہونٹ: فوراً کال کریں'], ['1373', 'جلتا کچرا یا دھواں دیکھیں تو شکایت کریں']] : [['1122', 'Trouble breathing, chest pain or blue lips. Call now.'], ['1373', 'Report burning waste or thick smoke.']]
      tel.forEach(([n, q], i) => { const y = 1330 + i * 58; x.font = "54px 'Young Serif'"; x.fillStyle = '#f0ad68'; x.direction = 'ltr'; x.textAlign = ur ? 'right' : 'left'; x.fillText(n, X, y); put(q, ur ? X - 150 : X + 150, y - 8, ur ? 22 : 27, '#fff6e4', body, 600) })
      wrap(ur ? 'درجے: EPA کے PM2.5 حدود، 24 گھنٹے، µg/m³۔ مشورہ: NOAA اور EPA۔ طبی مشورہ نہیں۔' : 'Bands: U.S. EPA limits for 24-hour PM2.5, µg/m³. Advice: NOAA and EPA. Not medical advice.', X, 1446, ur ? 17 : 20, '#cfe0dc', 660, 27)
      put(BRAND.name[lang], ur ? L : W - L, 1454, 32, '#fff6e4', disp, 400, ur ? 'left' : 'right')
    }
    draw()
    return () => { off = true }
  }, [lang, l, t])
  const save = () => cv.current?.toBlob((b) => giveFile(b, `khula-aasman-card-${lang}.png`), 'image/png')
  const print = () => { document.documentElement.dataset.print = 'card'; const done = () => { delete document.documentElement.dataset.print; removeEventListener('afterprint', done) }; addEventListener('afterprint', done); try { window.print() } catch { done() } }
  return (
    <div className="fridge">
      <div className="fridge-c"><canvas ref={cv} width={1080} height={1500} role="img" aria-label={l({ en: 'A card with the six air levels, what to do at each, and the numbers 1122 and 1373. The same advice is at the top of this page as text.', ur: 'ایک کارڈ جس پر ہوا کے چھ درجے، ہر درجے پر کیا کرنا ہے، اور 1122 اور 1373 کے نمبر ہیں۔ یہی مشورہ اس صفحے کے شروع میں متن میں ہے۔' })} /></div>
      <div>
        <p className="max-w-[40ch] text-[1.1rem]">{l({ en: 'Send it to the family group, or print it for a kitchen, a classroom or a shop. It works with no internet and no phone.', ur: 'اسے خاندان کے گروپ میں بھیجیں، یا باورچی خانے، کلاس یا دکان کے لیے پرنٹ کریں۔ یہ انٹرنیٹ اور فون کے بغیر بھی کام آتا ہے۔' })}</p>
        <div className="mt-5 flex flex-wrap gap-2"><button className="btn" onClick={save}><Icon name="down" size={18} /><span>{l({ en: 'Save the card', ur: 'کارڈ محفوظ کریں' })}</span></button><button className="btn btn-ghost" onClick={print}><Icon name="print" size={18} /><span>{l({ en: 'Print it', ur: 'پرنٹ کریں' })}</span></button></div>
        <div className="mt-5 flex flex-wrap gap-2"><SourceChip id="epa-aqi-2024" /><SourceChip id="noaa-aqi-msgs" /><SourceChip id="rescue-1122" /><SourceChip id="green-punjab" /></div>
      </div>
    </div>
  )
}
