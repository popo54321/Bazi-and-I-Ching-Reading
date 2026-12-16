import type { GdPerson } from '../../calendar/gooddays/person'
import type { YMD } from '../../core/time'
import { tr, type Tr } from '../../i18n/lang'
import { dayLuck } from '../../lucky/forPerson'
import { LuckList } from '../../lucky/LuckView'

/** Lucky colours and numbers for the day, for the person or in general. */
export default function DayLuck({ pick, person, whoName, date, weekday }: { pick: (today: Tr, other: Tr) => string; person: GdPerson | null; whoName: string | undefined; date: YMD; weekday: number }) {
  return (
    <details className="today-luck" open>
      <summary>
        <h3>{pick({ en: 'Lucky colours and numbers today', th: 'สีมงคลและเลขมงคลวันนี้' }, { en: 'Lucky colours and numbers for the day', th: 'สีมงคลและเลขมงคลของวันนั้น' })}</h3>
      </summary>
      <p className="small">
        {person
          ? pick(
              { en: `Worked out for ${whoName ?? 'you'}: each art weighs today against this person’s own chart.`, th: `คำนวณสำหรับ ${whoName ?? 'คุณ'} โดยเฉพาะ ทุกศาสตร์เทียบวันนี้กับดวงของคนนี้` },
              { en: `Worked out for ${whoName ?? 'you'}: each art weighs the day against this person’s own chart.`, th: `คำนวณสำหรับ ${whoName ?? 'คุณ'} โดยเฉพาะ ทุกศาสตร์เทียบวันนั้นกับดวงของคนนี้` },
            )
          : pick(
              { en: 'No one is chosen, so these are the general colours of the day. Add birth details to make them yours.', th: 'ยังไม่ได้เลือกใคร จึงเป็นสีทั่วไปของวันนี้ ใส่ข้อมูลวันเกิดเพื่อให้เป็นของคุณเอง' },
              { en: 'No one is chosen, so these are the general colours of the day. Add birth details to make them yours.', th: 'ยังไม่ได้เลือกใคร จึงเป็นสีทั่วไปของวันนั้น ใส่ข้อมูลวันเกิดเพื่อให้เป็นของคุณเอง' },
            )}
      </p>
      <LuckList list={dayLuck(date, weekday, person)} />
      <p className="small muted">
        {tr({
          en: 'Your lifelong lucky colours, art by art, are in the Readings tab under “Lucky colours and numbers”.',
          th: 'สีมงคลประจำตัวตลอดชีวิตของคุณ แยกตามศาสตร์ อยู่ในแท็บอ่านดวง หัวข้อ “สีมงคลและเลขมงคล”',
        })}
      </p>
    </details>
  )
}
