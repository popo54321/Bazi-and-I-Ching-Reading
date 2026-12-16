import { forPurpose, type Purpose } from '../../calendar/purposes'
import { PURPOSE_PALACE } from '../../arts/ziwei/goodDays'
import { PALACE_PLAIN } from '../../arts/ziwei/goodDaysWords.plain'
import { PALACE_PLAIN_TH } from '../../arts/ziwei/goodDaysWords.plain.th'
import { tFor } from '../../core/text'
import type { Lang } from '../../i18n/lang'
import { thaiList } from '../../i18n/thai'

/** Which part of the Zi Wei chart the purpose is read from. */
export default function ZiweiNote({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const T = tFor(lang)
  return (
    <p className="small muted">
      {(() => {
        const palaces = forPurpose(PURPOSE_PALACE, purpose)
        const names = palaces.map((n) => (n.endsWith('宮') ? n : `${n}宮`))
        const plain = palaces.map((n) => (lang === 'th' ? PALACE_PLAIN_TH : PALACE_PLAIN)[n as keyof typeof PALACE_PLAIN] ?? n)
        return (
          <>
            {T(`For this, Zi Wei looks at the ${plain.join(' and ')} part of your chart.`, `สำหรับเรื่องนี้ จื่อเวยดูเรื่อง${thaiList(plain)}ในดวงของคุณ`)}{' '}
            <span className="gd-term-inline">{names.join(' ')}</span>
          </>
        )
      })()}
    </p>
  )
}
