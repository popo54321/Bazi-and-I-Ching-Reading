// "Using your elements" (ROADMAP J15): what to do with the elements a Bazi chart needs, in daily life.
// Sources, kept apart from what is belief:
// - Directions and colours follow the classical five-element table (五行方位, 五色), as set out in
//   《五行大義》 by 蕭吉 (Sui dynasty, about 594), with the in-between directions from the elements of the
//   eight trigrams (後天八卦: 巽 Wood, 坤 and 艮 Earth, 乾 Metal).
// - Shapes and the kinds of place and object are the feng shui reading of the same table (形 by element).
// - The kinds of work are a modern Chinese custom (行業五行), not a classical rule, and the card says so.
// - The four good directions come from the person's Gua number (命卦, Eight Mansions 八宅), as the
//   Flying Stars art already works them out.
// No React here.
import type { Element } from '../core/ganzhi/index.ts'
import type { GdPerson } from '../calendar/gooddays/person.ts'
import { STEM_INFO } from '../core/ganzhi/index.ts'
import { ELEMENT_COLOURS, ELEMENT_NAME } from '../arts/bazi/lucky.ts'
import type { Tr } from '../i18n/lang.ts'
import type { Swatch } from '../lucky/lucky.ts'
import type { MansionStar } from '../arts/flyingstars/flyingstars.ts'
import { PALACE_EN, PALACE_TH, type Palace } from '../core/luoshu/index.ts'

export interface ElementUse {
  element: Element
  name: Tr
  colours: Swatch[]
  directions: Tr
  places: Tr
  objects: Tr
  shapes: Tr
  work: Tr
}

const USE: Record<Element, Omit<ElementUse, 'element' | 'name' | 'colours'>> = {
  Wood: {
    directions: { en: 'East and south-east', th: 'ตะวันออก และตะวันออกเฉียงใต้' },
    places: { en: 'Parks and gardens, rooms with plants and wooden furniture, bookshops and schools', th: 'สวนสาธารณะ ห้องที่มีต้นไม้และเฟอร์นิเจอร์ไม้ ร้านหนังสือ และโรงเรียน' },
    objects: { en: 'Living plants, wooden things, books and paper', th: 'ต้นไม้จริง ของที่ทำจากไม้ หนังสือ และกระดาษ' },
    shapes: { en: 'Tall and long: columns and stripes', th: 'ทรงสูงและยาว เช่น เสาและลายทาง' },
    work: { en: 'Teaching, writing and publishing, clothing and textiles, plants and farming, herbal and health care, furniture', th: 'ครู งานเขียนและสิ่งพิมพ์ เสื้อผ้าและสิ่งทอ ต้นไม้และการเกษตร สมุนไพรและงานดูแลสุขภาพ และเฟอร์นิเจอร์' },
  },
  Fire: {
    directions: { en: 'South', th: 'ใต้' },
    places: { en: 'Bright, sunny rooms, busy lively places, stages and kitchens', th: 'ห้องสว่างที่แดดส่อง ที่ที่คึกคักมีคนเยอะ เวที และห้องครัว' },
    objects: { en: 'Lamps and warm light, candles, screens and electronics', th: 'โคมไฟและแสงไฟโทนอุ่น เทียน จอและเครื่องใช้ไฟฟ้า' },
    shapes: { en: 'Triangles and points', th: 'สามเหลี่ยมและทรงแหลม' },
    work: { en: 'Media and entertainment, marketing and advertising, restaurants and cooking, electricity and electronics, beauty, energy', th: 'สื่อและบันเทิง การตลาดและโฆษณา ร้านอาหารและงานครัว ไฟฟ้าและอิเล็กทรอนิกส์ ความงาม และพลังงาน' },
  },
  Earth: {
    directions: { en: 'The centre of the room, north-east and south-west', th: 'กลางห้อง ตะวันออกเฉียงเหนือ และตะวันตกเฉียงใต้' },
    places: { en: 'Quiet, steady places close to the ground: a ground floor, a home, open land', th: 'ที่สงบ มั่นคง และติดดิน เช่น ชั้นล่าง บ้าน และที่ดินโล่ง' },
    objects: { en: 'Pottery and ceramics, stones and crystals', th: 'เครื่องปั้นดินเผา เซรามิก หิน และคริสตัล' },
    shapes: { en: 'Squares and flat, low shapes', th: 'สี่เหลี่ยมจัตุรัส ทรงแบนและเตี้ย' },
    work: { en: 'Property and building, land and farming, insurance, consulting and HR, storage, agents who stand in the middle of a deal', th: 'อสังหาริมทรัพย์และก่อสร้าง ที่ดินและการเกษตร ประกัน ที่ปรึกษาและงานบุคคล คลังสินค้า และนายหน้า' },
  },
  Metal: {
    directions: { en: 'West and north-west', th: 'ตะวันตก และตะวันตกเฉียงเหนือ' },
    places: { en: 'Tidy, orderly offices, banks, cool clean rooms', th: 'ออฟฟิศที่เป็นระเบียบ ธนาคาร และห้องที่สะอาดและเย็น' },
    objects: { en: 'Metal things, coins, a clock, bells, round objects', th: 'ของที่ทำจากโลหะ เหรียญ นาฬิกา กระดิ่ง และของทรงกลม' },
    shapes: { en: 'Round and oval', th: 'ทรงกลมและวงรี' },
    work: { en: 'Banking and finance, law, engineering and machinery, cars, jewellery, computer hardware, police and the armed forces', th: 'ธนาคารและการเงิน กฎหมาย วิศวกรรมและเครื่องจักร รถยนต์ เครื่องประดับ ฮาร์ดแวร์คอมพิวเตอร์ ตำรวจและทหาร' },
  },
  Water: {
    directions: { en: 'North', th: 'เหนือ' },
    places: { en: 'Near water (a river, the sea, a pool), quiet and cool places', th: 'ใกล้น้ำ เช่น แม่น้ำ ทะเล สระน้ำ และที่ที่เงียบและเย็น' },
    objects: { en: 'A small fountain or a fish tank, glass, mirrors', th: 'น้ำพุเล็กๆ หรือตู้ปลา ของแก้ว และกระจก' },
    shapes: { en: 'Wavy and free-flowing', th: 'ทรงคลื่นและรูปทรงอิสระ' },
    work: { en: 'Trade and shipping, transport, travel and tourism, communication, drinks, cleaning, research', th: 'การค้าและการขนส่งทางเรือ โลจิสติกส์ ท่องเที่ยว การสื่อสาร เครื่องดื่ม งานทำความสะอาด และงานวิจัย' },
  },
}

export const elementUse = (element: Element): ElementUse => ({ element, name: ELEMENT_NAME[element], colours: ELEMENT_COLOURS[element], ...USE[element] })

/** What each good Eight Mansions direction is for, in everyday words. */
const MANSION_USE: Record<'shengQi' | 'tianYi' | 'yanNian' | 'fuWei', Tr> = {
  shengQi: { en: 'money and getting ahead', th: 'เงินและความก้าวหน้า' },
  tianYi: { en: 'health', th: 'สุขภาพ' },
  yanNian: { en: 'love and getting on with people', th: 'ความรักและความสัมพันธ์' },
  fuWei: { en: 'calm, study and sleep', th: 'ความสงบ การเรียน และการนอน' },
}
const MANSION_TERM: Record<keyof typeof MANSION_USE, string> = { shengQi: '生氣', tianYi: '天醫', yanNian: '延年', fuWei: '伏位' }

export interface GoodDirection {
  use: Tr
  direction: Tr
  term: string
}

export interface ElementGuide {
  dayMaster: ElementUse
  helps: ElementUse[]
  less: ElementUse[]
  /** The Gua number and its four good directions, best first. */
  gua?: { number: number; directions: GoodDirection[] }
}

const dirName = (p: Palace): Tr => ({ en: PALACE_EN[p].charAt(0).toUpperCase() + PALACE_EN[p].slice(1), th: PALACE_TH[p] })

/** The person's guide: the two most helpful elements, the one to use less, and the Gua directions. */
export function elementGuide(p: GdPerson): ElementGuide {
  const dm = STEM_INFO[p.pillars.find((x) => x.key === 'day')!.stem].element
  const kua = p.kua
  return {
    dayMaster: elementUse(dm),
    helps: p.strength.favourable.slice(0, 2).map(elementUse),
    less: p.strength.unfavourable.slice(0, 1).map(elementUse),
    gua: kua
      ? {
          number: kua.kua,
          directions: (Object.keys(MANSION_USE) as (keyof typeof MANSION_USE & MansionStar)[]).map((m) => ({ use: MANSION_USE[m], direction: dirName(kua.dirs[m]), term: MANSION_TERM[m] })),
        }
      : undefined,
  }
}
