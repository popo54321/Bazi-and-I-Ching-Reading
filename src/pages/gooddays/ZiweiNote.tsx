import { forPurpose, type Purpose } from '../../calendar/purposes.ts'
import { PURPOSE_PALACE } from '../../arts/ziwei/goodDays.ts'
import { PALACE_PLAIN } from '../../arts/ziwei/goodDaysWords.plain.ts'
import { PALACE_PLAIN_TH } from '../../arts/ziwei/goodDaysWords.plain.th.ts'
import type { Lang } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** Which part of the Zi Wei chart the purpose is read from. */
export default function ZiweiNote({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <p className="small muted">
      {(() => {
        const palaces = forPurpose(PURPOSE_PALACE, purpose)
        const names = palaces.map((n) => (n.endsWith('宮') ? n : `${n}宮`))
        const plain = palaces.map((n) => (lang === 'th' ? PALACE_PLAIN_TH : PALACE_PLAIN)[n as keyof typeof PALACE_PLAIN] ?? n)
        return (
          <>
            {w.forThisZiWei(plain.join(' and '), thaiList(plain))}{' '}
            <span className="gd-term-inline">{names.join(' ')}</span>
          </>
        )
      })()}
    </p>
  )
}
