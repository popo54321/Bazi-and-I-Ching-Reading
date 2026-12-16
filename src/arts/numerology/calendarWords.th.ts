// The Thai words of the numerology calendar. The English is in calendarWords.ts.
import type { NumerologyCalendarWords } from './calendarWords.types.ts'

export const TH: NumerologyCalendarWords = {
  you: 'คุณ',
  numerologyCalendar: 'ปฏิทินเลขศาสตร์',
  year: 'ปี',
  month: 'เดือน',
  isAUniversalYear: (year, cycleLabel, x, cycleLabel2) => `ปี ${year} เป็นเลขปีสากล ${cycleLabel} และเดือน${x}เป็นเลขเดือนสากล ${cycleLabel2} คือบรรยากาศที่ทุกคนรู้สึกร่วมกัน`,
  forLifePathPersonal: (name, label) => `สำหรับ${name} (เลขเส้นทางชีวิต ${label}) เลขปีส่วนตัว`,
  personalMonth: (x) => ` ${x} เลขเดือนส่วนตัว `,
  eachDayShowsIts: 'แต่ละวันแสดงเลขวันสากล (U) ซึ่งเหมือนกันทุกคน',
  theLargeNumberIs: (name) => `เลขตัวใหญ่คือเลขวันส่วนตัวของ${name} (เดือนเกิด + วันเกิด + วันที่นั้น แล้วลดเป็นเลขหลักเดียว) สีทองคือวันที่ตรงกับเลขเส้นทางชีวิต ขอบเขียวคือวันที่อยู่กลุ่มเลขเดียวกัน (1-5-7, 2-4-8 หรือ 3-6-9) ซึ่งทุกอย่างมักลื่นไหล ขอบแดงคือวันที่ตรงกับเลขบททดสอบตอนนี้ ซึ่งบทเรียนนั้นมักโผล่มา เลขศาสตร์ไม่มีวันร้ายจริง ๆ มีแต่วันที่เหมาะกับบางเรื่องมากกว่าเรื่องอื่น`,
  chooseAPersonIn: 'เลือกคนที่ด้านบนสุดของหน้า เพื่อดูเลขวันส่วนตัว',
  forEveryone: 'สำหรับทุกคน:',
  aGeneralMoodFor: (suits) => `บรรยากาศโดยรวมเหมาะกับ${suits}`,
  universalDay: (cycleLabel) => `เลขวันสากล ${cycleLabel}`,
  for: (name) => `สำหรับ${name}:`,
  goodForLessGood: (x, x2, x3) => ` ${x} เหมาะกับ${x2} ไม่ค่อยเหมาะกับ${x3}`,
  personalDay: (cycleLabel) => `เลขวันส่วนตัว ${cycleLabel}`,
  itPassesThroughThe: (master) => ` วันนี้ผ่านเลขมาสเตอร์ ${master} ทั้งญาณหยั่งรู้และความเครียดจึงสูงขึ้น`,
  thisDayCarriesYour: (single) => `วันนี้ตรงกับเลขเส้นทางชีวิตของคุณ (${single}) เป็นวันที่คุณเป็นตัวเองที่สุด และความพยายามมักได้ผล`,
  thisDayIsIn: 'วันนี้อยู่กลุ่มเลขเดียวกับเลขเส้นทางชีวิตของคุณ เรื่องต่าง ๆ จึงมักลื่นไหล',
  thisDayMatchesYour: (ch, x) => `วันนี้ตรงกับเลขบททดสอบตอนนี้ของคุณ (${ch}) ${x} ใจเย็นกับตัวเองไว้`,
}
