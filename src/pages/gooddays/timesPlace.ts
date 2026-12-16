// Which place the Good days hours are worked out for (ROADMAP 8e): Bangkok, the
// birth place, or any town found with the place search. Not saved between visits.
import { BANGKOK } from '../../core/time/index.ts'
import type { Place } from '../../calendar/gooddays/types.ts'

/** bangkok and birth are the quick choices; town is the town picked; other means the search box is open. */
export type TimesChoice = 'bangkok' | 'birth' | 'town' | 'other'

/**
 * The place for the hours. With the search box open the last town picked stays in use,
 * or Bangkok if none was picked yet; the birth place falls back to Bangkok when there is none.
 */
export function timesPlace(choice: TimesChoice, town: Place | null, birthPlace: Place | null): Place {
  if (choice === 'birth' && birthPlace) return birthPlace
  if ((choice === 'town' || choice === 'other') && town) return town
  return BANGKOK
}
