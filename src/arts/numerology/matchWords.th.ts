// Numerology's Compatibility words in Thai (see matchWords.ts).
import { thaiList as list } from '../../i18n/thai.ts'
import type { NumerologyMatchPlainWords, NumerologyMatchWords } from './matchWords.ts'

const THEME: Record<number, string> = {
  1: 'การเริ่มต้นใหม่ ความเป็นตัวของตัวเอง และการริเริ่ม',
  2: 'ความอดทน การมีคู่ และการร่วมมือ',
  3: 'การแสดงออก ความคิดสร้างสรรค์ และการเข้าสังคม',
  4: 'การทำงาน ความเป็นระเบียบ และการวางรากฐาน',
  5: 'ความเปลี่ยนแปลง อิสระ และการเดินทาง',
  6: 'บ้าน ครอบครัว ความรับผิดชอบ และความรัก',
  7: 'การเรียนรู้ การทบทวนตัวเอง และการเติบโตข้างใน',
  8: 'ความสำเร็จ เงิน และอำนาจ',
  9: 'การปิดฉาก การปล่อยวาง และการให้',
  11: 'สัญชาตญาณ แรงบันดาลใจ และความไวต่อความรู้สึก',
  22: 'การสร้างสิ่งใหญ่และวิสัยทัศน์ที่ทำได้จริง',
  33: 'การรับใช้ด้วยความเมตตาและการสอน',
}

export const NUMEROLOGY_MATCH_TH: NumerologyMatchWords = {
  numberHead: (what, a, na, b, nb) => `${what} ของ ${a} คือ ${na} ของ ${b} คือ ${nb}`,
  sameNumber: (h) => `${h} เลขเดียวกัน มองโลกคล้ายกันและมีจุดอ่อนเหมือนกัน`,
  sameFamily: (h, fam) => `${h} อยู่ตระกูลเลขเดียวกัน (${fam}) เข้ากันได้เอง`,
  diffFamily: (h, x, y) => `${h} อยู่คนละตระกูลเลข เลข ${x} เป็นเรื่อง${THEME[x]} ส่วนเลข ${y} เป็นเรื่อง${THEME[y]} ได้เรียนรู้จากความต่าง แต่ต้องรู้จักให้และรับ`,
  numberLabel: { lifePath: 'เลขเส้นทางชีวิต', birthday: 'เลขวันเกิด', expression: 'เลขชื่อ (จากชื่อเต็ม)', soul: 'เลขหัวใจ (สิ่งที่ใจต้องการ)' },
  addNames: (names) => `ถ้าอยากเทียบเลขจากชื่อด้วย ให้ใส่ชื่อเต็มตอนเกิดของ ${list(names)} ในหน้าเลขศาสตร์`,
  sameYear: (n, y) => `ปี ${y} ทั้งคู่อยู่ในปีส่วนตัวเลข ${n} ปีแห่ง${THEME[n]} จังหวะชีวิตไปทางเดียวกัน`,
  yearNote: (y, a, pa, b, pb) => `ปี ${y} ${a} อยู่ในปีส่วนตัวเลข ${pa} (${THEME[pa]}) ส่วน ${b} อยู่ในปีเลข ${pb} (${THEME[pb]})`,
}

export const NUMEROLOGY_MATCH_PLAIN_TH: NumerologyMatchPlainWords = {
  numberLabel: { lifePath: 'เส้นทางชีวิต', birthday: 'วันเกิด', expression: 'ชื่อ', soul: 'สิ่งที่ใจต้องการ' },
  sameNumber: (l) => `${l} เลขเดียวกัน มองโลกคล้ายกันและมีจุดอ่อนเหมือนกัน`,
  sameFamily: (l) => `${l} เข้ากันได้เอง`,
  diffFamily: (l, a, x, b, y) => `${l} ต่างกัน ของ ${a} เป็นเรื่อง${THEME[x]} ของ ${b} เป็นเรื่อง${THEME[y]} ได้เรียนรู้จากความต่าง แต่ต้องรู้จักให้และรับ`,
  numberTerm: (what, na, nb, fam) => `${what} ${na} กับ ${nb}${fam ? ` ตระกูลเลข ${fam}` : ''}`,
  sameYear: (n) => `ปีนี้ทั้งคู่อยู่ในช่วงเดียวกัน ช่วงแห่ง${THEME[n]} จังหวะชีวิตจึงไปทางเดียวกัน`,
  yearNote: (a, pa, b, pb) => `ปีนี้ ${a} อยู่ในช่วงแห่ง${THEME[pa]} ส่วน ${b} อยู่ในช่วงแห่ง${THEME[pb]}`,
  phaseTerm: (y, pa, pb) => `เลขปีส่วนตัว ${pa}${pb === undefined ? '' : ` กับ ${pb}`} ปี ${y}`,
}
