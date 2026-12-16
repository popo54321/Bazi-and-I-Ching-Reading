// The Thai words of the Charms page. The English is in words.ts.
import type { CharmsWords } from './words.types.ts'

export const TH: CharmsWords = {
  title: 'เครื่องราง',
  intro: 'หินมงคลและอัญมณี แต่ละชนิดเชื่อกันว่าช่วยเรื่องอะไร ใส่อย่างไร ดูแลอย่างไร แล้วลองร้อยกำไลมงคลของตัวเองจากหินที่เหมาะกับคุณ',
  notice: 'อ่านเพื่อความสนุกและความเชื่อ ยังไม่มีหลักฐานว่าหินชนิดไหนเปลี่ยนโชคหรือสุขภาพได้จริง',
  cowAlt: 'เจ้าวัวอวดกำไลลูกปัด',
  stones: 'หินมงคล',
  maker: 'ร้อยกำไล',
  forWhat: 'เสริมเรื่อง',
  colour: 'สี',
  wish: { love: 'ความรัก', money: 'การเงิน', work: 'การงาน', health: 'สุขภาพ', calm: 'ใจสงบ', protection: 'คุ้มครอง', study: 'การเรียน', luck: 'โชคลาภ' },
  colours: { pink: 'ชมพู', red: 'แดง', orange: 'ส้ม', yellow: 'เหลือง', green: 'เขียว', blue: 'น้ำเงิน', purple: 'ม่วง', white: 'ขาว', black: 'ดำ', brown: 'น้ำตาล', clear: 'ใส' },
  saidToHelp: 'เชื่อกันว่าช่วยเรื่องอะไร',
  whatItIs: 'หินนี้คืออะไร',
  howToWear: 'ใส่อย่างไร',
  care: 'ดูแลอย่างไร',
  watchOut: 'ระวัง',
  makerIntro: 'เลือกว่าอยากเสริมเรื่องอะไร และชอบสีไหน แล้วเจ้าวัวจะเลือกหินที่เข้ากันให้',
  pickFirst: 'เลือกเรื่องที่อยากเสริมหรือสีที่ชอบก่อน แล้วจะเห็นหินที่เข้ากัน',
  fitStones: 'หินที่เข้ากัน',
  noFit: 'ตอนนี้ยังไม่มีหินในรายการที่ตรงกับที่เลือก',
  recipes: 'วิธีร้อย',
  beads: (n) => `${n} เม็ด`,
  steps: 'วิธีทำ',
}
