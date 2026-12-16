// Zi Wei Dou Shu's Compatibility words in Thai (see matchWords.ts). Palaces are ตำหนัก, as in the
// Zi Wei word set (texts.th.ts).
import { HUA_TH, PALACE_TH } from './texts.th.ts'
import type { ZiweiMatchPlainWords, ZiweiMatchWords } from './matchWords.ts'

export const ZIWEI_MATCH_TH: ZiweiMatchWords = {
  palaceGloss: (p) => PALACE_TH[p].en,
  hua: { 祿: `${HUA_TH.祿.short}และเงินทอง`, 權: HUA_TH.權.short, 科: HUA_TH.科.short, 忌: `${HUA_TH.忌.short}และความกังวล` },
  where: (me, p) => `ตำหนัก${p} (${PALACE_TH[p].en}) ของ ${me}`,
  fly: (o, stem, star, hua, word, where) => `ก้านปีเกิด ${stem} ของ ${o} ทำให้ดาว ${star} เป็น 化${hua} (${word}) ใน${where}`,
  jiMing: (o, me) => `${o} เป็นภาระทางใจของ ${me} โดยตรง`,
  luKey: (o, me) => `${o} นำโชคมาให้ ${me} ในเรื่องที่สำคัญ`,
  mingOn: (o, me, p) => `命宮 ของ ${o} ตกที่ตำหนัก${p} (${PALACE_TH[p].en}) ของ ${me} ${o} เป็นคนแบบที่ดวงของ ${me} มองหาในเรื่องนี้`,
  oneWay: (name) => `รู้เวลาเกิดของ ${name} คนเดียว จึงอ่านดาวได้ทางเดียว`,
}

export const ZIWEI_MATCH_PLAIN_TH: ZiweiMatchPlainWords = {
  area: {
    命宮: 'ชีวิตโดยรวม',
    兄弟: 'เรื่องพี่น้องและเพื่อนสนิท',
    夫妻: 'เรื่องความรัก',
    子女: 'เรื่องลูก',
    財帛: 'เรื่องเงิน',
    疾厄: 'เรื่องสุขภาพ',
    遷移: 'เรื่องเดินทางและชีวิตนอกบ้าน',
    交友: 'เรื่องเพื่อน',
    官祿: 'เรื่องงาน',
    田宅: 'เรื่องบ้านและทรัพย์สิน',
    福德: 'เรื่องความสบายใจ',
    父母: 'เรื่องพ่อแม่',
  },
  hua: {
    祿: (o, me, area) => `${o} นำโชคและเงินทองมาให้ ${me} ใน${area}`,
    權: (o, me, area) => `${o} ทำให้ ${me} มีแรงและมีเสียงมากขึ้นใน${area}`,
    科: (o, me, area) => `${o} ช่วยให้ ${me} มีชื่อเสียงดีใน${area}`,
    忌: (o, me, area) => `${o} อาจทำให้ ${me} กังวลใน${area}`,
  },
  jiMing: (o, me) => `${o} อาจเป็นภาระทางใจของ ${me} โดยตรง`,
  luKey: 'และเป็นเรื่องที่สำคัญกับความสัมพันธ์แบบนี้',
  huaTerm: (stem, star, hua, me, p) => `ก้าน ${stem} ทำให้ ${star} เป็น 化${hua} ในตำหนัก${p}ของ ${me}`,
  mingOn: (o, me, love, area) => (love ? `${o} เป็นคู่แบบที่ดวงของ ${me} มองหา` : `${o} เป็นคนแบบที่ดวงของ ${me} มองหาใน${area}`),
  mingTerm: (o, me, p) => `命宮 ของ ${o} ตกตำหนัก${p}ของ ${me}`,
}
