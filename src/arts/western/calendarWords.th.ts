// The Thai words of the Western astrology calendar. The English is in calendarWords.ts.
import type { WesternCalendarWords } from './calendarWords.types.ts'

export const TH: WesternCalendarWords = {
  westernAstrologyCalendar: 'ปฏิทินโหราศาสตร์ตะวันตก',
  year: 'ปี',
  month: 'เดือน',
  thisCalendarCovers1700: 'ปฏิทินนี้ครอบคลุมปี 1700 ถึง 2200',
  timesAreInThis: 'เวลาทั้งหมดเป็นเวลาตามเขตเวลาของเครื่องนี้ แต่ละวันบอกราศีของดาวจันทร์ตอนเที่ยง ข้างขึ้นข้างแรม ดาวที่ย้ายราศี และดาวที่เริ่มเดินถอยหลังหรือกลับมาเดินหน้า',
  retrogradePeriodsIn: (year) => `ช่วงดาวเดินถอยหลังในปี ${year}`,
  whenAPlanetSeems: 'เมื่อดาวดูเหมือนเดินถอยหลัง เรื่องที่ดาวนั้นดูแลจะช้าลงและวนกลับมาให้ทบทวน ที่รู้จักกันมากที่สุดคือดาวพุธเดินถอยหลัง ช่วงนั้นให้ตรวจข้อความ การเดินทาง และสัญญาให้ดีอีกรอบ',
  to: 'ถึง',
  moonIn: 'ดาวจันทร์อยู่',
  atNoon: 'ตอนเที่ยง',
  text: 'สว่าง ',
  noExactSlowPlanet: 'วันนี้ไม่มีดาวเคลื่อนช้าดวงไหนทำมุมตรงกับดวงของคุณ',
  planetaryHours: 'ชั่วโมงดาว',
  planetsAtNoon: 'ตำแหน่งดาวตอนเที่ยง',
}
