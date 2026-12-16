import type { ArtId } from '../../arts/types'
import type { GdPerson } from '../../calendar/gooddays/person'
import { tFor } from '../../core/text'
import type { Lang } from '../../i18n/lang'
import type { PersonView } from '../../people/usePerson'
import { MAX_ALL, MAX_ONE } from './choices'

/** Notes on the search: the longest range, and what is left out without a chart or a birth time. */
export default function SearchNotes({ days, max, all, who, useChart, person, noZiwei, arts, lang }: { days: number; max: number; all: boolean; who: PersonView | null; useChart: boolean; person: GdPerson | null; noZiwei: boolean; arts: ArtId[]; lang: Lang }) {
  const T = tFor(lang)
  return (
    <>
      {days > max && (
        <p className="small">
          {all
            ? T(`All arts together searches up to ${MAX_ALL} days at a time.`, `ดูทุกศาสตร์รวมกันได้ครั้งละไม่เกิน ${MAX_ALL} วัน`)
            : T(`Searches up to ${MAX_ONE} days at a time.`, `ค้นได้ครั้งละไม่เกิน ${MAX_ONE} วัน`)}
        </p>
      )}
      {!who && (
        <p className="small">
          {T(
            'Enter birth details on the Birth details tab, and press "This person is me", to make the picks personal.',
            'กรอกข้อมูลเกิดในแท็บข้อมูลเกิด แล้วเลือกคนนั้นที่ช่อง “ดูดวงของ” ด้านบน ฤกษ์ที่ได้จะเป็นของคนนั้นโดยเฉพาะ',
          )}
        </p>
      )}
      {who && useChart && !who.isMe && (
        <p className="small muted">{T('No one is marked as "me", so this reads for the person on the reading page.', 'ยังไม่ได้ตั้งใครเป็น “ฉัน” จึงอ่านให้คนที่อยู่ในหน้าคำทำนาย')}</p>
      )}
      {!person && (
        <p className="small muted">
          {T(
            'Without a chart, the personal rules (your clashes, your weekday, your numbers, your birth Moon) are left out.',
            'ถ้าไม่ใช้ดวง จะข้ามหลักที่ดูเฉพาะตัวไป (การชงกับดวงของคุณ วันเกิดในสัปดาห์ ตัวเลขของคุณ และดวงจันทร์ตอนเกิด)',
          )}
        </p>
      )}
      {noZiwei && arts.includes('ziwei') && (
        <p className="small muted">{T('Zi Wei needs a birth time, so it is left out for this person.', 'จื่อเวยต้องใช้เวลาเกิด คนนี้ไม่มีเวลาเกิด จึงไม่ได้ดูจื่อเวยให้')}</p>
      )}
    </>
  )
}
