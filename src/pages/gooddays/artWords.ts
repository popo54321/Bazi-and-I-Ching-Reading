// What each art weighs when it picks a day: everyday words first, then the art's own terms.
import type { ArtId } from '../../arts/types.ts'
import type { Lang, Tr } from '../../i18n/lang.ts'

/** What each art weighs, in everyday words, shown under the art buttons. */
export const ART_PLAIN: Record<ArtId, Tr> = {
  bazi: {
    en: 'Looks each day up in the Chinese almanac: what it says the day is good and bad for, and whether the day and its hours are lucky. With your birth details it also checks whether the day suits you or clashes with you. Days that clash with you, or that the almanac rules out, are marked Avoid.',
    th: 'เปิดปฏิทินจีนดูทีละวัน ว่าวันนั้นเหมาะหรือไม่เหมาะกับอะไร และวันกับยามนั้นดีหรือไม่ ถ้ามีข้อมูลเกิด จะดูด้วยว่าวันนั้นเข้ากับคุณหรือขัดกับคุณ วันที่ขัดกับคุณหรือวันที่ปฏิทินห้ามไว้จะขึ้นว่าควรเลี่ยง',
  },
  thai: {
    en: 'Uses Thai custom: this year’s lucky and unlucky weekdays, lucky and unlucky days of the lunar month, Buddhist holy days, and old rules such as no wedding on a Wednesday. With your birth details it checks which weekdays are good or bad for someone born on your day. The best time is the most fitting block of an hour and a half.',
    th: 'ใช้ตำราไทย ดูวันดีวันร้ายประจำปีนี้ ค่ำดีค่ำร้าย วันพระ และธรรมเนียมอย่างห้ามแต่งงานวันพุธ ถ้ามีข้อมูลเกิด จะดูว่าวันไหนดีหรือร้ายกับคนที่เกิดวันเดียวกับคุณ เวลาดีที่สุดคือช่วงชั่วโมงครึ่งที่เหมาะที่สุด',
  },
  western: {
    en: 'Western astrology for choosing a time: which sign the Moon is in and whether it is growing or shrinking, times when the Moon is idle, planets that seem to move backwards, eclipses, and how the day’s planets meet your birth chart. The best time is a planet’s hour that suits what you plan.',
    th: 'ใช้โหราศาสตร์ตะวันตกหาเวลา ดูว่าดวงจันทร์อยู่ราศีไหน ข้างขึ้นหรือข้างแรม ช่วงที่ดวงจันทร์ไม่ทำมุมกับดาวใด ดาวที่ดูเหมือนเดินถอยหลัง คราส และดาววันนั้นส่งผลกับดวงเกิดของคุณอย่างไร เวลาดีที่สุดคือชั่วโมงของดาวที่เข้ากับเรื่องที่จะทำ',
  },
  ninestar: {
    en: 'The Japanese almanac: the six-day cycle of lucky and unlucky days printed on Japanese calendars, and its special lucky days and days to avoid. With your birth details it also checks how the day’s energy meets yours and which directions are lucky for you.',
    th: 'ใช้ปฏิทินญี่ปุ่น ดูรอบหกวันที่พิมพ์ไว้ในปฏิทินญี่ปุ่น วันดีพิเศษ และวันที่ควรเลี่ยง ถ้ามีข้อมูลเกิด จะดูว่าพลังของวันเข้ากับคุณไหม และทิศไหนดีกับคุณ',
  },
  saju: {
    en: 'The Korean almanac: days free of the wandering spirit (the classic moving days), the 12-day cycle of what each day is good for, clashes with your birth day and year, leap-month customs, your three hard years and Korean holidays.',
    th: 'ใช้ปฏิทินเกาหลี ดูวันที่ผีเร่ร่อนไม่อยู่ (วันย้ายบ้านตามธรรมเนียม) รอบสิบสองวันว่าแต่ละวันเหมาะกับอะไร วันที่ขัดกับวันเกิดและปีเกิดของคุณ ธรรมเนียมเดือนแทรก สามปีเคราะห์ของคุณ และวันหยุดเกาหลี',
  },
  numerology: {
    en: 'Adds up the date and your birth date to give your number for the day, and checks it against what you plan (1 starts, 2 partnerships, 3 launches, 4 contracts and steady work, 5 travel and change, 6 home, marriage and moving, 7 study and healing, 8 money and business, 9 endings). Everyone’s number for the day counts for half. Numerology has no hours.',
    th: 'บวกเลขวันที่กับวันเกิดของคุณเป็นเลขประจำวันของคุณ แล้วเทียบกับเรื่องที่จะทำ (1 เริ่มต้น 2 หุ้นส่วนและคู่ 3 เปิดตัว 4 สัญญาและงานที่ต้องสม่ำเสมอ 5 เดินทางและเปลี่ยนแปลง 6 บ้าน แต่งงาน และย้ายบ้าน 7 เรียนและรักษาตัว 8 เงินและธุรกิจ 9 ปิดเรื่องเก่า) เลขประจำวันของทุกคนนับครึ่งเดียว ศาสตร์ตัวเลขไม่แบ่งชั่วโมง',
  },
  flyingstars: {
    en: 'Feng shui day choosing: the day’s star, the 12-day cycle, days that clash with the year or month, and the directions with bad stars this year and month, which matter most when you move or build.',
    th: 'เลือกวันแบบฮวงจุ้ย ดูดาวประจำวัน รอบสิบสองวัน วันที่ขัดกับปีหรือเดือน และทิศที่มีดาวร้ายในปีนี้และเดือนนี้ ซึ่งสำคัญที่สุดตอนย้ายบ้านหรือก่อสร้าง',
  },
  ziwei: {
    en: 'Zi Wei: which part of your birth chart the day falls on, and whether the day brings gain or an obstacle to the part that rules what you plan. Then it finds the two-hour block that helps that part most. Needs a birth time.',
    th: 'จื่อเวย: ดูว่าวันนั้นตกที่เรื่องไหนในดวงเกิดของคุณ และนำโชคลาภหรืออุปสรรคมาที่เรื่องที่จะทำหรือไม่ แล้วหาช่วงสองชั่วโมงที่หนุนเรื่องนั้นที่สุด ต้องมีเวลาเกิด',
  },
  vedic: {
    en: 'Hindu almanac timing: the day of the moon, the star group the Moon is in, the weekday, lucky and unlucky pairings of Sun and Moon, how the Moon stands to your birth Moon, and the seasons when weddings and house-warmings wait. It picks a time clear of the day’s unlucky stretches.',
    th: 'ใช้ปฏิทินฮินดูหาเวลา ดูข้างขึ้นข้างแรม กลุ่มดาวที่ดวงจันทร์อยู่ วันในสัปดาห์ ดวงอาทิตย์กับดวงจันทร์จับคู่ดีหรือร้าย ดวงจันทร์วันนั้นกับดวงจันทร์ตอนเกิดของคุณ และฤดูที่งานแต่งกับขึ้นบ้านใหม่ต้องรอ แล้วเลือกเวลาที่พ้นช่วงร้ายประจำวัน',
  },
}

/** What each art weighs in its own terms, under "Details" below the plain words. */
const ART_METHOD: Record<ArtId, string> = {
  bazi: 'Ranks each day by the Chinese almanac (suitable and unsuitable activities, Yellow and Black Path gods, the 12 Officers, the 28 Mansions) and, with a chart, by your useful elements and clashes with your own pillars. Days that clash your day branch, or that the almanac rules out, are marked Avoid.',
  thai: 'Uses this Thai year’s กาลโยค weekdays (วันธงชัย victory day, วันอธิบดี lordship day, วันอุบาทว์ misfortune day, วันโลกาวินาศ ruin day), the textbook lunar-day rules, your ทักษา weekday roles (your own วันกาลกิณี, misfortune weekday, is ruled out), วันพระ (Buddhist holy days) and other customs, and the Moon’s ฤกษ์ (lunar mansion group). The best time is the most fitting ยามอัฐกาล watch.',
  western: 'Electional astrology: the Moon’s sign and phase for the purpose, the Moon void of course (after its last aspect before it changes sign), Mercury, Venus and Mars retrograde, eclipses, and the day’s aspects to your natal Sun, Moon and Ascendant. The best time is a suitable planetary hour while the Moon is not void.',
  ninestar: 'The Japanese almanac: 六曜 (rokuyō; 大安 taian is best, 仏滅 butsumetsu is avoided, 友引 tomobiki suits weddings but never funerals), 天赦日 (heaven’s pardon), 一粒万倍日 (one grain, ten thousand fold), 不成就日 (days of no success), 三隣亡 (bad for building), the tiger and snake days, and the day’s Nine Star Ki against your main star and lucky directions.',
  saju: 'The Korean almanac: 손 없는 날 (days with no wandering spirit, the classic moving days), the 12직 day officers’ good-for and avoid lists, the day’s clash (충) with your day and year branches, leap-month (윤달) customs, your 삼재 (three-disaster) years and Korean holidays.',
  numerology: 'Your Personal Day number against the purpose (1 starts, 2 partnerships, 3 launches, 4 contracts and steady work, 5 travel and change, 6 home, marriage and moving, 7 study and healing, 8 money and business, 9 endings), then the Universal Day, with your Personal Year and Month as background. Numerology has no hour of the day.',
  flyingstars: 'Feng shui day choosing: the daily flying star, the day officer, the year and month breakers, and the directions held by 五黃 (Five Yellow), 二黑 (Two Black), 三煞 (Three Killings) and the breakers this year and month, which matter most when moving and building.',
  ziwei: 'Zi Wei Dou Shu: the palace the day falls in (流日) and the day stem’s 四化 (four transformations) against the palace that governs the purpose, then the double hour (流時) that lights that palace best. Needs a birth time.',
  vedic: 'Hindu muhurta: tithi (lunar day), a nakshatra suited to the activity, weekday, yoga and karana (avoiding Vishti, also called Bhadra), Tara Bala and Chandra Bala for your birth Moon, season bars on weddings and house-warming, and a time window clear of Rahu Kalam.',
}

/** ART_METHOD in Thai. */
const ART_METHOD_TH: Record<ArtId, string> = {
  bazi: 'จัดอันดับแต่ละวันตามปฏิทินจีน (สิ่งที่ควรทำและควรเลี่ยง เทพทางเหลืองและทางดำ เจ้าวันสิบสองตัว และดาวฤกษ์ 28 กลุ่ม) ถ้ามีดวง จะดูธาตุที่ให้คุณและการชงกับเสาในดวงของคุณด้วย วันที่ชงกิ่งวันของคุณ หรือวันที่ปฏิทินห้ามไว้ จะขึ้นว่าควรเลี่ยง',
  thai: 'ใช้วันกาลโยคของปีนี้ (วันธงชัย วันอธิบดี วันอุบาทว์ วันโลกาวินาศ) หลักดิถีตามตำราพื้นฐาน ทักษาประจำวันเกิดของคุณ (ตัดวันกาลกิณีของคุณออก) วันพระและธรรมเนียมอื่น ๆ และฤกษ์ของดวงจันทร์ เวลาดีที่สุดคือยามอัฐกาลที่เหมาะที่สุด',
  western: 'ใช้หลักเลือกฤกษ์ของโหราศาสตร์ตะวันตก ดูราศีและข้างขึ้นข้างแรมของดวงจันทร์ให้เข้ากับเรื่องที่จะทำ ช่วงดวงจันทร์ว่าง (หลังดวงจันทร์ทำมุมกับดาวครั้งสุดท้ายก่อนย้ายราศี) ดาวพุธ ดาวศุกร์ และดาวอังคารถอยหลัง สุริยุปราคาและจันทรุปราคา และมุมที่ดาววันนั้นทำกับดวงอาทิตย์ ดวงจันทร์ และลัคนาในดวงเกิดของคุณ เวลาดีที่สุดคือชั่วโมงดาวที่เหมาะ ในช่วงที่ดวงจันทร์ไม่ว่าง',
  ninestar: 'ใช้ปฏิทินญี่ปุ่น: 六曜 (大安 ดีที่สุด 仏滅 ควรเลี่ยง 友引 เหมาะกับงานแต่งแต่ห้ามงานศพ) 天赦日 (วันที่ฟ้าอภัยโทษ) 一粒万倍日 (วันเมล็ดเดียวงอกหมื่นเท่า) 不成就日 (วันทำอะไรไม่สำเร็จ) 三隣亡 (ไม่ดีกับการก่อสร้าง) วันเสือและวันงู และดาวเก้าดวงประจำวันเทียบกับดาวหลักและทิศมงคลของคุณ',
  saju: 'ใช้ปฏิทินเกาหลี: 손 없는 날 (วันที่ไม่มีวิญญาณเร่ร่อน วันย้ายบ้านตามธรรมเนียม) รายการควรทำและควรเลี่ยงของเจ้าวัน 12직 วันที่ชง (충) กับกิ่งวันและกิ่งปีเกิดของคุณ ธรรมเนียมเดือนอธิกมาส (윤달) ปี 삼재 (ปีเคราะห์สามภัย) ของคุณ และวันหยุดเกาหลี',
  numerology: 'ดูเลขวันส่วนตัวของคุณเทียบกับเรื่องที่จะทำ (1 เริ่มต้น 2 หุ้นส่วนและคู่ 3 เปิดตัว 4 สัญญาและงานที่ต้องสม่ำเสมอ 5 เดินทางและเปลี่ยนแปลง 6 บ้าน แต่งงาน และย้ายบ้าน 7 เรียนและรักษาตัว 8 เงินและธุรกิจ 9 ปิดฉากเรื่องเก่า) แล้วดูเลขวันสากล โดยมีเลขปีและเลขเดือนส่วนตัวเป็นพื้นหลัง เลขศาสตร์ไม่แบ่งชั่วโมงของวัน',
  flyingstars: 'เลือกวันแบบฮวงจุ้ย: ดาวเหินประจำวัน เจ้าวัน วันปะทะปีและปะทะเดือน และทิศที่ 五黃 (ห้าเหลือง) 二黑 (สองดำ) 三煞 (สามสังหาร) และทิศปะทะของปีกับเดือนนี้อยู่ ซึ่งสำคัญที่สุดเวลาย้ายบ้านและก่อสร้าง',
  ziwei: 'จื่อเวยโต้วซู่: ดูตำหนักที่วันนั้นตกอยู่ (流日) และ 四化 ของก้านวัน เทียบกับตำหนักที่ดูแลเรื่องนั้น แล้วหายาม (流時) ที่ส่องตำหนักนั้นได้ดีที่สุด ต้องมีเวลาเกิด',
  vedic: 'มุหูรตะแบบฮินดู: ดิถี (วันทางจันทรคติ) นักษัตรที่เหมาะกับเรื่องนั้น วันในสัปดาห์ โยคะและกรณะ (เลี่ยงวิษฏิ หรือภัทรา) ตาราพละและจันทรพละเทียบกับดวงจันทร์ตอนเกิดของคุณ ช่วงฤดูที่ห้ามแต่งงานและขึ้นบ้านใหม่ และช่วงเวลาที่พ้นราหูกาล',
}
export const artMethod = (a: ArtId, lang: Lang) => (lang === 'th' ? ART_METHOD_TH[a] : ART_METHOD[a])
