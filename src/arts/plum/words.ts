// Every word of the Plum Blossom I Ching reading and page, kept apart from the
// rules in cast.ts and reading.ts. English is here; Thai is in words.th.ts with
// the same shape. The reading code picks one set with pick(PLUM_WORDS, lang).
import type { Lang } from '../../i18n/lang.ts'
import { ELEMENT_CN } from '../../core/ganzhi/index.ts'
import { RELATION_INFO, STRENGTH_EN, type Relation } from './cast.ts'
import type { Hexagram, Trigram } from './data.ts'
import {
  END_SHORT, LINE_PLAIN, NOW_SHORT, OUTLOOK_PLAIN, RELATION_END, RELATION_NOW, SEASON_OF, STRENGTH_PLAIN, TOPIC_OVERRIDE, TOPIC_PLAIN,
  castPlain, gistPlain, middlePlain, sentences,
} from './plainTexts.ts'
import { DIRECTIONS, SIGN_GROUPS } from './signs.ts'
import { HEX_TEXT, LINE_POSITION, TOPIC_EN, TOPIC_RELATION, TRIGRAM_IMAGE } from './texts.ts'
import { TH } from './words.th.ts'
import type { PlumWords } from './words.types.ts'

export type { PlumWords } from './words.types.ts'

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
