// Korean Saju's Compatibility words in Thai (see matchWords.ts). Elements are named in Thai with
// the Korean after them, as in the Bazi word set.
import type { Element } from '../../core/ganzhi/index.ts'
import { ELEMENT as E } from '../bazi/words.th.ts'
import { elKo } from './korean.ts'
import type { SajuMatchPlainWords, SajuMatchWords } from './matchWords.ts'

const sajuEl = (e: Element) => `ธาตุ${E[e]} ${elKo(e)}`

export const SAJU_MATCH_TH: SajuMatchWords = {
  yong: (o, e, me) => `ดวงของ ${o} เด่นที่สุดใน${sajuEl(e)} ซึ่งเป็น 용신 ของ ${me} (ธาตุที่ช่วยได้มากที่สุด) เป็นแรงหนุนที่ดีมาก`,
  hui: (o, e, me) => `ดวงของ ${o} เด่นที่สุดใน${sajuEl(e)} ซึ่งเป็น 희신 ของ ${me} (ธาตุที่ช่วยหนุน)`,
  gi: (o, e, me) => `ดวงของ ${o} เด่นที่สุดใน${sajuEl(e)} ซึ่งเป็น 기신 ของ ${me} (ธาตุที่ให้โทษ) ${me} อาจรู้สึกเหนื่อยล้า`,
  gu: (o, e, me) => `ดวงของ ${o} เด่นที่สุดใน${sajuEl(e)} ซึ่งเป็น 구신 ของ ${me} (ธาตุที่ไปเสริมธาตุให้โทษ)`,
  outer: (x, y, g) => `겉궁합 (ดวงคู่ภายนอก ดูจากนักษัตรปีเกิด) ${x} กับ ${y} ${g === null ? 'ไม่มีความสัมพันธ์พิเศษ' : `เป็น ${g}`}`,
  innerStem: (x, y) => `속궁합 (ดวงคู่ภายใน ดูจากเสาวัน) ก้านวัน ${x} กับ ${y} เป็น 천간합 (天干合) ผูกพันกันใกล้ชิดโดยธรรมชาติ`,
  innerBranch: (love, x, y, g) => `속궁합 กิ่งวัน (${love ? 'ตำแหน่งคู่ครอง 배우자궁' : 'ตัวตนส่วนตัว'}) ${x} กับ ${y} เป็น ${g}`,
}

export const SAJU_MATCH_PLAIN_TH: SajuMatchPlainWords = {
  saju: {
    용신: (o, me) => `${o} มีสิ่งที่ ${me} ต้องการมากที่สุด เป็นแรงหนุนที่ดีมาก`,
    희신: (o, me) => `${o} มีสิ่งที่ช่วยหนุน ${me}`,
    기신: (o, me) => `${o} เติมสิ่งที่ทำให้ ${me} เหนื่อยล้า`,
    구신: (o, me) => `${o} ไปเสริมสิ่งที่ทำให้ ${me} เหนื่อยล้า`,
  },
  sajuTerm: (o, me, e, need) => `ธาตุเด่นของ ${o} คือ${sajuEl(e)} เป็น ${need} ของ ${me}`,
  outerTerm: (x, y, g) => `겉궁합 (ดวงคู่ภายนอก) ${x} กับ ${y}${g ? ` เป็น ${g}` : ''}`,
  innerStem: 'ลึก ๆ แล้วใกล้ชิดกันเองโดยธรรมชาติ ธาตุหลักของทั้งคู่เข้ากันพอดี',
  innerStemTerm: (x, y) => `속궁합 (ดวงคู่ภายใน) ก้านวัน ${x} กับ ${y} เป็น 천간합 (天干合)`,
  innerBranchTerm: (x, y, love, g) => `속궁합 (ดวงคู่ภายใน) กิ่งวัน ${x} กับ ${y} เป็น ${g}${love ? ' (배우자궁)' : ''}`,
}
