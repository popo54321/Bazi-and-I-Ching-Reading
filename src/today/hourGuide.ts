// What each art's hours are good for: a short key shown under each art on
// the Today page. The ratings in the bars are for the purpose chosen at the
// top; this key says what each kind of hour suits in general.
import type { Tr } from '../i18n/lang'
import type { ArtId } from '../calendar/gooddays/types'

export interface HourGuide {
  intro: Tr
  items: Tr[]
}

export const HOUR_GUIDE: Record<ArtId, HourGuide> = {
  bazi: {
    intro: {
      en: 'Each double hour has an hour god from the Yellow Path (黃道, lucky) or the Black Path (黑道, unlucky), and your own chart adds whether the hour’s element helps you.',
      th: 'แต่ละชั่วยามมีเทพประจำยาม ถ้าอยู่ฝั่งทางเหลือง (黃道) ถือว่าดี ถ้าอยู่ฝั่งทางดำ (黑道) ถือว่าไม่ดี แล้วดวงของคุณบอกเพิ่มว่าธาตุของยามนั้นหนุนคุณหรือไม่',
    },
    items: [
      { en: 'Yellow Path hours (青龍, 明堂, 金匱, 天德, 玉堂, 司命): starting things, signing, meetings, asking favours.', th: 'ยามทางเหลือง (青龍 明堂 金匱 天德 玉堂 司命): เริ่มงาน เซ็นสัญญา นัดพบ ขอความช่วยเหลือ' },
      { en: 'Black Path hours (天刑, 朱雀, 白虎, 天牢, 玄武, 勾陳): routine work only; avoid new starts.', th: 'ยามทางดำ (天刑 朱雀 白虎 天牢 玄武 勾陳): ทำงานประจำได้ อย่าเริ่มเรื่องใหม่' },
      { en: 'The hour that clashes the day (日破) is the worst hour of the day for anything important.', th: 'ยามที่ชงกับวัน (日破) เป็นยามที่แย่ที่สุดของวันสำหรับเรื่องสำคัญ' },
      { en: 'An hour of an element that is weak for you is a poor time for your own big moves.', th: 'ยามที่เป็นธาตุซึ่งไม่เป็นคุณกับดวงคุณ ไม่เหมาะกับการตัดสินใจเรื่องใหญ่ของตัวเอง' },
    ],
  },
  thai: {
    intro: {
      en: 'The day and the night are each cut into eight watches (ยามอัฐกาล) of one and a half hours, each ruled by a planet. A watch is good for what its planet rules, and better still when that planet sits in a lucky place of your ทักษา.',
      th: 'กลางวันและกลางคืนแบ่งเป็นแปดยาม (ยามอัฐกาล) ยามละชั่วโมงครึ่ง แต่ละยามมีดาวเจ้ายาม ยามไหนเหมาะกับเรื่องที่ดาวนั้นดูแล และจะดียิ่งขึ้นถ้าดาวนั้นอยู่ตำแหน่งดีในทักษาของคุณ',
    },
    items: [
      { en: 'Sun (อาทิตย์): dealing with bosses and officials, matters of rank.', th: 'อาทิตย์: ติดต่อเจ้านายหรือราชการ เรื่องยศตำแหน่ง' },
      { en: 'Moon (จันทร์): gentle requests, love, family, women’s matters.', th: 'จันทร์: ขอร้องอย่างนุ่มนวล ความรัก ครอบครัว' },
      { en: 'Mars (อังคาร): bold action, sport, competition; poor for making peace.', th: 'อังคาร: งานที่ต้องกล้าลงมือ กีฬา การแข่งขัน ไม่เหมาะกับการเจรจาสงบศึก' },
      { en: 'Mercury (พุธ): talking, trade, letters and contracts.', th: 'พุธ: การพูดคุย ค้าขาย เขียนจดหมาย ทำสัญญา' },
      { en: 'Jupiter (พฤหัสบดี): study, ceremonies, asking teachers and elders.', th: 'พฤหัสบดี: เรียน ทำพิธี ขอพรครูบาอาจารย์และผู้ใหญ่' },
      { en: 'Venus (ศุกร์): love, art, beauty, buying nice things, money.', th: 'ศุกร์: ความรัก ศิลปะ ความงาม ซื้อของดี เรื่องเงิน' },
      { en: 'Saturn (เสาร์): hard, slow work and endings; poor for celebrations.', th: 'เสาร์: งานหนักและงานที่ต้องอดทน งานปิดท้าย ไม่เหมาะกับงานฉลอง' },
      { en: 'Rahu (ราหู): secret or risky business; most people avoid it.', th: 'ราหู: เรื่องลับหรือเรื่องเสี่ยง คนส่วนใหญ่เลี่ยง' },
    ],
  },
  western: {
    intro: {
      en: 'Planetary hours: daylight and night are each cut into twelve equal hours from sunrise and sunset, and each hour belongs to a planet. Use the hour of the planet that rules what you want to do. Any hour is weaker while the Moon is void of course.',
      th: 'ชั่วโมงดาว: กลางวันและกลางคืนแบ่งเป็นสิบสองชั่วโมงเท่า ๆ กันนับจากเวลาพระอาทิตย์ขึ้นและตก แต่ละชั่วโมงมีดาวเจ้าชั่วโมง ให้เลือกชั่วโมงของดาวที่ดูแลเรื่องที่จะทำ ทุกชั่วโมงจะอ่อนลงเมื่อดวงจันทร์ว่างราศี (void of course)',
    },
    items: [
      { en: 'Sun: authority, job interviews, asking a boss, health.', th: 'อาทิตย์: เรื่องอำนาจ สัมภาษณ์งาน ขอเรื่องจากเจ้านาย สุขภาพ' },
      { en: 'Moon: home, family, travel, dealing with the public.', th: 'จันทร์: บ้าน ครอบครัว การเดินทาง งานที่ต้องเจอคนมาก' },
      { en: 'Mercury: writing, signing, trade, messages, study.', th: 'พุธ: เขียน เซ็นเอกสาร ค้าขาย ส่งข่าว เรียน' },
      { en: 'Venus: love, art, parties, beauty, buying luxuries.', th: 'ศุกร์: ความรัก ศิลปะ งานเลี้ยง ความงาม ซื้อของฟุ่มเฟือย' },
      { en: 'Mars: sport, bold or physical work; poor for talks and peace.', th: 'อังคาร: กีฬา งานใช้แรงหรืองานที่ต้องกล้า ไม่เหมาะกับการเจรจา' },
      { en: 'Jupiter: money, law, growth, asking favours, ceremonies.', th: 'พฤหัส: เงิน กฎหมาย การขยายกิจการ ขอความช่วยเหลือ พิธีการ' },
      { en: 'Saturn: discipline, property, long projects and endings; poor for new starts.', th: 'เสาร์: งานที่ต้องมีวินัย อสังหาริมทรัพย์ งานระยะยาว งานปิดท้าย ไม่เหมาะกับการเริ่มใหม่' },
    ],
  },
  ninestar: {
    intro: {
      en: 'Japanese almanacs time the day by the 六曜 (six-day cycle). Each of the six days has its own good and bad windows.',
      th: 'ปฏิทินญี่ปุ่นดูเวลาในวันจาก 六曜 (รอบหกวัน) แต่ละวันในรอบมีช่วงดีและช่วงไม่ดีของตัวเอง',
    },
    items: [
      { en: '大安: good all day; the favourite day for weddings, openings and moving.', th: '大安: ดีทั้งวัน เป็นวันยอดนิยมสำหรับแต่งงาน เปิดกิจการ และย้ายบ้าน' },
      { en: '先勝: good in the morning, poor in the afternoon; act early.', th: '先勝: ช่วงเช้าดี ช่วงบ่ายไม่ดี ควรลงมือแต่เช้า' },
      { en: '友引: good morning and evening, poor at noon; good for celebrations, avoided for funerals.', th: '友引: เช้าและเย็นดี เที่ยงไม่ดี เหมาะกับงานฉลอง เลี่ยงงานศพ' },
      { en: '先負: poor in the morning, fine in the afternoon; keep quiet and wait.', th: '先負: เช้าไม่ดี บ่ายใช้ได้ ควรอยู่นิ่ง ๆ และรอ' },
      { en: '赤口: only 11:00–13:00 is good; avoid fire, knives and quarrels.', th: '赤口: ดีแค่ช่วง 11:00–13:00 ระวังไฟ ของมีคม และการทะเลาะ' },
      { en: '仏滅: the least lucky day; avoid celebrations and new starts.', th: '仏滅: วันที่ไม่ดีที่สุด เลี่ยงงานฉลองและการเริ่มเรื่องใหม่' },
    ],
  },
  saju: {
    intro: {
      en: 'Korean almanacs rate the twelve double hours by the same Yellow and Black Path gods as the Chinese almanac (황도 and 흑도), counted by local solar time.',
      th: 'ปฏิทินเกาหลีให้คะแนนสิบสองชั่วยามด้วยเทพทางเหลืองและทางดำแบบเดียวกับปฏิทินจีน (황도 และ 흑도) แต่นับตามเวลาสุริยะท้องถิ่น',
    },
    items: [
      { en: '황도 hours (such as 옥당 玉堂, 청룡 青龍, 명당 明堂): good for starting, signing and meetings.', th: 'ยาม 황도 (เช่น 옥당 玉堂 청룡 青龍 명당 明堂): เริ่มงาน เซ็นสัญญา นัดพบ' },
      { en: '흑도 hours (such as 천형 天刑, 백호 白虎, 현무 玄武): routine work only.', th: 'ยาม 흑도 (เช่น 천형 天刑 백호 白虎 현무 玄武): ทำงานประจำได้เท่านั้น' },
    ],
  },
  numerology: {
    intro: {
      en: 'Numerology has no hours. The Personal Day number holds from midnight to midnight and says what the whole day suits.',
      th: 'เลขศาสตร์ไม่ได้แบ่งเป็นชั่วโมง เลขวันส่วนตัวใช้ตั้งแต่เที่ยงคืนถึงเที่ยงคืน และบอกว่าทั้งวันเหมาะกับอะไร',
    },
    items: [],
  },
  flyingstars: {
    intro: {
      en: 'Each double hour has a flying star. White stars and 9 are lucky; 2, 3, 5 and 7 are not. The hour that clashes the day, or your birth year, is avoided.',
      th: 'แต่ละชั่วยามมีดาวเหินประจำยาม ดาวขาวและดาว 9 เป็นมงคล ดาว 2 3 5 และ 7 ไม่ดี ยามที่ชงกับวันหรือชงกับปีเกิดของคุณควรเลี่ยง',
    },
    items: [
      { en: '1 一白: career, new contacts, romance.', th: '1 一白: การงาน คนรู้จักใหม่ ความรัก' },
      { en: '4 四綠: study, exams, writing; gentle romance.', th: '4 四綠: การเรียน สอบ งานเขียน ความรักแบบนุ่มนวล' },
      { en: '6 六白: authority, bosses, official business.', th: '6 六白: อำนาจ เจ้านาย งานราชการ' },
      { en: '8 八白: money, property, steady gain.', th: '8 八白: เงิน อสังหาริมทรัพย์ รายได้มั่นคง' },
      { en: '9 九紫: celebrations, fame, the luckiest star of this period.', th: '9 九紫: งานฉลอง ชื่อเสียง ดาวที่ดีที่สุดในยุคนี้' },
      { en: '2 二黑 sickness, 3 三碧 quarrels, 5 五黃 misfortune, 7 七赤 loss and theft: avoid starting anything.', th: '2 二黑 เจ็บป่วย 3 三碧 ทะเลาะ 5 五黃 เคราะห์ร้าย 7 七赤 สูญเสียและโจรภัย: อย่าเริ่มเรื่องใดๆ' },
    ],
  },
  ziwei: {
    intro: {
      en: 'Each double hour’s stem sends four transformations into your Zi Wei chart. What matters is whether they land on the palace that rules what you want to do.',
      th: 'ก้านฟ้าของแต่ละชั่วยามส่งดาวแปรสี่ดวงเข้าดวงจื่อเวยของคุณ ที่สำคัญคือดาวเหล่านี้ตกลงที่ตำหนักซึ่งดูแลเรื่องที่คุณจะทำหรือไม่',
    },
    items: [
      { en: '化祿: money and ease; good for deals and requests.', th: '化祿: เงินและความราบรื่น เหมาะกับการตกลงธุรกิจและการขอ' },
      { en: '化權: power; good for decisions and taking charge.', th: '化權: อำนาจ เหมาะกับการตัดสินใจและการคุมงาน' },
      { en: '化科: good name; good for exams, interviews and paperwork.', th: '化科: ชื่อเสียง เหมาะกับการสอบ สัมภาษณ์ และงานเอกสาร' },
      { en: '化忌: trouble and delay; avoid starting the matter in that hour.', th: '化忌: อุปสรรคและความล่าช้า อย่าเริ่มเรื่องนั้นในยามนี้' },
    ],
  },
  vedic: {
    intro: {
      en: 'Hindu almanacs cut daylight and night into eight choghadiya each, and mark Rahu Kalam and other bad periods. Abhijit, around local noon, is good for almost anything.',
      th: 'ปฏิทินฮินดูแบ่งกลางวันและกลางคืนเป็นแปดโชฆฑิยะ (choghadiya) และบอกช่วงราหูกาลกับช่วงไม่ดีอื่น ๆ ส่วนอภิชิต (Abhijit) ราวเที่ยงวันท้องถิ่น ดีกับแทบทุกเรื่อง',
    },
    items: [
      { en: 'Amrit (nectar): good for everything.', th: 'Amrit (น้ำอมฤต): ดีทุกเรื่อง' },
      { en: 'Shubh (auspicious): weddings, ceremonies, starting good work.', th: 'Shubh (มงคล): แต่งงาน ทำพิธี เริ่มงานดี' },
      { en: 'Labh (gain): business, buying, study.', th: 'Labh (ได้ผลกำไร): ธุรกิจ ซื้อของ การเรียน' },
      { en: 'Char (moving): travel and anything on the move.', th: 'Char (เคลื่อนไหว): เดินทางและงานที่ต้องเคลื่อนที่' },
      { en: 'Udveg (unease), Rog (illness), Kaal (loss): avoid new starts.', th: 'Udveg (กังวล) Rog (เจ็บป่วย) Kaal (สูญเสีย): อย่าเริ่มเรื่องใหม่' },
      { en: 'Rahu Kalam, Yamaganda and Gulika: avoid starting anything important.', th: 'ราหูกาล ยมคัณฑะ และคุลิกะ: อย่าเริ่มเรื่องสำคัญ' },
    ],
  },
}
