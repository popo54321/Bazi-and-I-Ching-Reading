// Plain words for the four-pillars grid on the chart page: an everyday name for
// each Na Yin image and a one-line help for each row, so the grid makes sense
// without knowing Bazi. The Chinese terms stay as small notes.
import type { Lang } from '../i18n/lang'
import type { PillarKey } from '../shared/analysis'

export interface PlainChartWords {
  intro: string
  /** What each pillar stands for in life. */
  column: Record<PillarKey, string>
  row: {
    god: [string, string]
    stem: [string, string]
    branch: [string, string]
    hidden: [string, string]
    naYin: [string, string]
    stage: [string, string]
    selfSitting: [string, string]
    stars: [string, string]
  }
  naYin: Record<string, string>
  you: string
}

const EN: PlainChartWords = {
  intro:
    'Your birth moment written as four columns: year, month, day and hour. Each column has a top character and a bottom one, and each character belongs to one of five elements (wood, fire, earth, metal, water). The top character of the day column stands for you; every other character is read by how it relates to you.',
  column: { year: 'family roots', month: 'work and parents', day: 'you and your partner', hour: 'children and the future' },
  row: {
    god: ['Role in your life', 'ten gods 十神'],
    stem: ['Top character', 'heavenly stem 天干'],
    branch: ['Bottom character and animal', 'earthly branch 地支'],
    hidden: ['Hidden influences', 'hidden stems 藏干'],
    naYin: ['Picture of the column', 'Na Yin 纳音'],
    stage: ['Your strength here', 'stage 星運'],
    selfSitting: ['The column’s own strength', 'self-sitting 自坐'],
    stars: ['Special stars', 'shen sha 神煞'],
  },
  naYin: {
    海中金: 'gold under the sea', 沙中金: 'gold in sand', 炉中火: 'furnace fire', 山下火: 'fire below the hill', 大林木: 'great forest',
    平地木: 'tree on open ground', 路旁土: 'roadside earth', 壁上土: 'earth in a wall', 剑锋金: 'sword-edge metal', 金箔金: 'gold leaf',
    山头火: 'fire on the hilltop', 覆灯火: 'lamp flame', 涧下水: 'mountain stream', 天河水: 'rain from the sky', 城头土: 'city-wall earth',
    大驿土: 'highway earth', 白蜡金: 'soft white metal', 钗钏金: 'jewellery gold', 杨柳木: 'willow', 桑柘木: 'mulberry',
    泉中水: 'spring water', 大溪水: 'wide creek', 屋上土: 'roof-tile earth', 沙中土: 'earth in sand', 霹雳火: 'lightning',
    天上火: 'sunlight', 松柏木: 'pine and cypress', 石榴木: 'pomegranate tree', 长流水: 'long river', 大海水: 'open ocean',
  },
  you: 'you',
}

const TH: PlainChartWords = {
  intro:
    'วันเวลาเกิดของคุณเขียนเป็นสี่เสา คือ ปี เดือน วัน และยาม แต่ละเสามีตัวอักษรบนและตัวอักษรล่าง และแต่ละตัวเป็นหนึ่งในห้าธาตุ (ไม้ ไฟ ดิน ทอง น้ำ) ตัวบนของเสาวันคือตัวคุณ ส่วนตัวอื่นๆ อ่านจากว่าเกี่ยวกับคุณอย่างไร',
  column: { year: 'รากเหง้าครอบครัว', month: 'งานและพ่อแม่', day: 'ตัวคุณและคู่ครอง', hour: 'ลูกและอนาคต' },
  row: {
    god: ['บทบาทในชีวิตคุณ', 'สิบเทพ 十神'],
    stem: ['ตัวบน', 'ก้านฟ้า 天干'],
    branch: ['ตัวล่างและนักษัตร', 'กิ่งดิน 地支'],
    hidden: ['พลังที่ซ่อนอยู่', 'ก้านแฝง 藏干'],
    naYin: ['ภาพของเสานี้', 'นาอิม 纳音'],
    stage: ['แรงของคุณในเสานี้', 'ระยะ 星運'],
    selfSitting: ['แรงของเสานี้เอง', 'นั่งเอง 自坐'],
    stars: ['ดาวพิเศษ', 'ซินซา 神煞'],
  },
  naYin: {
    海中金: 'ทองใต้ทะเล', 沙中金: 'ทองในทราย', 炉中火: 'ไฟในเตา', 山下火: 'ไฟตีนเขา', 大林木: 'ป่าใหญ่',
    平地木: 'ต้นไม้บนที่ราบ', 路旁土: 'ดินริมทาง', 壁上土: 'ดินในกำแพง', 剑锋金: 'คมดาบ', 金箔金: 'ทองคำเปลว',
    山头火: 'ไฟบนยอดเขา', 覆灯火: 'ไฟตะเกียง', 涧下水: 'น้ำในลำธาร', 天河水: 'น้ำฝนจากฟ้า', 城头土: 'ดินบนกำแพงเมือง',
    大驿土: 'ดินทางหลวง', 白蜡金: 'โลหะเนื้ออ่อน', 钗钏金: 'ทองรูปพรรณ', 杨柳木: 'ต้นหลิว', 桑柘木: 'ต้นหม่อน',
    泉中水: 'น้ำพุ', 大溪水: 'ลำห้วยใหญ่', 屋上土: 'ดินกระเบื้องหลังคา', 沙中土: 'ดินในทราย', 霹雳火: 'ฟ้าผ่า',
    天上火: 'แสงแดด', 松柏木: 'ต้นสน', 石榴木: 'ต้นทับทิม', 长流水: 'แม่น้ำสายยาว', 大海水: 'มหาสมุทร',
  },
  you: 'ตัวคุณ',
}

export const PLAIN_CHART: Record<Lang, PlainChartWords> = { en: EN, th: TH }
