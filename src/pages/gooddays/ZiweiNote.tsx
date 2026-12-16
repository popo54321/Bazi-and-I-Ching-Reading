import type { Purpose } from '../../calendar/purposes.ts'
import { ARTS } from '../../arts/registry.ts'
import type { Lang } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** Which part of the Zi Wei chart the purpose is read from. */
export default function ZiweiNote({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const w = pick(W, lang)
  const focus = ARTS.ziwei.goodDaysFocus?.(purpose, lang)
  if (!focus) return null
  return (
    <p className="small muted">
      {w.forThisZiWei(focus.plain.join(' and '), thaiList(focus.plain))}{' '}
      <span className="gd-term-inline">{focus.names.join(' ')}</span>
    </p>
  )
}
