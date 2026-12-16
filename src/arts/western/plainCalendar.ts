// Plain words for the Western calendar's day cells and day detail (ROADMAP 8e):
// the mood the Moon's sign gives a day, as a short word for the cell and a line
// for the detail. The sign names and degrees stay as small notes or under "Details".
import type { Lang } from '../../i18n/lang.ts'
import type { Sign } from '../../astro/ephemeris.ts'

export interface WesternCalendarWords {
  art: string
  mood: Record<Sign, { short: string; text: string }>
  moodLine: (text: string) => string
  backwards: string
  forwards: string
}

const EN: WesternCalendarWords = {
  art: 'Western astrology',
  mood: {
    Aries: { short: 'Act fast', text: 'quick starts, sport and bold moves; tempers run short' },
    Taurus: { short: 'Slow and comfy', text: 'good food, money matters and anything that needs patience' },
    Gemini: { short: 'Talk, learn', text: 'messages, meetings, short trips and learning something new' },
    Cancer: { short: 'Home, family', text: 'home, family and looking after people; feelings run high' },
    Leo: { short: 'Shine, play', text: 'showing your work, parties, dates and creative play' },
    Virgo: { short: 'Tidy, fix', text: 'sorting, cleaning, health checks and careful detailed work' },
    Libra: { short: 'People, deals', text: 'meetings, making peace, partnerships and beauty' },
    Scorpio: { short: 'Dig deep', text: 'research, private talks and getting to the bottom of things' },
    Sagittarius: { short: 'Explore', text: 'travel, study, big plans and saying what you think' },
    Capricorn: { short: 'Hard work', text: 'serious work, plans and dealing with people in charge' },
    Aquarius: { short: 'Friends, ideas', text: 'friends, groups, new ideas and trying something different' },
    Pisces: { short: 'Rest, dream', text: 'rest, art, music, kindness and quiet time alone' },
  },
  moodLine: (t) => `A day for ${t}.`,
  backwards: 'goes backwards',
  forwards: 'moves forward',
}

const TH: WesternCalendarWords = {
  art: 'โหราศาสตร์ตะวันตก',
  mood: {
    Aries: { short: 'ลงมือเร็ว', text: 'เริ่มอะไรเร็วๆ เล่นกีฬา และกล้าลงมือ แต่คนจะใจร้อนง่าย' },
    Taurus: { short: 'ช้าๆ สบายๆ', text: 'กินของอร่อย เรื่องเงิน และงานที่ต้องใจเย็น' },
    Gemini: { short: 'คุย เรียนรู้', text: 'ส่งข่าว นัดคุย เดินทางใกล้ๆ และเรียนเรื่องใหม่' },
    Cancer: { short: 'บ้าน ครอบครัว', text: 'เรื่องบ้าน ครอบครัว และดูแลคนอื่น อารมณ์จะอ่อนไหวกว่าปกติ' },
    Leo: { short: 'โชว์ สนุก', text: 'โชว์ผลงาน งานปาร์ตี้ ออกเดต และงานสร้างสรรค์' },
    Virgo: { short: 'จัดระเบียบ', text: 'จัดของ ทำความสะอาด ตรวจสุขภาพ และงานละเอียด' },
    Libra: { short: 'พบปะ เจรจา', text: 'นัดพบ ปรับความเข้าใจ หาหุ้นส่วน และเรื่องความงาม' },
    Scorpio: { short: 'เจาะลึก', text: 'ค้นคว้า คุยเรื่องส่วนตัว และหาความจริงให้ถึงต้นตอ' },
    Sagittarius: { short: 'ออกไปเปิดโลก', text: 'เดินทาง เรียน วางแผนใหญ่ และพูดสิ่งที่คิด' },
    Capricorn: { short: 'ทำงานจริงจัง', text: 'งานจริงจัง วางแผน และติดต่อผู้ใหญ่' },
    Aquarius: { short: 'เพื่อน ไอเดีย', text: 'เพื่อน งานกลุ่ม ไอเดียใหม่ และลองอะไรที่ต่างไปจากเดิม' },
    Pisces: { short: 'พัก ฝัน', text: 'พักผ่อน ศิลปะ ดนตรี ทำดีกับคนอื่น และอยู่เงียบๆ คนเดียว' },
  },
  moodLine: (t) => `วันนี้เหมาะกับ${t}`,
  backwards: 'เดินถอยหลัง',
  forwards: 'เดินหน้า',
}

export const WESTERN_CAL: Record<Lang, WesternCalendarWords> = { en: EN, th: TH }
