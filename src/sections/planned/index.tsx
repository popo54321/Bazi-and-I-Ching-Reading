// The planned sections (Po asked, 16 December 2026): placeholders only. Each
// has a tile on the home page and a page at its own address saying what it will
// hold, but no header tab (header: false), so the header stays short on a phone.
// When one is started it moves to a folder of its own, as HANDOVER "How to add a
// section" says, and its tab id stays the same. Dream meanings moved out on 17
// December 2026 (J4).
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import { PLANNED_WORDS as W } from '../../pages/planned/words.ts'
import type { PlannedId } from '../../pages/planned/words.types.ts'
import type { SectionModule } from '../types.ts'

function planned(id: PlannedId, icon: string): SectionModule {
  const name = { en: W.en.sections[id].name, th: W.th.sections[id].name }
  const note = { en: W.en.sections[id].note, th: W.th.sections[id].note }
  return {
    id,
    name,
    note,
    arts: [],
    look: ATLAS_LOOK,
    placeholder: true,
    tabs: [
      {
        id,
        label: name,
        icon,
        note: { en: W.en.planned, th: W.th.planned },
        header: false,
        Page: lazyPage(() => import('../../pages/planned/PlannedPage.tsx').then(({ default: PlannedPage }) => ({ default: () => <PlannedPage id={id} /> }))),
      },
    ],
  }
}

/** In Po's order: signs, lucky names and numbers, home. Dream meanings (J4) and festivals (J8) are sections of their own. */
export const PLANNED: readonly SectionModule[] = [planned('signs', '🦎'), planned('names', '🔢'), planned('house', '🏠')]
