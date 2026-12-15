// Chinese almanac (通勝 / 黃曆) facts for a date, from lunar-typescript:
// suitable and unsuitable activities, the day's guardian god (Yellow or Black Path),
// the 12 Officers, the 28 Mansions, good and bad spirits, and the hours.
import { Solar } from 'lunar-typescript'
import type { Branch, Stem } from '../shared/ganzhi'

/** English for the almanac's activity words (simplified Chinese, as the library returns them). */
export const ACTIVITY_EN: Record<string, string> = {
  嫁娶: 'Wedding', 冠笄: 'Coming-of-age rite', 祭祀: 'Ancestor offerings', 祈福: 'Praying for blessings', 求嗣: 'Praying for children',
  雕刻: 'Carving', 开光: 'Consecrating statues', 安香: 'Setting up an altar', 出行: 'Travel', 入学: 'Starting school',
  修造: 'Repairs and building work', 动土: 'Breaking ground', 竖柱: 'Raising pillars', 上梁: 'Setting the main beam', 盖屋: 'Roofing',
  起基: 'Laying foundations', 安门: 'Fitting doors', 出火: 'Moving the altar out', 移徙: 'Moving house', 入宅: 'Moving into a new home',
  掘井: 'Digging a well', 造畜稠: 'Building animal pens', 安葬: 'Burial', 破土: 'Breaking ground for a grave', 除服: 'Ending mourning',
  成服: 'Wearing mourning clothes', 开市: 'Opening a business', 纳采: 'Betrothal gifts', 订盟: 'Engagement', 作灶: 'Building a stove',
  造庙: 'Building a temple', 造船: 'Building a boat', 经络: 'Weaving', 斋醮: 'Temple rites', 合脊: 'Closing the roof ridge',
  安碓磑: 'Setting up a mill', 行丧: 'Funeral procession', 沐浴: 'Ritual bathing', 破屋: 'Demolishing a house', 坏垣: 'Pulling down walls',
  馀事勿取: 'Nothing else', 探病: 'Visiting the sick', 纳财: 'Receiving money', 开池: 'Digging a pond', 安床: 'Placing a bed',
  交易: 'Trading and deals', 立券: 'Signing contracts', 畋猎: 'Hunting', 结网: 'Making nets', 理发: 'Haircut',
  放水: 'Releasing water', 拆卸: 'Dismantling', 移柩: 'Moving a coffin', 启钻: 'Opening a grave', 伐木: 'Felling trees',
  纳畜: 'Buying livestock or pets', 入殓: 'Placing in a coffin', 修坟: 'Repairing a grave', 立碑: 'Setting up a headstone', 无: 'None',
  解除: 'Cleansing rites', 诸事不宜: 'Nothing is suitable', 栽种: 'Planting', 造桥: 'Building a bridge', 裁衣: 'Making clothes',
  置产: 'Buying property', 治病: 'Medical treatment', 教牛马: 'Training animals', 针灸: 'Acupuncture', 塑绘: 'Painting and sculpture',
  定磉: 'Setting foundation stones', 谢土: 'Thanking the earth', 牧养: 'Raising animals', 平治道涂: 'Road works', 出货财: 'Sending out goods or money',
  词讼: 'Lawsuits', 捕捉: 'Catching pests', 进人口: 'Hiring staff or adopting', 会亲友: 'Meeting friends and family', 合帐: 'Hanging bed curtains',
  问名: 'Asking names (match-making)', 挂匾: 'Hanging a signboard', 作梁: 'Making beams', 开仓: 'Opening a warehouse', 安机械: 'Installing machinery',
  整手足甲: 'Cutting nails', 补垣: 'Repairing walls', 塞穴: 'Blocking holes', 断蚁: 'Pest control', 开柱眼: 'Drilling pillar holes',
  架马: 'Setting up scaffolding', 修饰垣墙: 'Decorating walls', 造车器: 'Building vehicles', 求医: 'Seeing a doctor', 开生坟: 'Preparing a grave in life',
  合寿木: 'Making a coffin in life', 扫舍: 'House cleaning', 取渔: 'Fishing', 习艺: 'Learning a skill', 赴任: 'Starting a new post',
  造仓: 'Building a storehouse', 修门: 'Repairing doors', 开厕: 'Building a toilet', 开渠: 'Digging channels', 筑堤: 'Building embankments',
  割蜜: 'Harvesting honey', 归岫: 'Returning to retreat', 普渡: 'Universal salvation rite', 纳婿: 'Welcoming a son-in-law', 归宁: 'Visiting parents after marriage',
  分居: 'Moving apart', 求财: 'Seeking wealth', 见贵: 'Meeting important people', 订婚: 'Engagement', 酬神: 'Thanking the gods',
  上任: 'Taking office', 乘船: 'Boat travel', 雇佣: 'Hiring staff', 造葬: 'Building a tomb', 修仓: 'Repairing a storehouse', 安葬破土: 'Burial', 入仓: 'Storing goods',
}

export const enActivity = (zh: string) => ACTIVITY_EN[zh] ?? zh

export const OFFICER_EN: Record<string, { en: string; good: boolean | null }> = {
  建: { en: 'Establish', good: null }, 除: { en: 'Remove', good: true }, 满: { en: 'Full', good: null }, 平: { en: 'Balance', good: null },
  定: { en: 'Stable', good: true }, 执: { en: 'Initiate', good: true }, 破: { en: 'Destruction', good: false }, 危: { en: 'Danger', good: true },
  成: { en: 'Success', good: true }, 收: { en: 'Receive', good: null }, 开: { en: 'Open', good: true }, 闭: { en: 'Close', good: false },
}

export const HOUR_RANGES: Record<Branch, string> = {
  子: '23:00–01:00', 丑: '01:00–03:00', 寅: '03:00–05:00', 卯: '05:00–07:00', 辰: '07:00–09:00', 巳: '09:00–11:00',
  午: '11:00–13:00', 未: '13:00–15:00', 申: '15:00–17:00', 酉: '17:00–19:00', 戌: '19:00–21:00', 亥: '21:00–23:00',
}

export interface AlmanacHour {
  stem: Stem
  branch: Branch
  range: string
  /** Yellow Path (黃道) hour */
  lucky: boolean
  god: string
  /** Branch that clashes this hour. */
  clashes: Branch
  yi: string[]
  ji: string[]
}

export interface Almanac {
  date: string
  yi: string[]
  ji: string[]
  officer: string
  officerEn: string
  officerGood: boolean | null
  god: string
  /** Yellow Path (黃道) day when true, Black Path (黑道) when false. */
  yellowPath: boolean
  mansion: string
  mansionLucky: boolean
  goodSpirits: string[]
  badSpirits: string[]
  /** The day branch's opposite: people of this animal should take care. */
  clashBranch: Branch
  clashDesc: string
  shaDirection: string
  directions: { joy: string; wealth: string; nobleman: string }
  pengZu: string[]
  hours: AlmanacHour[]
}

const DIR_EN: Record<string, string> = { 震: 'East', 兑: 'West', 离: 'South', 坎: 'North', 巽: 'South-east', 坤: 'South-west', 乾: 'North-west', 艮: 'North-east', 中: 'Centre' }

export function almanacFor(year: number, month: number, day: number): Almanac {
  const l = Solar.fromYmd(year, month, day).getLunar()
  const off = l.getZhiXing()
  const times = l.getTimes()
  const seen = new Set<string>()
  const hours: AlmanacHour[] = []
  // The library lists early 子 (00:00) and late 子 (23:00); keep one 子 entry, the early one.
  for (const t of times) {
    const z = t.getZhi() as Branch
    if (seen.has(z)) continue
    seen.add(z)
    hours.push({
      stem: t.getGan() as Stem,
      branch: z,
      range: HOUR_RANGES[z],
      lucky: t.getTianShenLuck() === '吉',
      god: t.getTianShen(),
      clashes: t.getChong() as Branch,
      yi: t.getYi(),
      ji: t.getJi(),
    })
  }
  const dir = (s: string) => DIR_EN[s] ?? s
  return {
    date: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    yi: l.getDayYi(),
    ji: l.getDayJi(),
    officer: off,
    officerEn: OFFICER_EN[off]?.en ?? off,
    officerGood: OFFICER_EN[off]?.good ?? null,
    god: l.getDayTianShen(),
    yellowPath: l.getDayTianShenLuck() === '吉',
    mansion: l.getXiu(),
    mansionLucky: l.getXiuLuck() === '吉',
    goodSpirits: l.getDayJiShen(),
    badSpirits: l.getDayXiongSha(),
    clashBranch: l.getDayChong() as Branch,
    clashDesc: l.getDayChongDesc(),
    shaDirection: l.getDaySha(),
    directions: { joy: dir(l.getDayPositionXi()), wealth: dir(l.getDayPositionCai()), nobleman: dir(l.getDayPositionYangGui()) },
    pengZu: [l.getPengZuGan(), l.getPengZuZhi()],
    hours,
  }
}
