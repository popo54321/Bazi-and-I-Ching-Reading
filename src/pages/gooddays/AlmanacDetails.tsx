import { Solar } from 'lunar-typescript'
import { activityWord, directionWord, OFFICER_TH } from '../../core/almanac/almanac.ts'
import type { ArtDay } from '../../calendar/gooddays/types.ts'
import type { Lang } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'

/** The day's pillar (干支) for the almanac details. */
const dayPillar = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Solar.fromYmd(y, m, d).getLunar().getDayInGanZhi()
}

/** The full Chinese almanac for one day, under an art's verdict. */
export default function AlmanacDetails({ al, iso, lang }: { al: NonNullable<ArtDay['almanac']>; iso: string; lang: Lang }) {
  const th = lang === 'th'
  const words = (xs: string[]) => (th ? thaiList(xs.map((y) => `${y} ${activityWord(y, lang)}`)) : xs.map((y) => `${y} ${activityWord(y)}`).join(', '))
  if (th)
    return (
      <div className="small almanac">
        <p>
          <b>ควรทำ 宜:</b> {words(al.yi)}
        </p>
        <p>
          <b>ควรเลี่ยง 忌:</b> {words(al.ji)}
        </p>
        <p>เสาวัน {dayPillar(iso)}</p>
        <p>
          เจ้าวัน {al.officer} {OFFICER_TH[al.officer] ?? ''} · {al.yellowPath ? 'วันทางเหลือง' : 'วันทางดำ'} เทพประจำวัน {al.god} · ดาวฤกษ์ {al.mansion} ({al.mansionLucky ? 'ดี' : 'ไม่ดี'}) · ชง {al.clashDesc} · ทิศอัปมงคล (煞) {al.shaDirection}
        </p>
        <p>
          เทพมงคลอยู่ทิศ{directionWord(al.directions.joy, lang)} · เทพโชคลาภอยู่ทิศ{directionWord(al.directions.wealth, lang)} · ผู้อุปถัมภ์อยู่ทิศ{directionWord(al.directions.nobleman, lang)}
        </p>
        <p>
          ดาวมงคล: {al.goodSpirits.join(' ')} · ดาวร้าย: {al.badSpirits.join(' ')}
        </p>
      </div>
    )
  return (
    <div className="small almanac">
      <p>
        <b>Suitable 宜:</b> {words(al.yi)}
      </p>
      <p>
        <b>Avoid 忌:</b> {words(al.ji)}
      </p>
      <p>Day pillar {dayPillar(iso)}</p>
      <p>
        Officer {al.officer} {al.officerEn} · {al.yellowPath ? 'Yellow' : 'Black'} Path god {al.god} · Mansion {al.mansion} (
        {al.mansionLucky ? 'lucky' : 'unlucky'}) · Clashes {al.clashDesc} · Sha {al.shaDirection}
      </p>
      <p>
        Joy god {al.directions.joy} · Wealth god {al.directions.wealth} · Nobleman {al.directions.nobleman}
      </p>
      <p>
        Good spirits: {al.goodSpirits.join(' ')} · Bad spirits: {al.badSpirits.join(' ')}
      </p>
    </div>
  )
}
