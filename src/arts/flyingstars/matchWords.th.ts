// Flying Stars feng shui's Compatibility words in Thai (see matchWords.ts).
import { PALACE_TH as DIR_TH } from '../../core/luoshu/index.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import type { MansionStar } from './flyingstars.ts'
import type { FlyingStarsMatchPlainWords, FlyingStarsMatchWords } from './matchWords.ts'
import { TH as FS } from './words.th.ts'

/** What each Eight Mansions star is about, written to follow "ดาวแห่ง". */
const MANSION_ABOUT: Record<MansionStar, string> = {
  shengQi: 'ความสำเร็จ ความมั่งคั่ง และแรงผลักดัน',
  tianYi: 'สุขภาพ การฟื้นตัว และความช่วยเหลือจากคนใจดี',
  yanNian: 'ความสัมพันธ์ ความกลมเกลียวในบ้าน และอายุยืน',
  fuWei: 'ความสงบ ความคิดแจ่มใส และการเติบโตของตัวเอง',
  huoHai: 'เรื่องติดขัดเล็กน้อย การทะเลาะเรื่องจุกจิก และการเจ็บป่วยเล็กน้อย',
  liuSha: 'ข่าวฉาว แรงที่เสียเปล่า และปัญหาความสัมพันธ์',
  wuGui: 'ไฟ ขโมย และคนรอบตัวหักหลัง',
  jueMing: 'ความสูญเสีย ความเจ็บป่วย และแผนพัง',
}

export const FLYINGSTARS_MATCH_TH: FlyingStarsMatchWords = {
  mansionMeet: (a, ka, b, kb, m) => `${a} เป็นกัว ${ka} และ ${b} เป็นกัว ${kb} เจอกันเป็น ${FS.mansion[m].zh} (${FS.mansion[m].en}) ดาวแห่ง${MANSION_ABOUT[m]}`,
  sameGroup: (g) => `ทั้งคู่อยู่กลุ่ม${FS.group[g]} ทิศที่เหมาะจึงเป็นชุดเดียวกัน`,
  diffGroup: (a, ga, b, gb) => `${a} อยู่กลุ่ม${FS.group[ga]} ส่วน ${b} อยู่กลุ่ม${FS.group[gb]} ทิศที่ดีกับคนหนึ่งจึงไม่ค่อยดีกับอีกคน`,
  sharedDirs: (bond, dirs) => `ทิศที่ดีกับทั้งคู่ (สำหรับ${{ love: 'หัวเตียงหรือโซฟาที่ใช้ร่วมกัน', work: 'โต๊ะทำงานหรือที่นั่งประชุมร่วมกัน', kin: 'โต๊ะกินข้าวหรือโซฟาที่ใช้ร่วมกัน' }[bond]}) ${list(dirs.map((d) => `ทิศ${DIR_TH[d]}`))}`,
  noShared: 'ไม่มีทิศไหนดีกับทั้งคู่ ให้แต่ละคนหันไปทางทิศที่ดีที่สุดของตัวเอง',
}

const MANSION_PLAIN: Record<MansionStar, string> = {
  shengQi: 'ความสำเร็จ เงิน และแรงผลักดัน',
  tianYi: 'สุขภาพและความช่วยเหลือจากคนใจดี',
  yanNian: 'ความรัก ความกลมเกลียวในบ้าน และการอยู่ด้วยกันยืนยาว',
  fuWei: 'ความสงบและการเติบโตอย่างมั่นคง',
  huoHai: 'เรื่องติดขัดเล็กน้อยและการทะเลาะเรื่องจุกจิก',
  liuSha: 'ข่าวลือ แรงที่เสียเปล่า และเรื่องบาดหมางระหว่างกัน',
  wuGui: 'การหักหลังและอุบัติเหตุ',
  jueMing: 'ความสูญเสีย ความเจ็บป่วย และแผนพัง',
}

export const FLYINGSTARS_MATCH_PLAIN_TH: FlyingStarsMatchPlainWords = {
  mansion: (m, good) => (good ? `เลขฮวงจุ้ยประจำตัวของทั้งคู่เป็นคู่ที่ดี หนุนเรื่อง${MANSION_PLAIN[m]}` : `เลขฮวงจุ้ยประจำตัวของทั้งคู่เป็นคู่ที่ไม่ดี อาจนำ${MANSION_PLAIN[m]}มาให้`),
  mansionTerm: (ka, kb, m) => `กัว ${ka} กับ ${kb} เป็น ${FS.mansion[m].zh} (${FS.mansion[m].en}) 八宅`,
  sameGroup: 'ทิศที่เหมาะกับทั้งคู่เป็นชุดเดียวกัน จัดบ้านหรือโต๊ะทำงานร่วมกันได้ง่าย',
  diffGroup: 'ทิศที่ดีกับคนหนึ่งมักไม่ดีกับอีกคน ให้แต่ละคนมีมุมของตัวเอง',
  groupTerm: (a, ga, b, gb) => (ga === gb ? `ทั้งคู่อยู่กลุ่ม${FS.group[ga]} (${ga === 'East' ? '東四命' : '西四命'})` : `${a} กลุ่ม${FS.group[ga]} ${b} กลุ่ม${FS.group[gb]} (東四命 กับ 西四命)`),
}
