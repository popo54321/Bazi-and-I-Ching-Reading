// The stones and the charm recipes. Each needs its sources. Add an entry only
// when the facts are checked.
import type { CharmRecipe, Stone } from './types.ts'

export const STONES: readonly Stone[] = [
  {
    id: 'rose-quartz',
    names: { en: 'Rose quartz', th: 'โรสควอตซ์' },
    colours: ['pink'],
    wishes: ['love', 'calm'],
    saidToHelp: {
      en: 'People who believe in crystals wear it for love: to find it, keep it, and be kinder to yourself. There is no scientific proof that stones do this.',
      th: 'คนที่เชื่อเรื่องคริสตัลใส่เพื่อเสริมความรัก ทั้งหาคู่ รักษาความรัก และรักตัวเองมากขึ้น ยังไม่มีหลักฐานทางวิทยาศาสตร์ว่าหินช่วยเรื่องนี้ได้',
    },
    whatItIs: {
      en: 'A pink kind of quartz, a common and fairly hard mineral (7 on the 1 to 10 hardness scale).',
      th: 'ควอตซ์ชนิดสีชมพู เป็นแร่ที่พบได้ทั่วไปและค่อนข้างแข็ง (ความแข็ง 7 จาก 10)',
    },
    wear: [{ en: 'As round beads on a bracelet or a pendant.', th: 'ร้อยเป็นกำไลลูกปัดหรือจี้' }],
    care: [
      { en: 'Keep it out of strong sun for long spells: the pink can fade.', th: 'อย่าตากแดดจัดนานๆ สีชมพูอาจซีดได้' },
      { en: 'Wipe it with a soft cloth and mild soapy water.', th: 'เช็ดด้วยผ้านุ่มกับน้ำสบู่อ่อนๆ' },
    ],
    caution: { en: 'Cheap “rose quartz” is sometimes dyed glass.', th: 'โรสควอตซ์ราคาถูกบางชิ้นเป็นแก้วย้อมสี' },
    sources: [{ title: 'Quartz description', by: 'GIA (Gemological Institute of America), Gem Encyclopedia', url: 'https://www.gia.edu/quartz-description' }],
  },
]

/** Ways to make a lucky bracelet or charm. None yet: waiting for Po to say which come first. */
export const CHARM_RECIPES: readonly CharmRecipe[] = []
