// Which word set a Good days scorer writes in: English or Thai, and plain (for the Good days
// screen, with the art's terms kept apart, see term.ts) or the ordinary wording used by
// calendar files, Export and Today.
import type { Lang } from '../../i18n/lang'
import { EN, type GoodDaysWords } from './words'
import { TH } from './words.th'
import { PLAIN_EN } from './words.plain'
import { PLAIN_TH } from './words.plain.th'

/** English unless Thai is asked for (never the app's current language by default); plain only when asked. */
export const gdWords = (lang: Lang = 'en', plain = false): GoodDaysWords => (plain ? (lang === 'th' ? PLAIN_TH : PLAIN_EN) : lang === 'th' ? TH : EN)
