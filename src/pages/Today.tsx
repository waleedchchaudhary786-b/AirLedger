import type { CSSProperties } from 'react'
import { PageHead, SectionHead } from '../components/Bits'
import { DayDial } from '../components/DayDial'
import { FridgeCard, PlanMonth, Purifier, Report } from '../components/DayTools'
import { Desk, pkNow } from '../components/Desk'
import { AqiTurn, Family } from '../components/Family'
import { Contents, NextPage } from '../components/Extras'
import { Sheet } from '../components/Sheet'
import { useClarityRange } from '../clarity'
import { Later, Reveal } from '../motion'

/** YOUR DAY: the one page to open on a smoggy morning. Everything here is a tool. */
export default function Today() {
  useClarityRange(0.25, 0.95)
  const n = pkNow()
  return (
    <div className="contents" style={{ '--hh': `${(n.h % 12) * 30 + n.m / 2}deg`, '--mm': `${n.m * 6}deg` } as CSSProperties}>
      <PageHead kind="today" title={{ en: 'Your day, sorted.', ur: 'آپ کا دن، آسان۔' }} desc={{ en: 'One page for a smoggy morning. What to do, when to go out, what to buy and who to call.', ur: 'سموگ والی صبح کے لیے ایک صفحہ۔ کیا کریں، کب نکلیں، کیا خریدیں اور کسے کال کریں۔' }} tabs={<Contents items={[
        { id: 'desk', t: { en: 'What do I do?', ur: 'کیا کروں؟' } },
        { id: 'family', t: { en: 'My family', ur: 'میرے گھر والے' } },
        { id: 'hours', t: { en: 'Best hours', ur: 'بہتر گھنٹے' } },
        { id: 'plan', t: { en: 'Plan ahead', ur: 'آگے کا سوچیں' } },
        { id: 'purifier', t: { en: 'Purifier size', ur: 'پیوریفائر' } },
        { id: 'report', t: { en: 'Report smoke', ur: 'شکایت کریں' } },
        { id: 'card', t: { en: 'Fridge card', ur: 'فریج کارڈ' } },
      ]} />} />
      <Later>
        <Sheet id="desk"><Reveal><SectionHead title={{ en: 'What do I do today?', ur: 'آج کیا کروں؟' }} /></Reveal><Desk full /></Sheet>
        <Sheet id="family"><Reveal><SectionHead title={{ en: 'Everyone at home, at once.', ur: 'گھر کا ہر فرد، ایک ساتھ۔' }} body={{ en: 'Stand your family up. Each paper person gets their own advice, and goes indoors when they should.', ur: 'اپنے گھر والوں کو کھڑا کریں۔ ہر کاغذی فرد کو اپنا مشورہ ملتا ہے، اور ضرورت ہو تو وہ گھر کے اندر چلا جاتا ہے۔' }} /></Reveal><Family /></Sheet>
        <Sheet id="aqi"><Reveal><SectionHead title={{ en: 'Your app says 180. Of what?', ur: 'ایپ کہتی ہے 180۔ کس چیز کا؟' }} /></Reveal><AqiTurn /></Sheet>
        <Sheet id="hours"><Reveal><SectionHead title={{ en: 'The next 24 hours, as a flower.', ur: 'اگلے 24 گھنٹے، ایک پھول کی طرح۔' }} /></Reveal><DayDial /></Sheet>
        <Sheet id="plan"><Reveal><SectionHead title={{ en: 'Planning something outdoors?', ur: 'باہر کوئی تقریب ہے؟' }} body={{ en: 'Pick the month and see how its days really went, two years in a row.', ur: 'مہینہ چنیں اور دیکھیں کہ پچھلے دو سال اس کے دن کیسے گزرے۔' }} /></Reveal><PlanMonth /></Sheet>
        <Sheet id="purifier"><Reveal><SectionHead title={{ en: 'How big a purifier does the room need?', ur: 'کمرے کے لیے کتنا بڑا پیوریفائر چاہیے؟' }} /></Reveal><Purifier /></Sheet>
        <Sheet id="report"><Reveal><SectionHead title={{ en: 'See smoke? The complaint is written.', ur: 'دھواں دیکھا؟ شکایت لکھی ہوئی ہے۔' }} body={{ en: 'Fill in the place. Nothing is sent from this page, you send it yourself.', ur: 'جگہ لکھیں۔ اس صفحے سے کچھ نہیں بھیجا جاتا، آپ خود بھیجتے ہیں۔' }} /></Reveal><Report /></Sheet>
        <Sheet id="card"><Reveal><SectionHead title={{ en: 'One card for the fridge.', ur: 'فریج کے لیے ایک کارڈ۔' }} /></Reveal><FridgeCard /></Sheet>
        <NextPage to="/punjab" kicker={{ en: 'Next page', ur: 'اگلا صفحہ' }} title={{ en: 'Thirty-six districts, one sky.', ur: 'چھتیس اضلاع، ایک آسمان۔' }} />
      </Later>
    </div>
  )
}
