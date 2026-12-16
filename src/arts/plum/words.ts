// Every word of the Plum Blossom I Ching reading and page, kept apart from the
// rules in cast.ts and reading.ts. English is here; Thai is in words.th.ts with
// the same shape. The reading code picks one set with pick(PLUM_WORDS, lang).
import type { Lang } from '../../i18n/lang'
import { ELEMENT_CN, type Element } from '../../core/ganzhi'
import { RELATION_INFO, STRENGTH_EN, type CastInput, type CastSteps, type Relation, type Strength, type Tone } from './cast'
import type { Hexagram, Trigram } from './data'
import {
  END_SHORT, LINE_PLAIN, NOW_SHORT, OUTLOOK_PLAIN, RELATION_END, RELATION_NOW, SEASON_OF, STRENGTH_PLAIN, TOPIC_OVERRIDE, TOPIC_PLAIN,
  castPlain, gistPlain, middlePlain, sentences,
} from './plainTexts'
import { DIRECTIONS, SIGN_GROUPS, type SignGroup } from './signs'
import { HEX_TEXT, LINE_POSITION, TOPIC_EN, TOPIC_RELATION, TRIGRAM_IMAGE, type Topic } from './texts'
import { TH } from './words.th'

export interface PlumWords {
  /** The hexagram's name beside its Chinese, e.g. "Retreat". */
  hexName: (h: Hexagram) => string
  /** The trigram's name beside its Chinese, e.g. "Heaven". */
  trigramName: (t: Trigram) => string
  /** "天山遯 (No. 33, Retreat)". */
  hexFull: (h: Hexagram) => string
  /** "乾 Heaven (Metal 金)". */
  tri: (t: Trigram) => string
  element: Record<Element, string>
  hexText: Record<number, { gist: string; advice: string }>
  linePosition: Record<number, string>
  topic: Record<Topic, string>
  topicRelation: Record<Topic, Record<Relation, string>>
  trigramImage: Record<string, string>
  relation: Record<Relation, { name: string; meaning: string }>
  /** What the other trigram does to you: "feeds you". */
  does: Record<Relation, string>
  position: Record<'upper' | 'lower', string>
  strength: Record<Strength, string>
  outlook: Record<Tone, string>
  /** The working of the cast, one line per step. */
  working: (input: CastInput, steps: CastSteps) => string[]

  // Plain mode
  outlookPlain: Record<Tone, { word: string; line: string }>
  topicPlain: Record<Topic, string>
  /** A topic's line for plain mode, as a finished sentence. */
  topicLinePlain: (topic: Topic, rel: Relation) => string
  relationNow: Record<Relation, string>
  relationEnd: Record<Relation, string>
  linePlain: Record<number, string>
  castPlain: (input: CastInput) => string
  strengthPlain: (s: Strength) => string
  seasonOf: Record<Element, string>
  nowShort: Record<Relation, string>
  endShort: Record<Relation, string>
  middlePlain: (tones: Tone[]) => string
  /** A few clues from the use trigram's images, for plain mode. */
  useClues: (zh: string) => string

  // The page
  signGroup: Record<SignGroup['id'], string>
  sign: Record<SignGroup['id'], string[]>
  direction: Record<string, string>

  verdict: {
    title: string
    plainTitle: string
    asked: (o: { question?: string; topic: string; outlook: string }) => string
    now: (line: string) => string
    end: (line: string) => string
    advice: (advice: string) => string
    plainNow: (outlookLine: string, topicLine: string) => string
    plainEnd: (topicLine: string, health: boolean) => string
    plainAdvice: (advice: string) => string
  }
  cast: {
    title: string
    plainTitle: string
    intro: string
    plainPicture: (h: Hexagram) => string
  }
  main: {
    title: (zh: string) => string
    plainTitle: string
    above: (h: Hexagram) => string
    classic: (ci: string) => string
    moving: (n: number) => string
    plain: (h: Hexagram, gist: string) => string
  }
  body: {
    title: string
    plainTitle: string
    roles: (o: { body: Trigram; position: 'upper' | 'lower'; use: Trigram }) => string
    useDoes: (rel: Relation) => string
    forTopic: (topic: Topic, line: string) => string
    image: (zh: string) => string
    plainClues: (clues: string) => string
  }
  mutual: {
    title: (zh: string) => string
    plainTitle: string
    nuclear: (h: Hexagram, gist: string) => string
    parts: (o: { lower: Trigram; lowerRel: Relation; upper: Trigram; upperRel: Relation }) => string
    plain: (h: Hexagram, gist: string) => string
  }
  changed: {
    title: (zh: string) => string
    plainTitle: string
    becomes: (h: Hexagram, ci: string) => string
    newTrigram: (t: Trigram, rel: Relation) => string
    plain: (h: Hexagram, gist: string) => string
  }
  season: {
    title: string
    plainTitle: string
    asked: (o: { monthBranch: string; element: Element; body: Element; strength: Strength }) => string
    strong: string
    weak: string
  }
  timing: {
    title: string
    plainTitle: string
    feed: (o: { body: Element; feed: Element; stems: string; branches: string; same: string }) => string
    count: (body: number, use: number) => string
    plainCount: (n: number, quick: boolean, slow: boolean) => string
    plainSeason: (feed: Element) => string
  }
  headline: (main: string, changed: string, outlook: string) => string
  plainHeadline: (o: { outlook: string; topic: string; now: string; end: string }) => string
}

const lowFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
const hexFull = (h: Hexagram) => `${h.fullZh} (No. ${h.num}, ${h.en})`
const tri = (t: Trigram) => `${t.zh} ${t.en} (${t.element} ${ELEMENT_CN[t.element]})`
const DOES: Record<Relation, string> = {
  'other-generates-body': 'feeds you',
  same: 'shares your element',
  'body-controls-other': 'is controlled by you',
  'body-generates-other': 'drains you',
  'other-controls-body': 'controls you',
}
const RELATION = Object.fromEntries(Object.entries(RELATION_INFO).map(([k, v]) => [k, { name: v.en, meaning: v.meaning }])) as PlumWords['relation']

export const EN: PlumWords = {
  hexName: (h) => h.en,
  trigramName: (t) => t.en,
  hexFull,
  tri,
  element: { Wood: 'Wood', Fire: 'Fire', Earth: 'Earth', Metal: 'Metal', Water: 'Water' },
  hexText: HEX_TEXT,
  linePosition: LINE_POSITION,
  topic: TOPIC_EN,
  topicRelation: TOPIC_RELATION,
  trigramImage: TRIGRAM_IMAGE,
  relation: RELATION,
  does: DOES,
  position: { upper: 'upper', lower: 'lower' },
  strength: STRENGTH_EN,
  outlook: { good: 'Favourable 吉', mixed: 'Mixed 平', poor: 'Unfavourable 凶' },
  working: (_, steps) => steps.working,

  outlookPlain: OUTLOOK_PLAIN,
  topicPlain: TOPIC_PLAIN,
  topicLinePlain: (topic, rel) => sentences(TOPIC_OVERRIDE[topic]?.[rel] ?? TOPIC_RELATION[topic][rel]),
  relationNow: RELATION_NOW,
  relationEnd: RELATION_END,
  linePlain: LINE_PLAIN,
  castPlain,
  strengthPlain: (s) => STRENGTH_PLAIN[s].join(' '),
  seasonOf: SEASON_OF,
  nowShort: NOW_SHORT,
  endShort: END_SHORT,
  middlePlain,
  useClues: (zh) => TRIGRAM_IMAGE[zh].split(', ').slice(0, 4).join(', '),

  signGroup: Object.fromEntries(SIGN_GROUPS.map((g) => [g.id, g.name])) as PlumWords['signGroup'],
  sign: Object.fromEntries(SIGN_GROUPS.map((g) => [g.id, g.signs.map((s) => s.en)])) as PlumWords['sign'],
  direction: Object.fromEntries(DIRECTIONS.map((d) => [d.id, d.en])),

  verdict: {
    title: 'The answer in short',
    plainTitle: 'The short answer',
    asked: ({ question, topic, outlook }) =>
      `${question ? `You asked: "${question}"${/[.?!]$/.test(question) ? '' : '.'} ` : ''}Topic: ${topic.toLowerCase()}. Overall the reading is ${outlook.toLowerCase()}.`,
    now: (l) => `Right now: ${l}`,
    end: (l) => `In the end: ${l}`,
    advice: (a) => `Advice: ${a}`,
    plainNow: (o, l) => `${o} Right now, ${lowFirst(l)}`,
    plainEnd: (l, health) => `In the end, ${lowFirst(l)}${health ? ' This is tradition, not medical advice.' : ''}`,
    plainAdvice: (a) => `What to do: ${sentences(a)}`,
  },
  cast: {
    title: 'How the hexagram was cast',
    plainTitle: 'How your answer was drawn',
    intro:
      'Plum Blossom I Ching (梅花易數) turns the moment or the numbers of a question into a hexagram, following the rules of Shao Yong (邵雍, 1011 to 1077). Each trigram has a number from 1 to 8 in the Early Heaven order: 乾1 兌2 離3 震4 巽5 坎6 艮7 坤8.',
    plainPicture: (h) => `Each number picks one of eight simple pictures from nature. Yours came out as ${h.upper.imageEn.toLowerCase()} over ${h.lower.imageEn.toLowerCase()}.`,
  },
  main: {
    title: (zh) => `The situation: ${zh}`,
    plainTitle: 'Where things stand now',
    above: (h) => `${hexFull(h)}: ${h.upper.en} ${h.upper.zh} above ${h.lower.en} ${h.lower.zh}.`,
    classic: (ci) => `The classic says: ${ci}`,
    moving: (n) => `The moving line is line ${n}, ${LINE_POSITION[n]}. This is where the change in the situation comes from.`,
    plain: (h, gist) => `Your situation is called “${h.en}”. ${gistPlain(gist, h.en)}`,
  },
  body: {
    title: 'You and the matter',
    plainTitle: 'You and the other side',
    roles: ({ body, position, use }) =>
      `The trigram without the moving line is the body (體), which stands for you: ${tri(body)}, the ${position} trigram. The trigram with the moving line is the use (用), the matter or the other side: ${tri(use)}.`,
    useDoes: (rel) => `The use ${DOES[rel]} (${RELATION_INFO[rel].zh}). ${RELATION_INFO[rel].meaning}`,
    forTopic: (topic, line) => `For a question about ${TOPIC_EN[topic].toLowerCase()}: ${line}`,
    image: (zh) => `What the use trigram can point to: ${TRIGRAM_IMAGE[zh]}.`,
    plainClues: (c) => `Clues to who or what is involved: ${c}.`,
  },
  mutual: {
    title: (zh) => `How it unfolds: ${zh}`,
    plainTitle: 'How it unfolds',
    nuclear: (h, gist) => `The nuclear hexagram, made from lines 2 to 4 and 3 to 5, shows the middle of the matter: ${hexFull(h)}. ${gist}`,
    parts: ({ lower, lowerRel, upper, upperRel }) =>
      `Its lower trigram ${tri(lower)} ${DOES[lowerRel]}, and its upper trigram ${tri(upper)} ${DOES[upperRel]}. Helpful trigrams here mean support along the way; controlling ones mean hold-ups.`,
    plain: (h, gist) => `The middle of the matter looks like “${h.en}”. ${gistPlain(gist, h.en)}`,
  },
  changed: {
    title: (zh) => `The outcome: ${zh}`,
    plainTitle: 'Where it ends up',
    becomes: (h, ci) => `When the moving line turns, the hexagram becomes ${hexFull(h)}. The classic says: ${ci}`,
    newTrigram: (t, rel) => `The new trigram ${tri(t)} ${DOES[rel]} (${RELATION_INFO[rel].zh}). ${RELATION_INFO[rel].meaning}`,
    plain: (h, gist) => `It moves towards “${h.en}”. ${gistPlain(gist, h.en)}`,
  },
  season: {
    title: 'Strength in this season',
    plainTitle: 'Your strength right now',
    asked: ({ monthBranch, element, body, strength }) =>
      `The question was asked in the ${monthBranch} month, ruled by ${element}. Your body trigram (${body}) is ${strength}: ${STRENGTH_EN[strength].toLowerCase()}.`,
    strong: 'A strong body can carry a hard situation, so even difficulties are manageable.',
    weak: 'A weak body needs help, so good news is smaller than it looks and bad news weighs more.',
  },
  timing: {
    title: 'When it happens',
    plainTitle: 'When to expect it',
    feed: ({ body, feed, stems, branches, same }) =>
      `Shao Yong times events by the element that helps the body. Your body is ${body}, fed by ${feed}: watch days and months of ${stems} and ${branches}, and also ${same} days, which share your element.`,
    count: (b, u) =>
      `The trigram numbers give a count: body ${b} plus use ${u} makes ${b + u}. For a fast-moving matter read it as days, for a slower one as months. A trigram of movement (震, 巽) makes things quicker, one of stillness (艮, 坤) slower.`,
    plainCount: (n, quick, slow) =>
      `A rough count for timing is ${n}: about ${n} days for a quick matter, or ${n} months for a slower one.${quick && !slow ? ' Signs of movement here suggest it could come sooner.' : slow && !quick ? ' Signs of stillness here suggest it may take longer.' : ''}`,
    plainSeason: (feed) => `The time of year that helps your side most is ${SEASON_OF[feed]}, so watch for things to move then.`,
  },
  headline: (m, c, o) => `${m} changing to ${c}: ${o}`,
  plainHeadline: ({ outlook, topic, now, end }) => `The signs look ${outlook} for ${topic}: ${now}, then ${end}.`,
}

export const PLUM_WORDS: Record<Lang, PlumWords> = { en: EN, th: TH }
