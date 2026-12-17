// Where the Lucky home page sends people: the Flying Stars house chart (on
// Readings) and Good days, opened on a purpose.
import { groupOfArt, saveGroupChoice } from '../../systems/groups.ts'
import { openGoodDaysOn } from '../gooddays/handoff.ts'

/** Opens Readings on the group that holds Flying Stars. */
export function openHouseChart(go: (tab: string) => void): void {
  saveGroupChoice(groupOfArt('flyingstars'))
  go('read')
}

/** Opens Good days on a purpose (an id from calendar/purposes.ts). */
export function openGoodDay(go: (tab: string) => void, purpose: string): void {
  openGoodDaysOn(purpose)
  go('gooddays')
}
