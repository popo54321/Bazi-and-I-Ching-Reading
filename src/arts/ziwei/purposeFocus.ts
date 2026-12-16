// Which palace of the Zi Wei chart each Good days purpose is read from (夫妻 for a wedding, 財帛 for
// money and so on), for the note under the Good days search. The page reads it through the registry.
import { forPurpose, type Purpose } from '../../calendar/purposes.ts'
import type { Lang } from '../../i18n/lang.ts'
import { PURPOSE_PALACE } from './goodDays.ts'
import { PALACE_PLAIN } from './goodDaysWords.plain.ts'
import { PALACE_PLAIN_TH } from './goodDaysWords.plain.th.ts'

/** The palaces a purpose is read from: their names with 宮, and the same in everyday words. */
export function purposeFocus(purpose: Purpose, lang: Lang): { names: string[]; plain: string[] } {
  const palaces = forPurpose(PURPOSE_PALACE, purpose)
  return {
    names: palaces.map((n) => (n.endsWith('宮') ? n : `${n}宮`)),
    plain: palaces.map((n) => (lang === 'th' ? PALACE_PLAIN_TH : PALACE_PLAIN)[n as keyof typeof PALACE_PLAIN] ?? n),
  }
}
