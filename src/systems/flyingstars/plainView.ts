// Plain words for the Flying Stars cards on the Readings page: what each
// square of the home is good for, what each personal direction brings and
// what the year's visiting stars mean, so the cards make sense without
// knowing feng shui. The Chinese terms and star numbers stay as small notes.
import type { Lang } from '../../i18n/lang'
import { timely, type FormationId, type MansionStar, type Palace } from './flyingstars'
import type { Sector } from './home'

/** What a square of the home is good for, decided from its two stars. */
export type CellKind = 'both' | 'money' | 'rest' | 'weak' | 'everyday' | 'centre'

/** What a visiting yearly or monthly star brings, as visitKinds in home.ts names it. */
export type VisitKind = 'fiveOnHeavy' | 'five' | 'twoOnFive' | 'two' | 'period' | 'threeOnTwo' | 'sevenOnThree' | 'nineOnEarth' | 'taiSui' | 'breaker' | 'sanSha'

export interface PlainFlyingStarsView {
  intro: string
  number: [string, string]
  /** How the number was worked out, and the tie-break note when the raw number was 5. */
  how: (o: { year: number; male: boolean; tie: boolean }) => string
  group: (east: boolean) => string
  /** A personal direction in a few words, for the list. */
  mansion: Record<MansionStar, string>
  /** The same in one or two words, for the small squares. */
  mansionShort: Record<MansionStar, string>
  yourNumber: string
  formation: Record<FormationId, string>
  /** The home in one plain line. */
  summary: (o: { back: string; front: string; from: number; to: number }) => string
  facingLabel: string
  periodLabel: string
  periodOption: (from: number, to: number, p: number) => string
  faces: (dir: string, deg: string) => string
  usual: string
  adjusted: (off: number) => string
  onLine: string
  measure: string
  cell: Record<CellKind, [string, string]>
  /** The same as a sentence, for the panel beside the grid. */
  cellSentence: Record<CellKind, string>
  showYear: (y: number) => string
  showMonth: string
  gridNote: string
  front: string
  back: string
  centre: string
  forYou: string
  balance: string
  details: string
  stars: (o: { m: string; f: string; base: number }) => string
  thisYear: string
  thisMonth: string
  nothing: string
  yearStar: (n: number) => string
  monthStar: (n: number) => string
  visit: Record<VisitKind, (kind: 'year' | 'month') => string>
}

const EN: PlainFlyingStarsView = {
  intro:
    'Feng shui looks at which ways suit you and how lucky each part of your home is. Your personal directions come from your birth year and never change. The home’s luck comes from the way its front faces and when it was built or moved into, and it shifts a little every year and every month.',
  number: ['Your direction number', 'Gua 命卦, from the Eight Mansions school 八宅'],
  how: (o) =>
    `Worked out from your birth year, ${o.year} (each year starts on about 4 February), counted for a ${o.male ? 'man' : 'woman'}.${o.tie ? ' Your number first came out as 5, and teachers disagree on what 5 becomes, so this is the most common answer.' : ''}`,
  group: (east) => (east ? 'Your good directions are north, south, east and south-east.' : 'Your good directions are north-west, west, north-east and south-west.'),
  mansion: {
    shengQi: 'success and money (your best)',
    tianYi: 'health and help from others',
    yanNian: 'love and family harmony',
    fuWei: 'calm and focus',
    huoHai: 'small setbacks',
    liuSha: 'gossip and wasted effort',
    wuGui: 'fire, theft and betrayal',
    jueMing: 'loss and illness (your worst)',
  },
  mansionShort: { shengQi: 'money', tianYi: 'health', yanNian: 'love', fuWei: 'focus', huoHai: 'setbacks', liuSha: 'gossip', wuGui: 'theft', jueMing: 'worst' },
  yourNumber: 'you',
  formation: {
    wangShanWangXiang: 'The best layout',
    shangShanXiaShui: 'Reversed layout',
    shuangXingDaoXiang: 'Money luck at the front',
    shuangXingDaoZuo: 'Health luck at the back',
    fuYinMountain: 'Health luck tends to stall',
    fuYinFacing: 'Money luck tends to stall',
    fanYinMountain: 'Health luck tends to flip',
    fanYinFacing: 'Money luck tends to flip',
    parentString: 'Linked for lasting luck',
    pearlString: 'Luck flows smoothly',
    heShiMountain: 'Linked for health',
    heShiFacing: 'Linked for money',
    heShiCouple: 'Health and money work together',
  },
  summary: (o) => `The back faces ${o.back} and the front faces ${o.front}. Read for a home built or moved into between ${o.from} and ${o.to}.`,
  facingLabel: 'Which way the front faces (compass degrees)',
  periodLabel: 'When it was built or moved into',
  periodOption: (from, to, p) => `${from} to ${to} (period ${p})`,
  faces: (dir, deg) => `The front faces ${dir} (${deg}).`,
  usual: 'It points near the middle of that direction, so the usual chart is used.',
  adjusted: (off) => `It points ${off}° off the middle of that direction, so a slightly adjusted chart is used.`,
  onLine: 'It sits right on the line between two directions, so measure again from a few spots.',
  measure:
    'How to measure: stand outside the main door (or at the front of the building; for a flat, use the building’s main face or your balcony side, as your teacher prefers) and point a compass straight out, away from the house. Take a few readings away from cars and metal. The front is the side with the most light, view or activity, usually the main door side. Use the year the home was built or the year you moved in; some teachers also count again from a big renovation. Years change on about 4 February.',
  cell: {
    both: ['good for money', 'and for rest'],
    money: ['good for money', 'keep it busy'],
    rest: ['good for rest', 'keep it calm'],
    weak: ['weak spot', 'keep it quiet'],
    everyday: ['everyday use', ''],
    centre: ['keep it open', 'and tidy'],
  },
  cellSentence: {
    both: 'Good for money and for rest.',
    money: 'Good for money: keep it busy.',
    rest: 'Good for rest: keep it calm.',
    weak: 'A weak spot: keep it quiet.',
    everyday: 'Fine for everyday use.',
    centre: 'Keep it open and tidy.',
  },
  showYear: (y) => `Show this year’s changes, ${y} (Y)`,
  showMonth: 'Show this month’s changes (M)',
  gridNote:
    'South is at the top, as on Chinese charts. Each square is a part of the home, seen from its centre. The words say what that part is good for; tap a square to read more. Green squares are the luckiest and red the weakest. The small numbers are the stars feng shui teachers read: people and health at top left (mountain star 山星), money at top right (facing star 向星) and the building era below (base star 運星).',
  front: 'front',
  back: 'back',
  centre: 'Centre',
  forYou: 'For you personally',
  balance: 'To balance it',
  details: 'Details for feng shui readers',
  stars: (o) => `Mountain star 山星 ${o.m} · facing star 向星 ${o.f} · base star 運星 ${o.base}`,
  thisYear: 'This year',
  thisMonth: 'This month',
  nothing: 'nothing special',
  yearStar: (n) => `year star 年星 ${n}`,
  monthStar: (n) => `month star 月星 ${n}`,
  visit: {
    fiveOnHeavy: (k) => `the ${k}’s worst luck lands on a spot that is already weak, so keep it very quiet and do no drilling (五黃)`,
    five: (k) => `the ${k}’s worst luck arrives, so do no building work or drilling and keep it quiet (五黃)`,
    twoOnFive: () => 'illness luck lands on a weak spot, so look after your health and keep it calm (二黑)',
    two: () => 'illness luck arrives, so keep it bright, airy and calm (二黑)',
    period: () => 'good luck arrives, so it is a good time to use this part more',
    threeOnTwo: () => 'quarrels are likely; warm lights or red and purple colours calm them',
    sevenOnThree: () => 'watch out for theft',
    nineOnEarth: () => 'it stirs up a weak spot, so avoid red and heat here',
    taiSui: () => 'do not dig here, and do not sit facing this way at work; having it behind you is fine (太歲)',
    breaker: (k) => `no building work here (${k === 'year' ? '歲破' : '月破'})`,
    sanSha: () => 'do not start building work here, and do not sit with your back to it (三煞)',
  },
}

const TH: PlainFlyingStarsView = {
  intro:
    'ฮวงจุ้ยดูว่าทิศไหนเข้ากับคุณ และแต่ละมุมของบ้านดวงดีแค่ไหน ทิศประจำตัวคิดจากปีเกิดและไม่เปลี่ยน ส่วนดวงของบ้านคิดจากทิศที่หน้าบ้านหันไปและปีที่สร้างหรือย้ายเข้า แล้วขยับไปบ้างทุกปีทุกเดือน',
  number: ['เลขทิศประจำตัว', 'เลขกัว 命卦 จากสำนักแปดทิศ 八宅'],
  how: (o) =>
    `คิดจากปีเกิด ${o.year} (ปีเริ่มราว 4 กุมภาพันธ์) นับแบบ${o.male ? 'ผู้ชาย' : 'ผู้หญิง'}${o.tie ? ' เลขของคุณออกมาเป็น 5 ก่อน และแต่ละอาจารย์เปลี่ยนเลข 5 ไม่เหมือนกัน ที่ใช้นี้เป็นแบบที่ใช้กันมากที่สุด' : ''}`,
  group: (east) => (east ? 'ทิศที่ดีของคุณคือ เหนือ ใต้ ตะวันออก และตะวันออกเฉียงใต้' : 'ทิศที่ดีของคุณคือ ตะวันตกเฉียงเหนือ ตะวันตก ตะวันออกเฉียงเหนือ และตะวันตกเฉียงใต้'),
  mansion: {
    shengQi: 'ความสำเร็จและเงิน (ดีที่สุด)',
    tianYi: 'สุขภาพและคนช่วยเหลือ',
    yanNian: 'ความรักและครอบครัว',
    fuWei: 'ความสงบและสมาธิ',
    huoHai: 'เรื่องติดขัดเล็กน้อย',
    liuSha: 'ข่าวลือและแรงที่เสียเปล่า',
    wuGui: 'ไฟ ขโมย และการหักหลัง',
    jueMing: 'สูญเสียและเจ็บป่วย (แย่ที่สุด)',
  },
  mansionShort: { shengQi: 'เงิน', tianYi: 'สุขภาพ', yanNian: 'ความรัก', fuWei: 'สมาธิ', huoHai: 'ติดขัด', liuSha: 'ข่าวลือ', wuGui: 'ขโมย', jueMing: 'แย่สุด' },
  yourNumber: 'คุณ',
  formation: {
    wangShanWangXiang: 'ผังบ้านที่ดีที่สุด',
    shangShanXiaShui: 'ผังกลับด้าน',
    shuangXingDaoXiang: 'ดวงเงินอยู่หน้าบ้าน',
    shuangXingDaoZuo: 'ดวงสุขภาพอยู่หลังบ้าน',
    fuYinMountain: 'ดวงสุขภาพมักชะงัก',
    fuYinFacing: 'ดวงเงินมักชะงัก',
    fanYinMountain: 'ดวงสุขภาพมักพลิกกลับ',
    fanYinFacing: 'ดวงเงินมักพลิกกลับ',
    parentString: 'ทั้งบ้านเชื่อมกัน ดวงดียาวนาน',
    pearlString: 'ดวงไหลลื่นทั้งบ้าน',
    heShiMountain: 'ทั้งบ้านเชื่อมกันเรื่องสุขภาพ',
    heShiFacing: 'ทั้งบ้านเชื่อมกันเรื่องเงิน',
    heShiCouple: 'สุขภาพกับเงินช่วยกัน',
  },
  summary: (o) => `หลังบ้านหันไปทาง${o.back} หน้าบ้านหันไปทาง${o.front} อ่านแบบบ้านที่สร้างหรือย้ายเข้าช่วงปี ${o.from} ถึง ${o.to}`,
  facingLabel: 'หน้าบ้านหันไปทางไหน (องศาเข็มทิศ)',
  periodLabel: 'ช่วงที่สร้างหรือย้ายเข้า',
  periodOption: (from, to, p) => `${from} ถึง ${to} (ยุค ${p})`,
  faces: (dir, deg) => `หน้าบ้านหันไปทาง${dir} (${deg})`,
  usual: 'ชี้ใกล้กึ่งกลางของทิศนั้น จึงใช้ผังแบบปกติ',
  adjusted: (off) => `ชี้ห่างจากกึ่งกลางของทิศนั้น ${off}° จึงใช้ผังที่ปรับเล็กน้อย`,
  onLine: 'ชี้อยู่บนเส้นแบ่งระหว่างสองทิศพอดี ลองวัดใหม่จากหลายๆ จุด',
  measure:
    'วิธีวัด: ยืนนอกประตูหลัก (หรือหน้าอาคาร ถ้าเป็นคอนโดให้ใช้ด้านหน้าหลักของอาคารหรือด้านระเบียง ตามที่อาจารย์ของคุณแนะนำ) แล้วถือเข็มทิศชี้ตรงออกไปจากบ้าน วัดหลายๆ ครั้งให้ห่างจากรถและโลหะ หน้าบ้านคือด้านที่มีแสง วิว หรือคนเดินผ่านมากที่สุด มักเป็นด้านประตูหลัก ใช้ปีที่สร้างบ้านหรือปีที่ย้ายเข้า บางอาจารย์นับใหม่หลังรีโนเวตใหญ่ ปีเปลี่ยนราว 4 กุมภาพันธ์',
  cell: {
    both: ['ดีเรื่องเงิน', 'และการพัก'],
    money: ['ดีเรื่องเงิน', 'ให้คึกคัก'],
    rest: ['ดีเรื่องพัก', 'ให้สงบ'],
    weak: ['จุดอ่อน', 'ให้เงียบไว้'],
    everyday: ['ใช้ทั่วไป', ''],
    centre: ['เปิดให้โล่ง', 'เก็บให้เรียบร้อย'],
  },
  cellSentence: {
    both: 'ดีทั้งเรื่องเงินและการพัก',
    money: 'ดีเรื่องเงิน ให้คึกคักไว้',
    rest: 'ดีเรื่องพัก ให้สงบไว้',
    weak: 'เป็นจุดอ่อน ให้เงียบไว้',
    everyday: 'ใช้งานทั่วไปได้',
    centre: 'เปิดให้โล่งและเก็บให้เรียบร้อย',
  },
  showYear: (y) => `แสดงสิ่งที่เปลี่ยนในปี ${y} (ป)`,
  showMonth: 'แสดงสิ่งที่เปลี่ยนในเดือนนี้ (ด)',
  gridNote:
    'ทิศใต้อยู่ด้านบนเหมือนผังจีน แต่ละช่องคือส่วนหนึ่งของบ้านเมื่อมองจากกลางบ้าน คำในช่องบอกว่าส่วนนั้นเหมาะกับอะไร กดที่ช่องเพื่ออ่านต่อ ช่องสีเขียวดวงดีที่สุด ช่องสีแดงอ่อนที่สุด ตัวเลขเล็กๆ คือดาวที่อาจารย์ฮวงจุ้ยใช้อ่าน มุมซ้ายบนเรื่องคนและสุขภาพ (ดาวภูเขา 山星) มุมขวาบนเรื่องเงิน (ดาวหน้าบ้าน 向星) ด้านล่างคือยุคของบ้าน (ดาวยุค 運星)',
  front: 'หน้า',
  back: 'หลัง',
  centre: 'กลางบ้าน',
  forYou: 'สำหรับคุณเอง',
  balance: 'วิธีปรับ',
  details: 'รายละเอียดสำหรับคนที่รู้ฮวงจุ้ย',
  stars: (o) => `ดาวภูเขา 山星 ${o.m} · ดาวหน้าบ้าน 向星 ${o.f} · ดาวยุค 運星 ${o.base}`,
  thisYear: 'ปีนี้',
  thisMonth: 'เดือนนี้',
  nothing: 'ไม่มีอะไรพิเศษ',
  yearStar: (n) => `ดาวประจำปี 年星 ${n}`,
  monthStar: (n) => `ดาวประจำเดือน 月星 ${n}`,
  visit: {
    fiveOnHeavy: (k) => `เคราะห์หนักที่สุดของ${k === 'year' ? 'ปี' : 'เดือน'}มาตกที่จุดที่อ่อนอยู่แล้ว ให้เงียบที่สุดและห้ามเจาะ (五黃)`,
    five: (k) => `เคราะห์หนักที่สุดของ${k === 'year' ? 'ปี' : 'เดือน'}มาตกที่นี่ ห้ามต่อเติมหรือเจาะ และให้เงียบไว้ (五黃)`,
    twoOnFive: () => 'ดวงเจ็บป่วยมาตกที่จุดอ่อน ดูแลสุขภาพและให้ที่นี่สงบ (二黑)',
    two: () => 'ดวงเจ็บป่วยมาตกที่นี่ ให้สว่าง อากาศถ่ายเท และสงบ (二黑)',
    period: () => 'ดวงดีมาตกที่นี่ ช่วงนี้ใช้ส่วนนี้ให้มากขึ้นได้',
    threeOnTwo: () => 'มักมีเรื่องทะเลาะ ไฟสีอุ่นหรือสีแดงสีม่วงช่วยให้เบาลง',
    sevenOnThree: () => 'ระวังขโมย',
    nineOnEarth: () => 'ไปกระตุ้นจุดอ่อน เลี่ยงสีแดงและของร้อนที่นี่',
    taiSui: () => 'อย่าขุดดินที่นี่ และอย่านั่งทำงานหันหน้าไปทางนี้ ถ้าอยู่ด้านหลังไม่เป็นไร (太歲)',
    breaker: (k) => `ห้ามต่อเติมที่นี่ (${k === 'year' ? '歲破' : '月破'})`,
    sanSha: () => 'อย่าเริ่มงานก่อสร้างที่นี่ และอย่านั่งหันหลังให้ทางนี้ (三煞)',
  },
}

export const PLAIN_FS_VIEW: Record<Lang, PlainFlyingStarsView> = { en: EN, th: TH }

const hard = (s: Sector) => s.mountain === 5 || s.facing === 5 || (s.mountain === 2 && !timely(s.mountainState)) || (s.facing === 2 && !timely(s.facingState))

/** What a square of the home is good for: money when the facing star is in season, rest when the mountain star is. */
export function cellKind(s: Sector, palace: Palace): CellKind {
  if (palace === 'C') return 'centre'
  const money = timely(s.facingState)
  const rest = timely(s.mountainState)
  if (money && rest) return 'both'
  if (money) return 'money'
  if (rest) return 'rest'
  if (s.tone === 'challenging' || hard(s)) return 'weak'
  return 'everyday'
}
