// Every section, and the header's order of the tabs. A new section is one folder
// here plus one line in SECTIONS; its tabs, its links on the atlas page and its
// look then come with it, with nothing else rewritten.
import { charts } from './charts/index.tsx'
import type { SectionModule } from './types.ts'

export const SECTIONS: readonly SectionModule[] = [charts]

/**
 * The header's order (Po, 16 December 2026): the map first, then today, then you
 * (readings, year ahead, compatibility), then planning (good days, calendar),
 * then learning, and last the setup and tools (birth details, export). The
 * Fortune telling tab sat after the calendar until Po had it taken out (16
 * December 2026); its old addresses now open the atlas. It mixes the shell's own tabs (home, learn, people) with the
 * sections' tabs. A tab left out of this list goes at the end, so a new section
 * needs no change here unless its tabs belong somewhere else.
 */
export const TAB_ORDER: readonly string[] = ['home', 'today', 'read', 'year', 'match', 'gooddays', 'calendar', 'learn', 'people', 'export']
