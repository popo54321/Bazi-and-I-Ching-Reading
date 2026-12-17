// "Update history" in App and updates: what changed in the live app, newest first.
// Add an entry at the top for every change people will notice (HANDOVER "App and updates").

export interface ChangeEntry {
  /** The day it went live, as YYYY-MM-DD. */
  date: string
  en: { title: string; notes: string[] }
  th: { title: string; notes: string[] }
}

export const CHANGELOG: ChangeEntry[] = [
  {
    date: '2026-12-17',
    en: {
      title: 'A real Android app',
      notes: [
        'The Android app is now a real app: no browser bar at the top, and it works with no connection from the first time you open it.',
        'It downloads new versions in the background and switches over by itself, so most updates need no new install.',
        'Printing (Print my year) and saving files now work in the Android app too.',
        'Had the old Android app? Move your saved people once: Download all in the old app, then Load from file in the new one.',
      ],
    },
    th: {
      title: 'แอป Android ตัวจริง',
      notes: [
        'แอป Android เป็นแอปจริงแล้ว ไม่มีแถบเบราว์เซอร์ด้านบน และใช้ได้แม้ไม่มีเน็ตตั้งแต่เปิดครั้งแรก',
        'แอปดาวน์โหลดรุ่นใหม่ไว้เบื้องหลังแล้วเปลี่ยนให้เอง อัปเดตส่วนใหญ่จึงไม่ต้องติดตั้งใหม่',
        'สั่งพิมพ์ (พิมพ์ทั้งปี) และบันทึกไฟล์ในแอป Android ได้แล้ว',
        'เคยลงแอป Android ตัวเก่า? ย้ายรายชื่อคนที่บันทึกไว้ครั้งเดียว: กดดาวน์โหลดทั้งหมดในแอปตัวเก่า แล้วกดโหลดจากไฟล์ในแอปตัวใหม่',
      ],
    },
  },
  {
    date: '2026-12-17',
    en: {
      title: 'Getting the app is easier to find',
      notes: [
        'A new “App and updates” card at the bottom of the home page, on every phone and computer.',
        'It has the Android download, the Android download page and the iPhone web app, with the steps for each.',
        'It also shows which version you have, checks for a new one and lists what changed.',
      ],
    },
    th: {
      title: 'หาที่ดาวน์โหลดแอปง่ายขึ้น',
      notes: [
        'มีการ์ด “แอปและการอัปเดต” ใหม่ ท้ายหน้าแรก เห็นได้ทั้งในมือถือและคอมพิวเตอร์',
        'ในการ์ดมีปุ่มดาวน์โหลดแอป Android หน้าดาวน์โหลด Android และลิงก์เว็บแอปสำหรับ iPhone พร้อมวิธีติดตั้งแต่ละแบบ',
        'บอกด้วยว่าตอนนี้ใช้รุ่นไหน กดเช็กรุ่นใหม่ได้ และดูได้ว่าแต่ละรุ่นเปลี่ยนอะไร',
      ],
    },
  },
  {
    date: '2026-12-17',
    en: {
      title: 'Calendar weeks start on Sunday',
      notes: ['Every calendar now starts the week on Sunday.', 'Each art’s calendar has Previous and Next month buttons.'],
    },
    th: {
      title: 'ปฏิทินเริ่มสัปดาห์วันอาทิตย์',
      notes: ['ปฏิทินทุกหน้าเริ่มสัปดาห์ที่วันอาทิตย์แล้ว', 'ปฏิทินของแต่ละศาสตร์มีปุ่มเดือนก่อนและเดือนถัดไป'],
    },
  },
  {
    date: '2026-12-17',
    en: {
      title: 'Holy Moo is the live app',
      notes: [
        'The new name, the cow and the cream, pink and gold look replace Destiny Atlas.',
        'Places to pray has 133 places, with what people ask for at each one.',
        'Buttons inside every art now look the same as the rest of the app.',
      ],
    },
    th: {
      title: 'Holy Moo เปิดใช้จริงแล้ว',
      notes: [
        'ชื่อใหม่ น้องวัว และหน้าตาโทนครีม ชมพู ทอง มาแทน Destiny Atlas',
        'ที่ขอพรมีครบ 133 แห่ง บอกว่าแต่ละที่คนนิยมไปขอเรื่องอะไร',
        'ปุ่มในหน้าของทุกศาสตร์หน้าตาเหมือนส่วนอื่นของแอปแล้ว',
      ],
    },
  },
  {
    date: '2026-12-17',
    en: {
      title: 'Your year in plain words',
      notes: [
        'The Calendar has a month grid with a word, a tip and a warning mark for each day.',
        'Readings has a guide to the colours, directions and places that help you.',
        'Year ahead has “Print my year”, to print the year or save it as a PDF.',
      ],
    },
    th: {
      title: 'ดวงทั้งปีแบบอ่านง่าย',
      notes: [
        'หน้าปฏิทินมีตารางรายเดือน บอกคำสั้น ๆ คำแนะนำ และเครื่องหมายเตือนของแต่ละวัน',
        'หน้าอ่านดวงมีคู่มือสี ทิศ และสถานที่ที่ช่วยเสริมดวง',
        'หน้าปีข้างหน้ามีปุ่ม “พิมพ์ทั้งปี” สั่งพิมพ์หรือบันทึกเป็น PDF ได้',
      ],
    },
  },
]
