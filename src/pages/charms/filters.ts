// The Charms page's filters: a stone matches when it fits both (null means any).
import type { CharmWish, Stone, StoneColour } from '../../sections/charms/types.ts'

/** The stones that match the filters (null means any). */
export function filterStones(list: readonly Stone[], wish: CharmWish | null, colour: StoneColour | null): Stone[] {
  return list.filter((s) => (!wish || s.wishes.includes(wish)) && (!colour || s.colours.includes(colour)))
}
