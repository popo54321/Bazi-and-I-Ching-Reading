// Herbs and remedies (ROADMAP step 13): plants from East to West, what each is
// used for, and traditional remedies made from them. One tab, loaded when first
// opened; the data (data.ts) loads with the page.
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import type { SectionModule } from '../types.ts'

export const herbs: SectionModule = {
  id: 'herbs',
  name: { en: 'Herbs and remedies', th: 'สมุนไพรและตำรับยา' },
  note: { en: 'Plants from East and West, what each is used for, and remedies made from them', th: 'สมุนไพรจากตะวันออกถึงตะวันตก แต่ละต้นใช้แก้อะไร และตำรับยาที่ทำจากสมุนไพรเหล่านั้น' },
  arts: [],
  look: ATLAS_LOOK,
  tabs: [
    {
      id: 'herbs',
      label: { en: 'Herbs', th: 'สมุนไพร' },
      icon: '🌿',
      note: { en: 'Herbs, what they are used for, and who should take care', th: 'สมุนไพร ใช้แก้อะไร และใครต้องระวัง' },
      Page: lazyPage(() => import('../../pages/herbs/HerbsPage.tsx')),
    },
  ],
}
