// Every section, and the header's order of the tabs. A new section is one folder
// here plus one line in SECTIONS; its tabs, its tile on the home page and its
// look then come with it, with nothing else rewritten.
import { charts } from './charts/index.tsx'
import { charms } from './charms/index.ts'
import { pray } from './pray/index.ts'
import { dreams } from './dreams/index.ts'
import { festivals } from './festivals/index.ts'
import { PLANNED } from './planned/index.tsx'
import type { SectionModule } from './types.ts'

/**
 * Po's order (16 December 2026): Destiny, Charms, Places to pray, then the
 * planned ones. Herbs and remedies were scrapped on 17 December 2026 at Po's
 * request, so every section is about fortune and faith. Dream meanings (J4) and
 * Festivals and offerings (J8), both 17 December 2026, left the planned list and
 * come after Places to pray, in that order.
 */
export const SECTIONS: readonly SectionModule[] = [charts, charms, pray, dreams, festivals, ...PLANNED]

/**
 * The header's order (Po, 16 December 2026): home first, then today, then you
 * (readings, year ahead, compatibility), then planning (good days, calendar),
 * then the other sections in their home-page order (charms, places to pray, dream meanings), then learning, and last the setup and tools (birth details, export).
 * It mixes the shell's own tabs (home, learn, people) with the sections' tabs.
 * A tab left out of this list goes at the end, so a new section needs no change
 * here unless its tabs belong somewhere else. The planned sections have no
 * header button, so they are not listed.
 */
export const TAB_ORDER: readonly string[] = ['home', 'today', 'read', 'year', 'match', 'gooddays', 'calendar', 'charms', 'pray', 'dreams', 'learn', 'people', 'export']
