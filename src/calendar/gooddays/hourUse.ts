// What each kind of hour is good for, in plain words, for every art that
// splits the day into hours. Each art's slot builder attaches one of these to
// every slot, so the Today and Good days lists say in each row what the hour
// suits, beside the art's own name for it and the reason for its rating.
import type { Tr } from '../../i18n/lang.ts'

/** The twelve hour gods of the Chinese and Korean almanacs, under every spelling the almanacs use. */
const GOD: Record<string, Tr> = {
  青龍: { en: 'A lucky hour: good for starting things, business and travel.', th: 'ยามดี: เหมาะกับการเริ่มเรื่องใหม่ ทำธุรกิจ และเดินทาง' },
  明堂: { en: 'A lucky hour: good for meetings, seeing important people and signing.', th: 'ยามดี: เหมาะกับการนัดพบ พบผู้ใหญ่ และเซ็นสัญญา' },
  金匱: { en: 'A lucky hour: good for money matters, buying and weddings.', th: 'ยามดี: เหมาะกับเรื่องเงิน ซื้อของ และงานแต่ง' },
  天德: { en: 'A lucky hour: good for most things, asking favours and ceremonies.', th: 'ยามดี: ทำได้แทบทุกเรื่อง เหมาะกับการขอความช่วยเหลือและงานพิธี' },
  玉堂: { en: 'A lucky hour: good for study, office work and requests.', th: 'ยามดี: เหมาะกับการเรียน งานเอกสาร และการยื่นเรื่อง' },
  司命: { en: 'A lucky hour: good for everyday business, better by day than at night.', th: 'ยามดี: เหมาะกับธุระประจำวัน กลางวันดีกว่ากลางคืน' },
  天刑: { en: 'An unlucky hour: keep to routine work; avoid legal matters and signing.', th: 'ยามไม่ดี: ทำงานประจำไป เลี่ยงเรื่องกฎหมายและการเซ็นสัญญา' },
  朱雀: { en: 'An unlucky hour: quarrels and gossip come easily; avoid arguments and signing papers.', th: 'ยามไม่ดี: ทะเลาะกันง่าย มีเรื่องซุบซิบ เลี่ยงการโต้เถียงและการเซ็นเอกสาร' },
  白虎: { en: 'An unlucky hour: avoid travel, operations and risky moves.', th: 'ยามไม่ดี: เลี่ยงการเดินทาง การผ่าตัด และเรื่องเสี่ยง' },
  天牢: { en: 'An unlucky hour: things get stuck; keep quiet and don’t start anything new.', th: 'ยามไม่ดี: เรื่องมักติดขัด อยู่นิ่ง ๆ อย่าเริ่มอะไรใหม่' },
  玄武: { en: 'An unlucky hour: watch for theft and lies; avoid money deals.', th: 'ยามไม่ดี: ระวังของหายและคนโกหก เลี่ยงการตกลงเรื่องเงิน' },
  勾陳: { en: 'An unlucky hour: delays and tangles; avoid new starts.', th: 'ยามไม่ดี: ล่าช้าและยุ่งเหยิง อย่าเริ่มเรื่องใหม่' },
}
const SPELLINGS: Record<string, string> = { 青龙: '青龍', 靑龍: '青龍', 金匮: '金匱', 勾陈: '勾陳' }

export const godUse = (god: string): Tr | undefined => GOD[SPELLINGS[god] ?? god]

/** The hour that clashes the day branch: worst of the day whatever its god. */
export const CLASH_USE: Tr = {
  en: 'The worst hour of the day: it clashes with the day itself, so put off anything important.',
  th: 'ยามที่แย่ที่สุดของวัน เพราะชงกับวัน เรื่องสำคัญให้เลื่อนไปก่อน',
}

/** Thai ยามอัฐกาล watch planets, by Thai day-planet number (1 Sun … 8 Rahu). */
export const THAI_WATCH_USE: Record<number, Tr> = {
  1: { en: 'Sun watch: good for dealing with bosses and officials, and matters of rank.', th: 'ยามอาทิตย์: เหมาะกับการติดต่อเจ้านายหรือราชการ เรื่องยศตำแหน่ง' },
  2: { en: 'Moon watch: good for gentle requests, love and family.', th: 'ยามจันทร์: เหมาะกับการขอร้องอย่างนุ่มนวล ความรัก และครอบครัว' },
  3: { en: 'Mars watch: good for bold action, sport and competing; poor for making peace.', th: 'ยามอังคาร: เหมาะกับงานที่ต้องกล้าลงมือ กีฬา และการแข่งขัน ไม่เหมาะกับการเจรจาสงบศึก' },
  4: { en: 'Mercury watch: good for talking, trade, letters and contracts.', th: 'ยามพุธ: เหมาะกับการพูดคุย ค้าขาย เขียนจดหมาย และทำสัญญา' },
  5: { en: 'Jupiter watch: good for study, ceremonies and asking teachers and elders.', th: 'ยามพฤหัสบดี: เหมาะกับการเรียน ทำพิธี และขอพรครูบาอาจารย์หรือผู้ใหญ่' },
  6: { en: 'Venus watch: good for love, art, beauty, money and buying nice things.', th: 'ยามศุกร์: เหมาะกับความรัก ศิลปะ ความงาม เรื่องเงิน และซื้อของดี' },
  7: { en: 'Saturn watch: good for hard, slow work and finishing things; poor for celebrations.', th: 'ยามเสาร์: เหมาะกับงานหนักที่ต้องอดทนและงานปิดท้าย ไม่เหมาะกับงานฉลอง' },
  8: { en: 'Rahu watch: secret or risky business; most people avoid it.', th: 'ยามราหู: เรื่องลับหรือเรื่องเสี่ยง คนส่วนใหญ่เลี่ยง' },
}

/** Your กาลกิณี planet's watch: bad for you whatever the planet rules. */
export const KALAKINI_USE: Tr = {
  en: 'This planet is your กาลกิณี, the unlucky one for your birth day: avoid anything important.',
  th: 'ดาวเจ้ายามเป็นกาลกิณีของวันเกิดคุณ เลี่ยงเรื่องสำคัญทุกอย่าง',
}

/** Western planetary hours, by ruler. */
export const PLANET_HOUR_USE: Record<string, Tr> = {
  Sun: { en: 'Sun hour: good for job interviews, asking a boss, and matters of standing and health.', th: 'ชั่วโมงอาทิตย์: เหมาะกับการสัมภาษณ์งาน ขอเรื่องจากเจ้านาย เรื่องหน้าตาและสุขภาพ' },
  Moon: { en: 'Moon hour: good for home, family, short trips and dealing with the public.', th: 'ชั่วโมงจันทร์: เหมาะกับเรื่องบ้าน ครอบครัว เดินทางใกล้ ๆ และงานที่ต้องเจอคนมาก' },
  Mercury: { en: 'Mercury hour: good for writing, signing, trade, messages and study.', th: 'ชั่วโมงพุธ: เหมาะกับการเขียน เซ็นเอกสาร ค้าขาย ส่งข่าว และเรียน' },
  Venus: { en: 'Venus hour: good for love, art, parties, beauty and buying luxuries.', th: 'ชั่วโมงศุกร์: เหมาะกับความรัก ศิลปะ งานเลี้ยง ความงาม และซื้อของฟุ่มเฟือย' },
  Mars: { en: 'Mars hour: good for sport and bold or physical work; poor for talks and making peace.', th: 'ชั่วโมงอังคาร: เหมาะกับกีฬาและงานใช้แรงหรืองานที่ต้องกล้า ไม่เหมาะกับการเจรจา' },
  Jupiter: { en: 'Jupiter hour: good for money, law, growth, asking favours and ceremonies.', th: 'ชั่วโมงพฤหัส: เหมาะกับเรื่องเงิน กฎหมาย การขยายงาน การขอความช่วยเหลือ และพิธีการ' },
  Saturn: { en: 'Saturn hour: good for discipline, property, long projects and endings; poor for new starts.', th: 'ชั่วโมงเสาร์: เหมาะกับงานที่ต้องมีวินัย อสังหาริมทรัพย์ งานระยะยาว และงานปิดท้าย ไม่เหมาะกับการเริ่มใหม่' },
}

/** The Moon void of course: what starts now tends to come to nothing. */
export const VOC_USE: Tr = {
  en: 'The Moon is void of course: what you start now tends to come to nothing. Fine for rest and routine.',
  th: 'ดวงจันทร์ว่างราศี (void of course): เรื่องที่เริ่มตอนนี้มักไม่เป็นผล พักผ่อนหรือทำงานประจำได้',
}

/** Hindu choghadiya, by name. */
export const CHOG_USE: Record<string, Tr> = {
  Amrit: { en: 'The best kind of period: good for everything.', th: 'ช่วงที่ดีที่สุด ทำได้ทุกเรื่อง' },
  Shubh: { en: 'A lucky period: good for weddings, ceremonies and starting good work.', th: 'ช่วงมงคล: เหมาะกับงานแต่ง งานพิธี และการเริ่มงานดี' },
  Labh: { en: 'A period of gain: good for business, buying and study.', th: 'ช่วงได้ผลกำไร: เหมาะกับธุรกิจ ซื้อของ และการเรียน' },
  Chal: { en: 'A moving period: good for travel; so-so for other things.', th: 'ช่วงเคลื่อนไหว: เหมาะกับการเดินทาง เรื่องอื่นพอใช้' },
  Udveg: { en: 'A period of unease: avoid new starts, though dealings with government can go ahead.', th: 'ช่วงกังวล: อย่าเริ่มเรื่องใหม่ แต่ติดต่อราชการได้' },
  Kaal: { en: 'A period of loss: avoid new starts and spending.', th: 'ช่วงสูญเสีย: อย่าเริ่มเรื่องใหม่และอย่าใช้เงินก้อน' },
  Rog: { en: 'A period of illness: avoid new starts and medical treatment.', th: 'ช่วงเจ็บป่วย: อย่าเริ่มเรื่องใหม่และเลี่ยงการรักษาตัว' },
}
export const RAHU_KALAM_USE: Tr = {
  en: 'A bad period every Hindu almanac marks: don’t start anything important now.',
  th: 'ช่วงไม่ดีที่ปฏิทินฮินดูทุกฉบับระบุไว้ อย่าเริ่มเรื่องสำคัญตอนนี้',
}
export const ABHIJIT_USE: Tr = {
  en: 'The winning hour around local noon: good for starting almost anything.',
  th: 'ช่วงชนะราวเที่ยงวันท้องถิ่น เริ่มได้แทบทุกเรื่อง',
}

/** Feng shui hourly flying stars, 1 to 9. */
export const STAR_USE: Record<number, Tr> = {
  1: { en: 'Star 1, a lucky white star: good for career, new contacts and romance.', th: 'ดาว 1 ดาวขาวมงคล: เหมาะกับการงาน คนรู้จักใหม่ และความรัก' },
  2: { en: 'Star 2, the sickness star: avoid medical matters and new starts.', th: 'ดาว 2 ดาวเจ็บป่วย: เลี่ยงเรื่องรักษาตัวและการเริ่มเรื่องใหม่' },
  3: { en: 'Star 3, the quarrel star: avoid contracts, arguments and court matters.', th: 'ดาว 3 ดาวทะเลาะ: เลี่ยงการทำสัญญา การโต้เถียง และคดีความ' },
  4: { en: 'Star 4, the scholar star: good for study, exams, writing and gentle romance.', th: 'ดาว 4 ดาวบัณฑิต: เหมาะกับการเรียน สอบ งานเขียน และความรักแบบนุ่มนวล' },
  5: { en: 'Star 5, the Five Yellow, the worst star: avoid starting anything.', th: 'ดาว 5 ห้าเหลือง ดาวร้ายที่สุด: อย่าเริ่มอะไรเลย' },
  6: { en: 'Star 6, a lucky white star: good for authority, bosses and official business.', th: 'ดาว 6 ดาวขาวมงคล: เหมาะกับเรื่องอำนาจ เจ้านาย และงานราชการ' },
  7: { en: 'Star 7, the robbery star: avoid money deals and watch your things.', th: 'ดาว 7 ดาวโจร: เลี่ยงการตกลงเรื่องเงินและระวังของหาย' },
  8: { en: 'Star 8, a lucky white star: good for money, property and steady gain.', th: 'ดาว 8 ดาวขาวมงคล: เหมาะกับเรื่องเงิน อสังหาริมทรัพย์ และรายได้มั่นคง' },
  9: { en: 'Star 9, the luckiest star of this period: good for celebrations and being seen.', th: 'ดาว 9 ดาวที่ดีที่สุดในยุคนี้: เหมาะกับงานฉลองและการออกหน้า' },
}

/** Japanese 六曜 windows, by rating. */
export const ROKUYO_USE: Record<'good' | 'fair' | 'poor', Tr> = {
  good: { en: 'A lucky window: good for weddings, openings, moving and other starts.', th: 'ช่วงดี: เหมาะกับงานแต่ง เปิดกิจการ ย้ายบ้าน และการเริ่มเรื่องอื่น ๆ' },
  fair: { en: 'In between: everyday matters are fine; save big starts for a lucky window.', th: 'ช่วงกลาง ๆ: ธุระประจำวันทำได้ เรื่องใหญ่รอช่วงดี' },
  poor: { en: 'An unlucky window: put off celebrations and new starts.', th: 'ช่วงไม่ดี: เลื่อนงานฉลองและการเริ่มเรื่องใหม่ไปก่อน' },
}

/** Zi Wei hours, by what the hour's stars do to the palace of the matter. */
export const ZIWEI_USE: Record<'good' | 'fair' | 'poor', Tr> = {
  good: { en: 'The hour’s stars help the part of your chart that rules this matter: a good time to act on it.', th: 'ดาวของยามนี้หนุนตำหนักที่ดูแลเรื่องนี้ในดวงคุณ เป็นเวลาดีที่จะลงมือ' },
  fair: { en: 'The hour’s stars leave this matter alone: fine for everyday things.', th: 'ดาวของยามนี้ไม่แตะเรื่องนี้ ทำธุระประจำวันได้' },
  poor: { en: 'The hour brings trouble and delay (化忌) to this matter: don’t start it now.', th: 'ยามนี้นำอุปสรรคและความล่าช้า (化忌) มาที่เรื่องนี้ อย่าเริ่มตอนนี้' },
}
