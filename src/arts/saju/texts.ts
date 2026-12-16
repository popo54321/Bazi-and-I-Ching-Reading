// Interpretation texts for the Korean Saju reading. Traditional meanings, plain English.
import type { Structure } from '../bazi/strength.ts'
import type { Element, Stem, TenGod } from '../../core/ganzhi/index.ts'
import type { Shinsal12 } from './sinsal.ts'

/** The Korean image of each day stem (일간), as Korean teachers describe it. */
export const ILGAN: Record<Stem, { ko: string; image: string }> = {
  甲: { ko: '갑목', image: 'a great tree (큰 나무)' },
  乙: { ko: '을목', image: 'flowers and grass (화초)' },
  丙: { ko: '병화', image: 'the sun (태양)' },
  丁: { ko: '정화', image: 'a candle or lamplight (촛불)' },
  戊: { ko: '무토', image: 'a great mountain (큰 산)' },
  己: { ko: '기토', image: 'a rice field or garden soil (논밭)' },
  庚: { ko: '경금', image: 'a rock or raw iron (바위, 무쇠)' },
  辛: { ko: '신금', image: 'a jewel or fine blade (보석)' },
  壬: { ko: '임수', image: 'the sea or a great river (바다)' },
  癸: { ko: '계수', image: 'rain and dew (비, 이슬)' },
}

/** What a strong presence of each 십성 group shows in the chart. */
export const GROUP_TEXT: Record<Structure, { heavy: string; none: string; work: string; money: string }> = {
  Companion: {
    heavy: '비겁 (比劫, peers) is heavy: you are self-willed, independent and competitive, loyal to friends but reluctant to take orders',
    none: 'there is no 비겁 (peers) in sight, so you may lack backup and push on alone; partners and teams count for more than you may think',
    work: 'independent work, your own business, sport, sales against targets, or any role where you answer to yourself',
    money: 'money is shared with or contested by others, so keep finances separate from friendship and avoid lending or guaranteeing loans (보증)',
  },
  Output: {
    heavy: '식상 (食傷, output) is heavy: you are expressive, inventive and quick to speak; you need an outlet for talent and dislike being boxed in',
    none: 'there is no 식상 (output), so you may keep ideas to yourself; practise showing your work and speaking up',
    work: 'creative, technical or teaching work, food and hospitality, media, research and development, or anything where skill turns into product',
    money: 'income follows skill: the more you make and show, the more you earn',
  },
  Wealth: {
    heavy: '재성 (財星, wealth) is heavy: you are practical, results-minded and good with resources and people, with a strong eye for opportunity',
    none: 'there is no 재성 (wealth) in sight, so money and practical results matter less to you than ideas, ideals or people; budgeting is a skill to learn',
    work: 'business, finance, trading, management of budgets and assets, or sales',
    money: 'you have a natural sense for money; the question is keeping it, not finding it',
  },
  Influence: {
    heavy: '관성 (官星, authority) is heavy: you are dutiful, rule-aware and sensitive to reputation; pressure from duty and others can weigh on you',
    none: 'there is no 관성 (authority), so you prefer freedom to hierarchy; self-discipline has to come from within',
    work: 'public service, large organisations, law, the military or police, management and any role with a title and a structure',
    money: 'income comes most steadily through a post, a salary and recognised status',
  },
  Resource: {
    heavy: '인성 (印星, resource) is heavy: you are thoughtful, learned and protected, but can overthink, wait for support or start late',
    none: 'there is no 인성 (resource), so you learn by doing rather than by study, and rely on yourself rather than on mentors',
    work: 'education, research, writing, counselling, licences and qualifications, property or any role that rewards knowledge',
    money: 'money comes through documents, qualifications, property and the backing of institutions',
  },
}

/** 십성 one-liners in Korean practice. */
export const GOD_TEXT: Record<TenGod, string> = {
  比肩: 'self, peers, independence and equal partners',
  劫财: 'rivals, bold moves, competition and money that comes and goes',
  食神: 'talent, food, enjoyment, steady creative output and health',
  伤官: 'sharp expression, rebellion, performance and new ideas',
  偏财: 'big money, business, trading and travel',
  正财: 'salary, savings and careful management',
  七杀: 'pressure, challenge, power and risk',
  正官: 'post, title, rules and reputation',
  偏印: 'unusual knowledge, intuition, spirituality and specialist skills',
  正印: 'study, mother, documents, licences, property and protection',
}

/** Spouse themes added for the gender whose spouse star the ten god is. */
const SPOUSE_TAIL: Partial<Record<TenGod, { male?: string; female?: string }>> = {
  偏财: { male: 'romance' },
  正财: { male: 'the wife' },
  七杀: { female: 'a lover' },
  正官: { female: 'the husband' },
}
export function godText(g: TenGod, gender: string): string {
  const t = SPOUSE_TAIL[g]
  const extra = gender === 'male' ? t?.male : gender === 'female' ? t?.female : undefined
  return extra ? `${GOD_TEXT[g]}, and ${extra}` : GOD_TEXT[g]
}

/** 12운성 of the day stem in a branch. */
export const STAGE_TEXT: Record<string, string> = {
  长生: 'a fresh start: growing, curious and well received',
  沐浴: 'restless and attractive: tastes, romance and change, with some instability',
  冠带: 'ambitious and proud: dressing up for the world and wanting recognition',
  临官: 'independent and capable: standing on your own feet at full strength',
  帝旺: 'at the peak: strong will and leadership, with a risk of going too far',
  衰: 'past the peak: mature, careful and experienced, better at advising than charging',
  病: 'sensitive and caring: imaginative, empathic, careful with energy',
  死: 'quiet and deep: focused, studious and steady, best at one thing done well',
  墓: 'storing and saving: careful with resources, with a talent for research and keeping things',
  绝: 'breaking off: sudden changes and fresh beginnings, quick to switch direction',
  胎: 'seed time: plans and hopes forming, new ideas, a need for protection',
  养: 'being nurtured: gentle, helped by others, slow and safe growth',
}

/** 12신살 meanings. */
export const SHINSAL12_TEXT: Record<Shinsal12, string> = {
  겁살: 'sudden loss or being pressed by others; also boldness and the nerve to take things on',
  재살: 'confinement or disputes (also called 수옥살, prison star); also strategy and quick wit',
  천살: 'things beyond your control, such as weather and fate; a pull towards faith and patience',
  지살: 'leaving home, moving and starting out; local travel and new ground',
  연살: 'peach blossom (도화살): charm, popularity and romance; also art and style',
  월살: 'a dry patch where things stall; patience pays and old matters resolve',
  망신살: 'exposure and loss of face; also boldness that makes your name known',
  장성살: 'the general: leadership, authority and pride',
  반안살: 'the saddle: promotion, comfort and recognition after effort',
  역마살: 'the travelling horse: travel, moves, trade and work abroad',
  육해살: 'small troubles and fatigue; also caring and healing instincts',
  화개살: 'the canopy: art, religion, study and a love of solitude',
}

/** Special 신살 meanings. */
export const SHINSAL_TEXT: Record<string, string> = {
  천을귀인: 'the greatest of the noble stars: helpers appear in time of need and trouble tends to turn out well',
  문창귀인: 'a scholar star: quick learning, writing and success in exams',
  양인살: 'the blade: courage, drive and a fierce temper; suits medicine, law, the armed forces or other precise, surgical work, and is a reason to drive carefully',
  백호살: 'the white tiger: strong energy that can bring sudden accidents or blood-related events to the relative of that pillar; channel it into demanding, precise work',
  괴강살: 'a commanding star: strong will, intelligence and leadership; extremes of fortune, and a need for give and take in marriage',
  귀문관살: 'the ghost gate: sharp intuition, sensitivity and nervous energy; sleep, rest and a steady routine keep it in balance',
  원진살: 'resentment: irritation and grudges between the people of those pillars, often with a partner or family; patience and space help',
  홍염살: 'red allure: charm and sex appeal that draws people in',
  현침살: 'the needle: a sharp mind and sharp tongue, precision and skill with fine tools, such as medicine, design, IT or tailoring',
}

/** How each relation type reads. */
export const RELATION_TEXT: Record<string, string> = {
  천간합: 'a bond and attraction between those parts of life; it can also tie you down',
  천간충: 'clashing ideas and choices between those parts of life',
  육합: 'a close, quiet bond; help comes from those people or areas',
  충: 'clash and movement: change, moves and friction between those parts of life',
  형: 'punishment: friction, legal or health matters, or harsh lessons that refine you',
  자형: 'self-punishment: being hard on yourself',
  파: 'breaking: plans or ties that crack and need repair',
  해: 'harm: hidden irritations and misunderstandings',
  원진: 'resentment: love-hate tension that needs space and patience',
  삼합: 'a full three-way union: a strong shared aim and good teamwork',
  반합: 'a half union: a partial bond that brings the element forward',
  방합: 'a seasonal union: the element becomes very strong',
  삼형: 'a full punishment: a serious test that toughens you, in law, health or power',
}

/** Spouse palace (배우자궁): the day branch's main ten god. */
export const SPOUSE_PALACE: Record<TenGod, string> = {
  比肩: 'a partner who is like a friend and an equal; you share much but may compete',
  劫财: 'a lively, strong-willed partner; keep money matters clear between you',
  食神: 'an easy-going, caring partner and a comfortable home life',
  伤官: 'a clever, outspoken partner; words can sting, so kindness matters',
  偏财: 'a sociable, generous partner; life together is active and outward-looking',
  正财: 'a sensible, home-making partner who manages money well',
  七杀: 'a forceful, dynamic partner; the bond is strong but can feel like pressure',
  正官: 'a proper, responsible partner who brings order and status',
  偏印: 'an unusual, independent-minded partner; respect each other’s space',
  正印: 'a nurturing, supportive partner, almost like family from the start',
}

export const ELEMENT_HEALTH: Record<Element, string> = {
  Wood: 'liver, gallbladder, eyes, tendons and nerves',
  Fire: 'heart, circulation, blood pressure and eyes',
  Earth: 'stomach, spleen and digestion',
  Metal: 'lungs, large intestine, skin and breathing',
  Water: 'kidneys, bladder, bones, ears and hormones',
}

/** Korean five-element correspondences used for 개운 (luck-raising). */
export const ELEMENT_LUCK: Record<Element, { colour: string; direction: string; numbers: string; season: string; habit: string }> = {
  Wood: { colour: 'green and blue-green (청색)', direction: 'east', numbers: '3 and 8', season: 'spring', habit: 'walks among trees, plants at home, morning routines, learning something new' },
  Fire: { colour: 'red, pink and purple (적색)', direction: 'south', numbers: '2 and 7', season: 'summer', habit: 'sunlight, warm food, lively company, speaking and showing your work' },
  Earth: { colour: 'yellow, beige and brown (황색)', direction: 'the centre, north-east and south-west', numbers: '5 and 10', season: 'the turn of each season', habit: 'regular meals, gardening, keeping promises and a steady home base' },
  Metal: { colour: 'white, silver and gold (백색)', direction: 'west', numbers: '4 and 9', season: 'autumn', habit: 'decluttering, clear rules, breathing exercise and finishing what you start' },
  Water: { colour: 'black, navy and deep blue (흑색)', direction: 'north', numbers: '1 and 6', season: 'winter', habit: 'swimming, enough sleep, reading and quiet reflection, being near water' },
}

export const VERDICT_KO = {
  favourable: '좋음 (helpful)',
  mixed: '보통 (mixed)',
  challenging: '주의 (take care)',
} as const

/** Fields of work for each element, for the work section. */
export const ELEMENT_FIELDS: Record<Element, string> = {
  Wood: 'education, publishing, design, fashion, plants, wellness and social work',
  Fire: 'media, marketing, IT and electronics, energy, food, beauty and entertainment',
  Earth: 'property, construction, agriculture, HR, consulting, insurance and administration',
  Metal: 'finance, law, engineering, machinery, cars, jewellery and management',
  Water: 'trade, logistics, travel, communication, research and drinks',
}

export const NUMBER_WORDS: Record<number, string> = { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven' }
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
