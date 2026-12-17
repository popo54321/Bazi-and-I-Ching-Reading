// The Thai words shared by the list sections. The English is in words.ts.
import type { ShelfWords } from './words.types.ts'

export const TH: ShelfWords = {
  all: 'ทั้งหมด',
  fillingTitle: 'กำลังเติมข้อมูล',
  fillingText: 'ส่วนนี้ยังเขียนไม่เสร็จ แวะมาดูใหม่เร็วๆ นี้',
  noMatch: 'ยังไม่มีรายการที่ตรงกับที่เลือก',
  showAll: 'ดูทั้งหมด',
  back: 'กลับไปที่รายการ',
  sources: 'ที่มาของข้อมูล',
  count: (n) => `ตอนนี้มี ${n} รายการ`,
  cowAlt: 'เจ้าวัวรอให้หน้านี้มีข้อมูล',
}
