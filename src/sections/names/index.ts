// Lucky names and numbers (ชื่อมงคล เบอร์มงคล ทะเบียนรถ, ROADMAP J6): check a Thai name
// against the ทักษา of the birth weekday, and score a phone number or a car plate the
// common Thai ways. One tab, loaded when first opened. It keeps the tab id 'names' it had
// as a placeholder, and no header button, so the header stays short on a phone.
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import type { SectionModule } from '../types.ts'

export const names: SectionModule = {
  id: 'names',
  name: { en: 'Lucky names and numbers', th: 'ชื่อมงคล เบอร์มงคล ทะเบียนรถ' },
  note: { en: 'Check a name, a phone number or a car plate', th: 'เช็กชื่อ เบอร์โทร หรือทะเบียนรถ' },
  arts: [],
  look: ATLAS_LOOK,
  tabs: [
    {
      id: 'names',
      label: { en: 'Lucky names and numbers', th: 'ชื่อและเบอร์มงคล' },
      icon: '🔢',
      note: { en: 'Name letters for your birth day, phone numbers and car plates', th: 'อักษรในชื่อตามวันเกิด เบอร์โทร และทะเบียนรถ' },
      header: false,
      Page: lazyPage(() => import('../../pages/names/NamesPage.tsx')),
    },
  ],
}
