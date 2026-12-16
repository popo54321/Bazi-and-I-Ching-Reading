// Plain words for the numerology cards on the Readings page: what each number
// is about, what the grid and the tables show, so the cards make sense without
// knowing numerology. The numerologists' own names (Life Path, Soul Urge,
// Pinnacle and the rest) stay as small grey notes.
import type { Lang } from '../../i18n/lang.ts'

export type TileKey = 'lifePath' | 'expression' | 'soul' | 'personality' | 'maturity' | 'birthday' | 'attitude' | 'balance'

export interface PlainNumerologyView {
  yLabel: string
  coreTitle: string
  /** [plain title, the numerologists' name] for each tile. */
  tile: Record<TileKey, [string, string]>
  /** Where the number comes from, for the small grey line. */
  from: { date: string; letters: string; vowels: string; consonants: string; maturity: string; day: (d: number) => string; attitude: string; initials: string }
  master: string
  karmic: (n: number) => string
  coreNote: string
  allLetters: string
  gridTitle: [string, string]
  gridNote: string
  lessons: [string, string]
  passion: [string, string]
  subconscious: [string, string]
  subconsciousValue: (n: number) => string
  start: [string, string]
  finish: [string, string]
  instinct: [string, string]
  nameNow: string
  chaptersTitle: [string, string]
  ages: string
  brings: [string, string]
  workOn: [string, string]
  yearsTitle: [string, string]
  yearsNote: (year: string, month: string) => string
  essenceTitle: [string, string]
  essenceNote: string
  body: string
  mind: string
  spirit: string
  yearTheme: [string, string]
  chaldeanTitle: [string, string]
  fromDay: string
  fromDate: string
  fromName: string
  chaldeanNote: string
}

const EN: PlainNumerologyView = {
  yLabel: 'Count the letter Y as',
  coreTitle: 'Your main numbers',
  tile: {
    lifePath: ['Your life’s main road', 'Life Path'],
    expression: ['Your natural talents', 'Expression'],
    soul: ['What your heart wants', 'Soul Urge'],
    personality: ['How others first see you', 'Personality'],
    maturity: ['Who you grow into', 'Maturity'],
    birthday: ['A gift you were born with', 'Birthday'],
    attitude: ['Your first reaction', 'Attitude'],
    balance: ['How you handle stress', 'Balance'],
  },
  from: {
    date: 'from your birth date',
    letters: 'from all the letters',
    vowels: 'from the vowels',
    consonants: 'from the consonants',
    maturity: 'Life Path plus Expression',
    day: (d) => `from the day, ${d}`,
    attitude: 'from the month and day',
    initials: 'from your initials',
  },
  master: 'rare double number',
  karmic: (n) => `a lesson to learn (${n})`,
  coreNote:
    'Each number is worked out by adding digits until one is left, as Hans Decoz teaches. Gold tiles hold a rare double number (11, 22 or 33, called a master number), kept whole because it asks more of you. A red tag marks a habit to correct, found on the way to the number (13, 14, 16 or 19, called a karmic debt).',
  allLetters: 'all letters',
  gridTitle: ['How often each number turns up in your name', 'inclusion grid'],
  gridNote: 'Each square counts the letters of one number in your name. Red squares are numbers your name lacks: things life asks you to learn. The outlined square is the number your name holds most: your strongest drive.',
  lessons: ['Things to learn', 'Karmic Lessons'],
  passion: ['Your strongest drive', 'Hidden Passion'],
  subconscious: ['How calm you stay in a crisis', 'Subconscious Self'],
  subconsciousValue: (n) => `${n} out of 9 (higher is calmer)`,
  start: ['How you start things', 'Cornerstone, the first letter'],
  finish: ['How you finish things', 'Capstone, the last letter of your first name'],
  instinct: ['Your first instinct', 'first vowel'],
  nameNow: 'The name you use now',
  chaptersTitle: ['Your life in four chapters', 'Pinnacles and Challenges'],
  ages: 'Ages',
  brings: ['What the chapter brings', 'Pinnacle'],
  workOn: ['What to work on', 'Challenge'],
  yearsTitle: ['Your years, one by one', 'Personal Years'],
  yearsNote: (y, m) => `Life runs in nine-year rounds, and each year has its own number and theme. A year starts on 1 January (the most common method). This year is a ${y} year and this month a ${m} month.`,
  essenceTitle: ['What colours each year of your life', 'letter transits and Essence'],
  essenceNote: 'Each letter of your name takes a turn as the theme of some years. Your first name speaks for your body, your middle names for your mind and your family name for your spirit; together they give each year its theme.',
  body: 'Body',
  mind: 'Mind',
  spirit: 'Spirit',
  yearTheme: ['Theme of those years', 'Essence'],
  chaldeanTitle: ['An older way of counting', 'Chaldean, as Cheiro taught it'],
  fromDay: 'From your birth day',
  fromDate: 'from your full birth date',
  fromName: 'from your name',
  chaldeanNote: 'It reads the name you use now. Totals over 52 are reduced by adding their digits.',
}

const TH: PlainNumerologyView = {
  yLabel: 'นับตัว Y เป็น',
  coreTitle: 'เลขหลักของคุณ',
  tile: {
    lifePath: ['เส้นทางหลักของชีวิต', 'เลขเส้นทางชีวิต'],
    expression: ['พรสวรรค์ติดตัว', 'เลขแสดงออก'],
    soul: ['สิ่งที่ใจอยากได้', 'เลขหัวใจ'],
    personality: ['คนอื่นเห็นคุณแบบไหนตอนแรก', 'เลขบุคลิกภาพ'],
    maturity: ['คนที่คุณจะเติบโตไปเป็น', 'เลขวุฒิภาวะ'],
    birthday: ['ของขวัญที่ติดตัวมาแต่เกิด', 'เลขวันเกิด'],
    attitude: ['ปฏิกิริยาแรกของคุณ', 'เลขทัศนคติ'],
    balance: ['รับมือความเครียดแบบไหน', 'เลขสมดุล'],
  },
  from: {
    date: 'จากวันเดือนปีเกิด',
    letters: 'จากทุกตัวอักษร',
    vowels: 'จากสระ',
    consonants: 'จากพยัญชนะ',
    maturity: 'เส้นทางชีวิต + แสดงออก',
    day: (d) => `จากวันที่ ${d}`,
    attitude: 'จากเดือนและวัน',
    initials: 'จากอักษรตัวแรกของแต่ละชื่อ',
  },
  master: 'เลขคู่หายาก',
  karmic: (n) => `บทเรียนที่ต้องแก้ (${n})`,
  coreNote:
    'แต่ละเลขได้จากการบวกตัวเลขไปเรื่อยๆ จนเหลือหลักเดียว ตามที่ฮันส์ เดโคซสอน ช่องสีทองคือเลขคู่หายาก (11, 22 หรือ 33 เรียกว่าเลขมาสเตอร์) ซึ่งเก็บไว้ทั้งตัวเพราะเรียกร้องจากคุณมากกว่า ป้ายสีแดงคือนิสัยที่ควรแก้ ซึ่งเจอระหว่างทางก่อนได้เลขนั้น (13, 14, 16 หรือ 19 เรียกว่าเลขหนี้กรรม)',
  allLetters: 'ทุกตัว',
  gridTitle: ['แต่ละเลขมีอยู่ในชื่อคุณกี่ตัว', 'ตารางนับเลขในชื่อ'],
  gridNote: 'แต่ละช่องนับตัวอักษรของเลขนั้นในชื่อคุณ ช่องสีแดงคือเลขที่ชื่อคุณไม่มี เป็นเรื่องที่ชีวิตให้คุณเรียนรู้ ช่องที่มีกรอบคือเลขที่ชื่อคุณมีมากที่สุด เป็นแรงขับที่แรงที่สุดของคุณ',
  lessons: ['เรื่องที่ต้องเรียนรู้', 'บทเรียนกรรม'],
  passion: ['แรงขับที่แรงที่สุด', 'เลขความหลงใหลซ่อนเร้น'],
  subconscious: ['ใจนิ่งแค่ไหนเวลาเจอเรื่องฉุกเฉิน', 'เลขจิตใต้สำนึก'],
  subconsciousValue: (n) => `${n} จาก 9 (ยิ่งมากยิ่งใจนิ่ง)`,
  start: ['เริ่มต้นเรื่องต่างๆ แบบไหน', 'อักษรเปิด ตัวแรกของชื่อ'],
  finish: ['ปิดงานแบบไหน', 'อักษรปิด ตัวท้ายของชื่อตัว'],
  instinct: ['สัญชาตญาณแรกของคุณ', 'สระตัวแรก'],
  nameNow: 'ชื่อที่ใช้อยู่ตอนนี้',
  chaptersTitle: ['ชีวิตคุณสี่ช่วง', 'ช่วงรุ่งและบททดสอบ'],
  ages: 'อายุ',
  brings: ['ช่วงนี้นำอะไรมา', 'ช่วงรุ่ง'],
  workOn: ['เรื่องที่ต้องฝึก', 'บททดสอบ'],
  yearsTitle: ['ปีของคุณทีละปี', 'เลขปีส่วนตัว'],
  yearsNote: (y, m) => `ชีวิตวนเป็นรอบละเก้าปี แต่ละปีมีเลขและเรื่องเด่นของตัวเอง ปีเริ่มนับที่ 1 มกราคม (วิธีที่ใช้กันมากที่สุด) ปีนี้เป็นปีเลข ${y} เดือนนี้เป็นเดือนเลข ${m}`,
  essenceTitle: ['อะไรแต่งสีให้แต่ละปีของชีวิต', 'อักษรจรและเลขแก่นปี'],
  essenceNote: 'ตัวอักษรในชื่อผลัดกันเป็นเรื่องเด่นของแต่ละช่วงปี ชื่อตัวพูดถึงร่างกาย ชื่อกลางพูดถึงความคิด นามสกุลพูดถึงจิตใจ รวมกันเป็นเรื่องเด่นของแต่ละปี',
  body: 'กาย',
  mind: 'ความคิด',
  spirit: 'จิตใจ',
  yearTheme: ['เรื่องเด่นของช่วงนั้น', 'แก่นปี'],
  chaldeanTitle: ['วิธีนับแบบเก่า', 'แคลเดียน ตามแบบไคโร'],
  fromDay: 'จากวันเกิด',
  fromDate: 'จากวันเดือนปีเกิด',
  fromName: 'จากชื่อ',
  chaldeanNote: 'อ่านจากชื่อที่ใช้อยู่ ผลรวมที่เกิน 52 ลดลงโดยบวกเลขแต่ละหลัก',
}

export const PLAIN_NU_VIEW: Record<Lang, PlainNumerologyView> = { en: EN, th: TH }
