// Dream meanings (ทำนายฝัน, ROADMAP J4): pick or type what you dreamt, and read
// what the Thai, Chinese and Western dream books say it means, with the lucky
// numbers the Thai books give. One tab, loaded when first opened.
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import type { SectionModule } from '../types.ts'

export const dreams: SectionModule = {
  id: 'dreams',
  name: { en: 'Dream meanings', th: 'ทำนายฝัน' },
  note: { en: 'What a dream means in Thai, Chinese and Western dream books, and its lucky numbers', th: 'ฝันแบบนี้ ตำราไทย จีน และฝรั่งว่าหมายถึงอะไร พร้อมเลขมงคลจากความฝัน' },
  arts: [],
  look: ATLAS_LOOK,
  tabs: [
    {
      id: 'dreams',
      label: { en: 'Dream meanings', th: 'ทำนายฝัน' },
      icon: '💭',
      note: { en: 'Look up a dream and its lucky numbers', th: 'หาความหมายของฝันและเลขมงคล' },
      Page: lazyPage(() => import('../../pages/dreams/DreamsPage.tsx')),
    },
  ],
}
