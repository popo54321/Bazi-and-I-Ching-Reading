// Charms (ROADMAP step 13): lucky stones and gems, and how to make your own
// lucky bracelet or charm. One tab, loaded when first opened.
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import type { SectionModule } from '../types.ts'

export const charms: SectionModule = {
  id: 'charms',
  name: { en: 'Charms', th: 'เครื่องราง' },
  note: { en: 'Lucky stones, and how to make your own bracelet', th: 'หินมงคล และวิธีร้อยกำไลมงคลของตัวเอง' },
  arts: [],
  look: ATLAS_LOOK,
  tabs: [
    {
      id: 'charms',
      label: { en: 'Charms', th: 'เครื่องราง' },
      icon: '📿',
      note: { en: 'Stones and gems, and a lucky bracelet maker', th: 'หินและอัญมณี และร้อยกำไลมงคล' },
      Page: lazyPage(() => import('../../pages/charms/CharmsPage.tsx')),
    },
  ],
}
