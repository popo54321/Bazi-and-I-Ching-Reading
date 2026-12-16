// Places to pray (ROADMAP step 13): which temple or shrine to visit to ask for
// what, and how to pray there. Thailand first, then the rest of Asia. One tab,
// loaded when first opened.
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import type { SectionModule } from '../types.ts'

export const pray: SectionModule = {
  id: 'pray',
  name: { en: 'Places to pray', th: 'ที่ขอพร' },
  note: { en: 'Which temple or shrine to visit for love, work, money or health, and how to pray there', th: 'อยากขอเรื่องความรัก การงาน การเงิน หรือสุขภาพ ควรไปไหว้ที่ไหน และไหว้อย่างไร' },
  arts: [],
  look: ATLAS_LOOK,
  tabs: [
    {
      id: 'pray',
      label: { en: 'Places to pray', th: 'ที่ขอพร' },
      icon: '🙏',
      note: { en: 'Temples and shrines, and what to ask for at each', th: 'วัดและศาล แต่ละที่ขอเรื่องอะไร' },
      Page: lazyPage(() => import('../../pages/pray/PrayPage.tsx')),
    },
  ],
}
