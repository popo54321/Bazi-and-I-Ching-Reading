import type { Element, Palace, Star } from '../../core/luoshu/index.ts'
import type { FormationId, MansionStar, Timeliness } from './flyingstars.ts'

export const PALACE_EN: Record<Palace, string> = { C: 'centre', NW: 'north-west', W: 'west', NE: 'north-east', S: 'south', N: 'north', SW: 'south-west', E: 'east', SE: 'south-east' }
export const PALACE_ZH: Record<Palace, string> = { C: '中宮', NW: '乾', W: '兌', NE: '艮', S: '離', N: '坎', SW: '坤', E: '震', SE: '巽' }
export const ELEMENT_EN: Record<Element, string> = { water: 'Water', wood: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal' }

export interface FlyingStarText {
  zh: string
  name: string
  /** What the star brings when it is in season. */
  timely: string
  /** What it brings out of season. */
  untimely: string
  /** Family member and body area linked to its trigram. */
  person: string
  body: string
}

/** The nine stars as they are read in Xuan Kong. */
export const STAR_FS: Record<Star, FlyingStarText> = {
  1: { zh: '一白貪狼', name: 'One White, the Greedy Wolf', timely: 'wisdom, career moves, fame through learning, helpful travel and new romance', untimely: 'worry, drifting, cold, kidney and ear strain, and romance that ends in gossip', person: 'middle son', body: 'kidneys, ears and blood' },
  2: { zh: '二黑巨門', name: 'Two Black, the Giant Door', timely: 'land, property, steady savings and a strong mother figure', untimely: 'illness and low energy (it is called the Sickness Star 病符), stomach upsets and worry for older women', person: 'mother', body: 'stomach and digestion' },
  3: { zh: '三碧祿存', name: 'Three Jade, the Quarrel Star', timely: 'drive, growth, winning competitions and new ventures', untimely: 'arguments, lawsuits, theft and harsh words', person: 'eldest son', body: 'liver, feet and nerves' },
  4: { zh: '四綠文曲', name: 'Four Green, the Literary Star', timely: 'study, writing, exams, good name and gentle romance', untimely: 'scandal, indecision, affairs and drifting plans', person: 'eldest daughter', body: 'thighs, breathing and the gall bladder' },
  5: { zh: '五黃廉貞', name: 'Five Yellow, the Emperor of Bad Luck', timely: 'power and command (only in Period 5)', untimely: 'accidents, illness, loss and setbacks that pile up; it is the heaviest star and should be kept quiet', person: 'no one; it rules the centre', body: 'the whole system, especially digestion and swellings' },
  6: { zh: '六白武曲', name: 'Six White, the Military Star', timely: 'authority, promotion, help from people above you and windfalls', untimely: 'loneliness at the top, stubbornness, legal trouble and head or lung strain', person: 'father', body: 'head, lungs and bones' },
  7: { zh: '七赤破軍', name: 'Seven Red, the Broken Soldier', timely: 'money through talk, sales, sharp minds and intuition', untimely: 'robbery, cuts, gossip and arguments, and mouth or lung trouble', person: 'youngest daughter', body: 'mouth, teeth and lungs' },
  8: { zh: '八白左輔', name: 'Eight White, the Left Assistant', timely: 'wealth, property, steady growth and good fortune for young people', untimely: 'mild stagnation and money tied up in property', person: 'youngest son', body: 'hands, back and joints' },
  9: { zh: '九紫右弼', name: 'Nine Purple, the Right Assistant', timely: 'celebration, fame, weddings, new beginnings and recognition', untimely: 'heat, temper, eye and heart strain and a higher fire risk', person: 'middle daughter', body: 'heart, eyes and blood pressure' },
}

export const TIMELINESS_TEXT: Record<Timeliness, { zh: string; en: string }> = {
  prosperous: { zh: '當旺', en: 'at its peak' },
  growing: { zh: '生氣', en: 'rising' },
  retreating: { zh: '退氣', en: 'fading' },
  dead: { zh: '死氣', en: 'out of season' },
  killing: { zh: '煞氣', en: 'harmful' },
}

/** Classic readings of star pairs (unordered), from the Flying Star rhymes (飛星賦, 紫白訣) as usually taught. */
export const PAIR_TEXT: Record<string, string> = {
  '1-1': 'Double water: deep thought and travel, but also drifting; good for study if the stars are in season',
  '1-2': 'Earth blocks water: worry about health (kidneys, women\'s health) and strain between couples',
  '1-3': 'Water feeds wood: fame and growth, a good pair for careers that need a public name',
  '1-4': 'The scholar pair (一四同宮，準發科名之顯): exams, writing, promotion through knowledge and romance',
  '1-5': 'Five poisons water: take care with kidneys, ears and reproductive health',
  '1-6': 'Metal feeds water: authority, clear thinking and rise through rank; very good for a study or office',
  '1-7': 'Metal feeds water: money through people and travel, but watch flirting and gossip',
  '1-8': 'Earth meets water: wealth through property, but the earth can muddy the water and cause tension with younger family',
  '1-9': 'Water and fire meet: when in season they balance and bring success; when not, they argue and strain the eyes or heart',
  '2-2': 'Double sickness: a tired, heavy area; keep it bright, clean and quiet',
  '2-3': 'The bull fight (鬥牛煞): quarrels, lawsuits and stubborn disputes, especially between mother and son',
  '2-4': 'Wood presses on earth: tension between women of the house and stomach upsets',
  '2-5': 'Sickness meets misfortune: the most worrying pair for health and money; keep this area still and use metal',
  '2-6': 'Earth feeds metal: property and wealth, with mother and father in step',
  '2-7': 'The fire pair of the River Chart (二七同道): money for women and good ideas when in season, fire risk when not',
  '2-8': 'Double earth: land and property; slow but solid gains, sometimes stubborn',
  '2-9': 'Fire feeds the Sickness Star: health worries grow stronger; avoid red and keep the area calm',
  '3-3': 'Double wood: lively and competitive; can turn into quarrels',
  '3-4': 'Double wood: travel and new ideas, but also wandering hearts',
  '3-5': 'Wood fights five: money loss and illness, often of the liver or feet',
  '3-6': 'Metal cuts wood: injury to the legs and disputes with people in power',
  '3-7': 'The piercing-the-heart pair (穿心煞): robbery, burglary and cuts; check locks and keep the area tidy',
  '3-8': 'Wood presses on earth: worry for children and the young, and stalled property deals',
  '3-9': 'Wood feeds fire: bright ideas and fame, but also hasty choices and a short temper',
  '4-4': 'Double wood: study and creativity, but scattered plans',
  '4-5': 'Five spoils the literary star: illness of the breath and skin, and scandal',
  '4-6': 'Metal cuts wood: harm to the eldest daughter or to women of the house; careful with travel',
  '4-7': 'Metal cuts wood: broken romance, injury from sharp objects and gossip among women',
  '4-8': 'Wood presses on earth: strain for young boys and slow progress at school',
  '4-9': 'The scholar\'s pair of the River Chart (四九為友): writing, design, exams and good reputation',
  '5-5': 'Double five: the heaviest area in the home; no digging, drilling or noise, and keep it quiet',
  '5-6': 'Metal drains five: trouble softened, though men of the house should take care of their health',
  '5-7': 'Metal drains five, but seven out of season adds mouth and stomach trouble',
  '5-8': 'Earth strengthens five: setbacks with property and joints; keep it still',
  '5-9': 'Fire fuels five: illness, heat and setbacks grow sharper; avoid red and candles here',
  '6-6': 'Double metal: authority and command, but also coldness and isolation',
  '6-7': 'The crossed swords pair (交劍煞): conflict, robbery and arguments, sometimes between partners',
  '6-8': 'The rich pair: wealth, promotion and steady fortune; one of the best combinations',
  '6-9': 'Fire burns heaven\'s gate (火燒天門): arguments with the head of the family and strain on the head and lungs',
  '7-7': 'Double metal: sharp talk; gossip and theft if out of season',
  '7-8': 'Earth feeds metal: money, romance between young people and good fortune for younger family',
  '7-9': 'Fire melts metal (回祿之災): fire risk and quarrels; check wiring and keep heat sources safe',
  '8-8': 'Double earth: property and steady wealth, but things move slowly',
  '8-9': 'Fire feeds earth: celebrations, weddings and good news',
  '9-9': 'Double fire: brightness and fame, but too much heat brings temper and fire risk',
}
export const pairText = (a: Star, b: Star) => PAIR_TEXT[`${Math.min(a, b)}-${Math.max(a, b)}`]

export const FORMATION_TEXT: Record<FormationId, { zh: string; en: string; text: string; good: boolean | null }> = {
  wangShanWangXiang: { zh: '旺山旺向', en: 'Prosperous mountain, prosperous facing', good: true, text: 'The period\'s star sits as mountain star at the back and as facing star at the front, exactly where each belongs. This is the best layout: health and people at the back, money at the front. Keep the back solid (a wall or higher ground) and the front open.' },
  shangShanXiaShui: { zh: '上山下水', en: 'Up the mountain, down into the water', good: false, text: 'The period\'s stars are reversed: the people star sits at the front and the money star at the back. Traditionally this harms health and wealth unless the outside fits it: open space or water behind the house and something solid in front can turn it round.' },
  shuangXingDaoXiang: { zh: '雙星到向', en: 'Double stars at the facing', good: true, text: 'Both period stars meet at the front. Money luck is good (旺財), while health and people luck are weaker. An open front with something solid, such as a wall or a tall building, a little further out helps.' },
  shuangXingDaoZuo: { zh: '雙星到坐', en: 'Double stars at the sitting', good: true, text: 'Both period stars meet at the back. Health and people luck are good (旺丁), money luck is weaker. Open space or water behind the house, or an active room at the back, helps the money side.' },
  fuYinMountain: { zh: '山星伏吟', en: 'Hidden groan of the mountain stars', good: false, text: 'Five went to the centre of the mountain stars and flew forwards, so every mountain star sits in its own palace. This doubles the qi and is read as stagnation and repeated trouble for health and people.' },
  fuYinFacing: { zh: '向星伏吟', en: 'Hidden groan of the facing stars', good: false, text: 'Five went to the centre of the facing stars and flew forwards, so every facing star sits in its own palace. This is read as stagnant money luck and repeated losses.' },
  fanYinMountain: { zh: '山星反吟', en: 'Reverse groan of the mountain stars', good: false, text: 'Five went to the centre of the mountain stars and flew backwards, so every star sits opposite its own palace. This is read as clashes and reversals for health and people.' },
  fanYinFacing: { zh: '向星反吟', en: 'Reverse groan of the facing stars', good: false, text: 'Five went to the centre of the facing stars and flew backwards, so every star sits opposite its own palace. This is read as sudden money reversals.' },
  parentString: { zh: '父母三般卦', en: 'Parent string', good: true, text: 'In every palace the three stars come from one family: 1-4-7, 2-5-8 or 3-6-9. The whole house is linked, and it is said to bring luck across all three periods of an era. It eases a weak formation such as up the mountain, down into the water.' },
  pearlString: { zh: '連珠三般卦', en: 'Pearl string', good: true, text: 'In every palace the three stars run in a row, like beads on a string (for example 7, 8, 9). The qi flows smoothly from one period to the next, and it softens a weak formation.' },
  heShiMountain: { zh: '山星合十', en: 'Sum of ten with the mountain stars', good: true, text: 'In every palace the base star and the mountain star add up to ten. The house\'s qi is linked as one, which is said to strengthen health and relationships.' },
  heShiFacing: { zh: '向星合十', en: 'Sum of ten with the facing stars', good: true, text: 'In every palace the base star and the facing star add up to ten. The house\'s qi is linked as one, which is said to strengthen money luck.' },
  heShiCouple: { zh: '夫婦合十', en: 'Couple sum of ten', good: true, text: 'In every palace the mountain and facing stars add up to ten, so the two charts work as partners.' },
}

export const MANSION_TEXT: Record<MansionStar, { zh: string; en: string; text: string; use: string }> = {
  shengQi: { zh: '生氣', en: 'Life Breath', text: 'your best direction, for success, wealth and drive', use: 'Face it when you work, negotiate or study for exams. A front door or main desk here is ideal.' },
  tianYi: { zh: '天醫', en: 'Heavenly Doctor', text: 'health, recovery and help from kind people', use: 'Point the head of the bed this way when you need rest or recovery, and use it for the kitchen stove\'s fire mouth in the old method.' },
  yanNian: { zh: '延年', en: 'Long Life', text: 'relationships, harmony at home and long life', use: 'Good for the bed or the sofa where the family gathers; face it in talks where you need goodwill.' },
  fuWei: { zh: '伏位', en: 'Stability', text: 'calm, clear thinking and personal growth', use: 'Good for meditation, study and quiet planning.' },
  huoHai: { zh: '禍害', en: 'Mishaps', text: 'small setbacks, petty quarrels and minor illness', use: 'Fine for a store room, bathroom or utility room.' },
  liuSha: { zh: '六煞', en: 'Six Killings', text: 'scandal, wasted effort and trouble in relationships', use: 'Fine for a toilet or store room; avoid facing it in meetings.' },
  wuGui: { zh: '五鬼', en: 'Five Ghosts', text: 'fire, theft and betrayal by people around you', use: 'Keep heat sources safe here; fine for a bathroom.' },
  jueMing: { zh: '絕命', en: 'Total Loss', text: 'the worst direction, for loss, illness and broken plans', use: 'Never sleep with your head this way or face it at work; a toilet here is said to "press down" the bad luck.' },
}

export const KUA_TEXT: Record<Star, { trigram: string; nature: string }> = {
  1: { trigram: '坎 Kan, Water', nature: 'Kan is the trigram of water in a ravine: deep, adaptable and good in a crisis' },
  2: { trigram: '坤 Kun, Earth', nature: 'Kun is the receptive earth: patient, caring and steady' },
  3: { trigram: '震 Zhen, Thunder', nature: 'Zhen is thunder in spring: quick to start, energetic and bold' },
  4: { trigram: '巽 Xun, Wind', nature: 'Xun is the gentle wind: persuasive, flexible and good with people' },
  5: { trigram: '中 centre', nature: 'the centre has no trigram' },
  6: { trigram: '乾 Qian, Heaven', nature: 'Qian is heaven: strong, principled and made to lead' },
  7: { trigram: '兌 Dui, Lake', nature: 'Dui is the joyful lake: sociable, persuasive and fond of pleasure' },
  8: { trigram: '艮 Gen, Mountain', nature: 'Gen is the still mountain: steady, patient and quietly determined' },
  9: { trigram: '離 Li, Fire', nature: 'Li is fire and brightness: clear-sighted, warm and seen by others' },
}

/** The twelve day officers of the Tong Shu (建除十二神). Keys are the simplified forms lunar-typescript returns. */
export const OFFICER_TEXT: Record<string, { zh: string; en: string; text: string }> = {
  建: { zh: '建', en: 'Establish', text: 'good for starting plans, meetings and taking up a post; poor for breaking ground or moving' },
  除: { zh: '除', en: 'Remove', text: 'good for clearing out, cleaning, ending bad habits and seeing a doctor' },
  满: { zh: '滿', en: 'Full', text: 'good for gatherings, deals and filling stores; poor for medical treatment and lawsuits' },
  平: { zh: '平', en: 'Balance', text: 'an even day for repairs, paving and small jobs; poor for big new starts' },
  定: { zh: '定', en: 'Stable', text: 'good for settling things: contracts, engagements, hiring and moving in' },
  执: { zh: '執', en: 'Initiate', text: 'good for building, planting and collecting debts; poor for moving and travel' },
  破: { zh: '破', en: 'Destruction', text: 'the month breaker day: avoid all important starts; fine only for demolition' },
  危: { zh: '危', en: 'Danger', text: 'take care with heights, travel and risky moves; small ceremonies are fine' },
  成: { zh: '成', en: 'Success', text: 'one of the best days for most starts: opening, moving, weddings, signing' },
  收: { zh: '收', en: 'Receive', text: 'good for collecting money, buying and storing; poor for funerals and medical treatment' },
  开: { zh: '開', en: 'Open', text: 'good for opening a business, starting work, moving in and weddings; poor for burials' },
  闭: { zh: '閉', en: 'Close', text: 'a closing day: fine for building walls and filling holes, poor for new starts' },
}

/** What a sector suits, from its mountain star (people) and facing star (money). */
export const ROOM_TEXT = {
  door: 'main door, entrance or a busy living area',
  work: 'home office, desk or any room where you earn money',
  bed: 'bedroom or a quiet study',
  quiet: 'store room, bathroom or a room you use little',
  kitchen: 'kitchen (fire is welcome here)',
}

/** Bridging element (通關) cures, in words that do not need shopping. */
export const ELEMENT_CURE: Record<Element, string> = {
  metal: 'metal: metal objects you already own (a brass bowl, a metal lamp, coins in a dish), white, grey or gold colours, and round shapes',
  water: 'water: a clean bowl of water or a small fountain kept fresh, blue or black colours and wavy shapes',
  wood: 'wood: healthy green plants, green colours and tall shapes',
  fire: 'fire: warm lighting, red or purple colours and triangular shapes',
  earth: 'earth: stones, ceramics, yellow or beige colours and square shapes',
}

export const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const SOLAR_MONTH_START = ['4 Feb', '6 Mar', '5 Apr', '5 May', '6 Jun', '7 Jul', '7 Aug', '8 Sep', '8 Oct', '7 Nov', '7 Dec', '6 Jan']
