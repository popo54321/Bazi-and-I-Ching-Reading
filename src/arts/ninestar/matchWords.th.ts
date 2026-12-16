// Nine Star Ki's Compatibility words in Thai (see matchWords.ts).
import { STARS, type Relation } from './ninestar.ts'
import type { NineStarMatchPlainWords, NineStarMatchWords } from './matchWords.ts'
import { TH as NS } from './words.th.ts'

const REL: Record<Relation, (a: string, b: string) => string> = {
  same: () => 'ธาตุเดียวกัน (比和) เข้ากันง่ายและคุ้นเคย แต่มีจุดบอดเหมือนกัน',
  'supports-you': (a, b) => `เป็น 相生 คู่ที่ดีที่สุดในดาวเก้าดวง ธาตุของ ${b} หนุนธาตุของ ${a}`,
  'you-support': (a, b) => `เป็น 相生 คู่ที่ดีที่สุดในดาวเก้าดวง ธาตุของ ${a} หนุนธาตุของ ${b}`,
  'you-control': (a, b) => `เป็น 相剋 ธาตุของ ${a} ข่มธาตุของ ${b} ${a} จึงอาจเผลอเป็นฝ่ายคุม`,
  'controls-you': (a, b) => `เป็น 相剋 ธาตุของ ${b} ข่มธาตุของ ${a} ${a} จึงอาจรู้สึกถูกกดดัน`,
}

export const NINESTAR_MATCH_TH: NineStarMatchWords = {
  starName: (s) => `${STARS[s].ja} (${NS.starEn[s]})`,
  rel: REL,
  starLine: (label, x, y, rel) => `${label} ${x} กับ ${y} ${rel}`,
  mainStars: 'ดาวประจำปีเกิด (本命星 ท่าทีที่มีต่อโลก)',
  monthStars: 'ดาวประจำเดือนเกิด (月命星 นิสัยข้างใน)',
}

export const NINESTAR_MATCH_PLAIN_TH: NineStarMatchPlainWords = {
  starWhere: { main: 'ในท่าทีที่มีต่อโลก', month: 'ในนิสัยข้างใน' },
  rel: {
    same: () => 'คล้ายกัน เข้ากันง่ายและคุ้นเคย แต่มีจุดบอดเหมือนกัน',
    'supports-you': (a, b) => `${b} คอยหนุนและเติมแรงให้ ${a}`,
    'you-support': (a, b) => `${a} คอยหนุนและเติมแรงให้ ${b}`,
    'you-control': (a, b) => `${a} อาจเผลอข่ม ${b}`,
    'controls-you': (a, b) => `${b} อาจเผลอข่ม ${a} จน ${a} รู้สึกถูกกดดัน`,
  },
  starLine: (where, rel) => `${where} ${rel}`,
  starTerm: (main, x, y, r) => `${main ? '本命星 (ดาวประจำปีเกิด)' : '月命星 (ดาวประจำเดือนเกิด)'} ${x} กับ ${y} เป็น ${r === 'same' ? '比和' : r === 'supports-you' || r === 'you-support' ? '相生' : '相剋'}`,
}
