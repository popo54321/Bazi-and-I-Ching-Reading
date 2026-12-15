// Everyday-English pieces for the Bazi reading's plain mode.
// No art terms, no Chinese script, no percentages: these are read by people
// who have never seen a birth chart. The detailed text keeps the terms.
import type { Element, Stem, TenGod } from '../shared/ganzhi'
import type { PillarKey } from '../shared/analysis'
import type { Verdict } from '../shared/flow'
import { DAY_MASTER, ELEMENT_LIFE } from './texts'

export const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
/** Joins phrases that may hold "and" themselves, e.g. "x, as well as y". */
export const alsoList = (xs: string[], joiner = ', as well as ') => xs.join(joiner)
/** Splits lists such as "3 and 8" or "Centre, North-east and South-west" and joins them as one list. */
export const flatList = (xs: string[]) => list([...new Set(xs.flatMap((x) => x.split(/, | and /)))])
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
const noStop = (t: string) => t.replace(/[.\s]+$/, '')

/** What each element stands for, in everyday words. */
export const ELEMENT_PLAIN: Record<Element, { means: string; short: string }> = {
  Wood: { means: 'growth and learning', short: 'growth' },
  Fire: { means: 'warmth and being seen', short: 'warmth' },
  Earth: { means: 'steadiness and routine', short: 'routine' },
  Metal: { means: 'order and clear rules', short: 'structure' },
  Water: { means: 'rest, reflection and flow', short: 'calm' },
}
/** An element name with its everyday meaning, e.g. "Wood (growth and learning)". */
export const elx = (e: Element) => `${e} (${ELEMENT_PLAIN[e].means})`

/** The first few items of a comma list such as ELEMENT_LIFE.work. */
export const firstItems = (s: string, n: number) => list(s.split(/, | and /).slice(0, n))

/** The nature of each day stem, split into a short trait and the rest. */
export function selfNature(stem: Stem): { image: string; trait: string; rest: string; gifts: string } {
  const d = DAY_MASTER[stem]
  const [first, ...rest] = d.nature.split(/(?<=\.)\s+/)
  return { image: d.image, trait: low(noStop(first)), rest: rest.join(' '), gifts: low(noStop(d.strengths)) }
}

export const STEM_TIP: Record<Stem, string> = {
  甲: 'Growth needs pruning, so take advice on board and let plans change when they need to.',
  乙: 'Decide what you will not give up, so keeping the peace never costs you yourself.',
  丙: 'Pace yourself and promise only what you can keep.',
  丁: 'Protect your energy, and say what worries you instead of carrying it alone.',
  戊: 'Do not let calm turn into standing still. Try one new thing each season.',
  己: 'Set limits, so caring for others never wears you out.',
  庚: 'Soften how you say hard things, and people will hear you better.',
  辛: 'Take criticism as polish rather than an attack, and let good enough be good enough.',
  壬: 'Pick clear goals, so your energy flows somewhere useful.',
  癸: 'Trust your instincts and speak up, even when staying quiet feels easier.',
}

export const POLARITY_PLAIN = {
  Yang: 'You tend to act openly and directly, putting your energy out into the world.',
  Yin: 'You tend to work quietly and subtly, shaping things from the inside.',
} as const

export const PATTERN_PLAIN: Record<TenGod, string[]> = {
  比肩: ['You are self-made and independent.', 'You do best running your own show or as a trusted specialist, with a clear goal to aim your strength at.'],
  劫财: ['You are fierce, competitive and brave, and you thrive under pressure.', 'Roles with real responsibility suit you. Guard your money from snap decisions.'],
  食神: ['You are talented, easy-going and expressive.', 'Creative work, food or teaching suit you, and what you enjoy can turn into income.'],
  伤官: ['You are bright, outspoken and original.', 'You shine with new ideas and independent work, so mind your words with bosses and rules.'],
  偏财: ['You are generous, sociable and quick to spot an opportunity.', 'Business and sales suit you. Money tends to come in waves, so plan for the quiet spells.'],
  正财: ['You are practical, hard-working and careful with money.', 'Steady careers and step-by-step progress suit you best.'],
  七杀: ['You are bold, decisive and drawn to a challenge.', 'You rise through pressure and competition once you learn to steer that drive.'],
  正官: ['You are responsible, principled and respected.', 'Structured careers and leadership roles suit you, and your good name is your biggest asset.'],
  偏印: ['You are unconventional, intuitive and a deep thinker.', 'Specialist knowledge, research or healing work suit you.'],
  正印: ['You are thoughtful and kind, and good mentors tend to turn up.', 'Study, qualifications and caring roles suit you, and help usually arrives when you need it.'],
}

/** Each of the ten roles in everyday words: as a trait, and as the theme of a period. */
export const ROLE_PLAIN: Record<TenGod, { trait: string; theme: string; tip: string }> = {
  比肩: { trait: 'You have a strong sense of self and loyal friends, and you like doing things your own way.', theme: 'friends, partners and some healthy competition', tip: 'Keep shared money clear.' },
  劫财: { trait: 'You are competitive and persuasive, and happy to take a risk.', theme: 'bold moves and rivalry', tip: 'Be careful with spending and lending.' },
  食神: { trait: 'You have talent and good taste, and you can turn what you enjoy into income.', theme: 'creativity, enjoyment and better health', tip: 'Start work you really enjoy.' },
  伤官: { trait: 'You are clever and expressive, full of original ideas, and not keen on rules.', theme: 'fresh ideas and breaking out of old routines', tip: 'Choose your words carefully with bosses and contracts.' },
  偏财: { trait: 'You are generous and good with people, and you spot opportunities.', theme: 'opportunities, side income and a busy social life', tip: 'Do not stretch yourself too thin.' },
  正财: { trait: 'You are hard-working and careful with money, and you value security.', theme: 'steady earnings and responsibility', tip: 'Save steadily and keep your promises.' },
  七杀: { trait: 'You are brave and ambitious, and pressure tends to bring out your best.', theme: 'big tests and chances to take charge', tip: 'Prepare well and keep an eye on stress.' },
  正官: { trait: 'You are responsible and fair, and people respect you for it.', theme: 'recognition, promotion and commitments', tip: 'Play by the rules and keep your word.' },
  偏印: { trait: 'You think in unusual ways and are drawn to deep or niche subjects.', theme: 'study, research and quiet time alone', tip: 'Build a special skill, but stay in touch with people.' },
  正印: { trait: 'You are kind and keen to learn, and mentors and family tend to back you.', theme: 'help from mentors, learning and rest', tip: 'Accept help, but do not drift.' },
}

export const MISSING_ROLE_PLAIN: Record<string, string> = {
  Wealth: 'Money tends to come through effort and good timing rather than easily.',
  Influence: 'You prefer freedom to hierarchy, so build your own discipline.',
  Output: 'Make a point of turning your ideas into something real.',
  Resource: 'You learn by doing and rely on yourself more than on mentors.',
  Companion: 'You work best with a few trusted partners.',
}

export const WORK_PLAIN: Record<string, string> = {
  Influence: 'organisations with clear ranks, management or public service',
  Output: 'creative, technical or teaching work where your skills show',
  Wealth: 'business, sales and anything with clear targets and rewards',
  Resource: 'education, advice, research or care work',
  Companion: 'partnerships, working for yourself and peer networks',
}

/** Each part of the chart as an area of life. */
export const AREA_PLAIN: Record<PillarKey, string> = {
  year: 'childhood',
  month: 'young adulthood',
  day: 'your partnership',
  hour: 'later life',
}
export const AREA_SHORT: Record<PillarKey, string> = {
  year: 'your family roots',
  month: 'your working life',
  day: 'your home life',
  hour: 'your later years',
}

export const VERDICT_PLAIN: Record<Verdict, { stretch: string; year: string; tip: string }> = {
  favourable: { stretch: 'supportive', year: 'a good year for you', tip: 'Effort tends to pay off, so push ahead with plans that matter.' },
  mixed: { stretch: 'mixed', year: 'a mixed year', tip: 'Results depend on timing and choices, so pick your moments.' },
  challenging: { stretch: 'demanding', year: 'a year to tread carefully', tip: 'Move carefully, look after your health and money, and build skills rather than take big risks.' },
}

/** Symbolic stars as everyday phrases. */
export const STAR_PLAIN: Record<string, string> = {
  天乙貴人: 'helpful people who turn up when you need them',
  太極貴人: 'a pull towards philosophy and deep study',
  文昌: 'a gift for study, writing and exams',
  祿神: 'steady income and self-reliance',
  羊刃: 'strong drive that can tip into rashness',
  紅艷: 'charm and romantic appeal',
  金輿: 'comfort and a supportive partner',
  桃花: 'charm, popularity and romance',
  驛馬: 'travel, moves and change',
  華蓋: 'an artistic, spiritual side that enjoys time alone',
  將星: 'natural leadership',
  劫煞: 'sudden losses or competition',
  亡神: 'hidden worries or scheming around you',
  孤辰: 'an independent streak that can feel lonely',
  寡宿: 'a self-contained nature that makes closeness take effort',
  天德貴人: 'protection, with trouble often sorting itself out',
  月德貴人: 'kindness that comes back to you',
  天醫: 'a gift for healing and care',
  紅鸞: 'romance and marriage luck',
  天喜: 'celebrations and good news',
  學堂: 'learning that comes easily',
  國印貴人: 'trust and official roles',
  福星貴人: 'comfort and small blessings in daily life',
  災煞: 'accidents or sudden trouble',
  天羅地網: 'spells of feeling stuck or delayed',
  魁罡: 'a strong will and decisive leadership',
  陰差陽錯: 'family and relationship ties that need extra care',
  十惡大敗: 'family money that may slip away',
  孤鸞: 'a marriage that needs patience and give and take',
  金神: 'a bold, sharp edge',
  日德: 'a kind nature and good conduct',
}

export const PALACE_PLAIN: Record<string, string> = {
  胎元: 'the health you were born with',
  胎息: 'your private inner self',
  命宮: 'how others see you',
  身宮: 'what you build later in life',
}

export const colours = (es: Element[]) => es.map((e) => ELEMENT_LIFE[e].colours).join(', or ')
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
