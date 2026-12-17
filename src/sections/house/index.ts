// Lucky home (บ้านมงคล, J7): Thai house beliefs and Chinese feng shui for the home,
// with the person's own good directions and links to the Flying Stars house
// chart and Good days. One tab, #house (not #home, which is the home page),
// loaded when first opened.
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import type { SectionModule } from '../types.ts'

export const house: SectionModule = {
  id: 'house',
  name: { en: 'Lucky home', th: 'บ้านมงคล' },
  note: { en: 'The spirit house, moving day, and where to put the door, bed and stove', th: 'ศาลพระภูมิ ฤกษ์ขึ้นบ้านใหม่ และควรวางประตู เตียง เตาไว้ตรงไหน' },
  arts: [],
  look: ATLAS_LOOK,
  tabs: [
    {
      id: 'house',
      label: { en: 'Lucky home', th: 'บ้านมงคล' },
      icon: '🏠',
      note: { en: 'Thai and Chinese beliefs for a lucky home', th: 'ความเชื่อไทยและจีนเรื่องบ้าน' },
      Page: lazyPage(() => import('../../pages/house/HousePage.tsx')),
    },
  ],
}
