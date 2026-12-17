// Every section, and the header's order of the tabs. A new section is one folder
// here plus one line in SECTIONS; its tabs, its tile on the home page and its
// look then come with it, with nothing else rewritten.
import { charts } from './charts/index.tsx'
import { charms } from './charms/index.ts'
import { pray } from './pray/index.ts'
import { dreams } from './dreams/index.ts'
import { PLANNED } from './planned/index.tsx'
import type { SectionModule } from './types.ts'

/**
 * Po's order (16 December 2026): Destiny, Charms, Places to pray, then the
 * planned ones. Dream meanings was the first planned one, so it follows Places to
 * pray now that it is filled in (J4, 17 December 2026). Herbs and remedies were scrapped on 17 December 2026 at Po's
 * request, so every section is about fortune and faith.
 */
export const SECTIONS: readonly SectionModule[] = [charts, charms, pray, dreams, ...PLANNED]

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
