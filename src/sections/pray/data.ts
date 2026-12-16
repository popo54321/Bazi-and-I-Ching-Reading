// The temples and shrines: Thailand first, then the rest of Asia. Each needs its
// sources. Add an entry only when the facts are checked.
import type { Place } from './types.ts'

export const PLACES: readonly Place[] = [
  {
    id: 'erawan-shrine',
    names: { en: 'Erawan Shrine', th: 'ศาลท้าวมหาพรหม โรงแรมเอราวัณ' },
    kind: 'hindu-shrine',
    country: 'thailand',
    region: { en: 'Ratchaprasong, Bangkok', th: 'แยกราชประสงค์ กรุงเทพฯ' },
    at: { lat: 13.7443, lng: 100.5404 },
    deity: { en: 'Phra Phrom, the Thai form of the Hindu god Brahma, with four faces', th: 'ท้าวมหาพรหม (พระพรหม) มีสี่หน้า' },
    askFor: ['work', 'money', 'love', 'luck'],
    why: {
      en: 'The shrine went up in 1956 while the Erawan Hotel was being built, after accidents on the site. It became one of the busiest shrines in Bangkok, and people come to ask for almost anything.',
      th: 'ตั้งขึ้นในปี พ.ศ. 2499 ตอนสร้างโรงแรมเอราวัณ หลังเกิดอุบัติเหตุในที่ก่อสร้างหลายครั้ง ปัจจุบันเป็นศาลที่คนไปไหว้มากที่สุดแห่งหนึ่งในกรุงเทพฯ ขอได้แทบทุกเรื่อง',
    },
    howToPray: [
      { en: 'Buy a set of incense, a candle and flowers at the stall by the gate.', th: 'ซื้อชุดธูปเทียนดอกไม้ที่ซุ้มข้างประตู' },
      { en: 'Walk round the shrine clockwise and pray at each of the four faces.', th: 'เดินวนตามเข็มนาฬิกา ไหว้ให้ครบทั้งสี่หน้า' },
      { en: 'Say your name, what you ask for, and what you will give back if the wish comes true.', th: 'บอกชื่อ เรื่องที่ขอ และสิ่งที่จะแก้บนถ้าสมหวัง' },
    ],
    offerings: [
      { en: 'Garlands of marigolds or jasmine.', th: 'พวงมาลัยดาวเรืองหรือมะลิ' },
      { en: 'Small wooden elephants.', th: 'ช้างไม้' },
      { en: 'When a wish comes true, people pay the shrine’s Thai dancers to dance as thanks.', th: 'ถ้าสมหวัง คนนิยมจ้างนางรำที่ศาลรำแก้บน' },
    ],
    visitNote: {
      en: 'Open every day from early morning until late evening. Check the hours before you go, and dress politely.',
      th: 'เปิดทุกวันตั้งแต่เช้าตรู่ถึงค่ำ ควรเช็กเวลาก่อนไป และแต่งกายสุภาพ',
    },
    sources: [
      { title: 'Erawan Shrine', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Erawan_Shrine' },
      { title: 'Thao Maha Phrom Shrine (Erawan Shrine)', by: 'Tourism Authority of Thailand' },
    ],
  },
]
