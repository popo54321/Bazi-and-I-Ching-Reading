import { purposeById, type Purpose } from '../../calendar/purposes.ts'
import { activityWord } from '../../core/almanac/almanac.ts'
import type { Lang } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'

/** What the chosen purpose is judged by: the almanac's own words for it, and the broader purpose other arts fall back on. */
export default function PurposeNote({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const base = purpose.base ? purposeById(purpose.base) : undefined
  if (!purpose.terms.length && !base && !purpose.note) return null
  if (lang === 'th')
    return (
      <p className="small muted">
        {purpose.note && <>{purpose.note.th} </>}
        {purpose.terms.length > 0 && (
          <>
            ปฏิทินจีนดูว่าวันนั้นขึ้นว่าเหมาะกับ{thaiList(purpose.terms.map((t) => activityWord(t, lang)))}หรือไม่ <span className="gd-term-inline">{purpose.terms.join(' ')}</span>{' '}
          </>
        )}
        {base && <>ศาสตร์ที่ไม่มีหลักของตัวเองสำหรับเรื่องนี้ จะใช้หลักของเรื่อง “{base.th}”</>}
      </p>
    )
  return (
    <p className="small muted">
      {purpose.note && <>{purpose.note.en} </>}
      {purpose.terms.length > 0 && (
        <>
          The Chinese almanac looks for days it marks good for {purpose.terms.map((t) => activityWord(t).toLowerCase()).join(', ')}.{' '}
          <span className="gd-term-inline">{purpose.terms.join(' ')}</span>{' '}
        </>
      )}
      {base && <>Arts with no rule of their own for it use their rules for {base.en.toLowerCase()}.</>}
    </p>
  )
}
