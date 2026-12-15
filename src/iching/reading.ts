import type { Reading, ReadingSection } from '../reading/types'
import { ELEMENT_CN, STEM_INFO, BRANCH_INFO, STEMS, BRANCHES, type Element } from '../shared/ganzhi'
import { RELATION_INFO, STRENGTH_EN, type PlumReading, type Relation } from './cast'
import type { Hexagram, Trigram } from './data'
import { HEX_TEXT, LINE_POSITION, TOPIC_EN, TOPIC_RELATION, TRIGRAM_IMAGE, type Topic } from './texts'
import {
  END_SHORT, LINE_PLAIN, NOW_SHORT, OUTLOOK_PLAIN, RELATION_END, RELATION_NOW, SEASON_OF, STRENGTH_PLAIN, TOPIC_OVERRIDE, TOPIC_PLAIN,
  castPlain, gistPlain, middlePlain, sentences,
} from './plainTexts'

const GEN_BY: Record<Element, Element> = { Wood: 'Water', Fire: 'Wood', Earth: 'Fire', Metal: 'Earth', Water: 'Metal' }
const tri = (t: Trigram) => `${t.zh} ${t.en} (${t.element} ${ELEMENT_CN[t.element]})`
export const hexName = (h: Hexagram) => `${h.fullZh} (No. ${h.num}, ${h.en})`
const DOES: Record<Relation, string> = {
  'other-generates-body': 'feeds you',
  same: 'shares your element',
  'body-controls-other': 'is controlled by you',
  'body-generates-other': 'drains you',
  'other-controls-body': 'controls you',
}
const toneOf = (r: Relation) => ({ good: 'favourable', mixed: 'mixed', poor: 'challenging' } as const)[RELATION_INFO[r].tone]

export const OUTLOOK_EN = { good: 'Favourable 吉', mixed: 'Mixed 平', poor: 'Unfavourable 凶' } as const

export function plumReading(r: PlumReading, topic: Topic = 'general', question?: string): Reading {
  const sections: ReadingSection[] = []
  const mt = HEX_TEXT[r.main.num]
  const ct = HEX_TEXT[r.changed.num]
  const it = HEX_TEXT[r.mutual.num]
  const topicLine = (rel: Relation) => sentences(TOPIC_OVERRIDE[topic]?.[rel] ?? TOPIC_RELATION[topic][rel])
  const lowFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)
  const picture = (h: Hexagram) => `${h.upper.imageEn.toLowerCase()} over ${h.lower.imageEn.toLowerCase()}`

  sections.push({
    id: 'verdict',
    title: 'The answer in short',
    native: '斷',
    tone: ({ good: 'favourable', mixed: 'mixed', poor: 'challenging' } as const)[r.outlook],
    paragraphs: [
      `${question ? `You asked: "${question}"${/[.?!]$/.test(question) ? '' : '.'} ` : ''}Topic: ${TOPIC_EN[topic].toLowerCase()}. Overall the reading is ${OUTLOOK_EN[r.outlook].toLowerCase()}.`,
      `Right now: ${TOPIC_RELATION[topic][r.useRelation]}`,
      `In the end: ${TOPIC_RELATION[topic][r.changedRelation]}`,
      `Advice: ${mt.advice}`,
    ],
    plainTitle: 'The short answer',
    plain: [
      `${OUTLOOK_PLAIN[r.outlook].line} Right now, ${lowFirst(topicLine(r.useRelation))}`,
      `In the end, ${lowFirst(topicLine(r.changedRelation))}${topic === 'health' ? ' This is tradition, not medical advice.' : ''}`,
      `What to do: ${sentences(mt.advice)}`,
    ],
  })

  sections.push({
    id: 'cast',
    title: 'How the hexagram was cast',
    native: '起卦',
    paragraphs: [
      'Plum Blossom I Ching (梅花易數) turns the moment or the numbers of a question into a hexagram, following the rules of Shao Yong (邵雍, 1011 to 1077). Each trigram has a number from 1 to 8 in the Early Heaven order: 乾1 兌2 離3 震4 巽5 坎6 艮7 坤8.',
    ],
    bullets: r.steps.working,
    plainTitle: 'How your answer was drawn',
    plain: [
      castPlain(r.input),
      `Each number picks one of eight simple pictures from nature. Yours came out as ${picture(r.main)}.`,
    ],
  })

  sections.push({
    id: 'main',
    title: `The situation: ${r.main.fullZh}`,
    native: '本卦',
    tone: ({ good: 'favourable', mixed: 'mixed', poor: 'challenging' } as const)[mt.tone],
    paragraphs: [
      `${hexName(r.main)}: ${r.main.upper.en} ${r.main.upper.zh} above ${r.main.lower.en} ${r.main.lower.zh}.`,
      `The classic says: ${mt.ci}`,
      mt.gist,
      `The moving line is line ${r.movingLine}, ${LINE_POSITION[r.movingLine]}. This is where the change in the situation comes from.`,
    ],
    plainTitle: 'Where things stand now',
    plain: [`Your situation is called “${r.main.en}”. ${gistPlain(mt.gist, r.main.en)}`, LINE_PLAIN[r.movingLine]],
  })

  sections.push({
    id: 'body',
    title: 'You and the matter',
    native: '體用',
    tone: toneOf(r.useRelation),
    paragraphs: [
      `The trigram without the moving line is the body (體), which stands for you: ${tri(r.body)}, the ${r.bodyPosition} trigram. The trigram with the moving line is the use (用), the matter or the other side: ${tri(r.use)}.`,
      `The use ${DOES[r.useRelation]} (${RELATION_INFO[r.useRelation].zh}). ${RELATION_INFO[r.useRelation].meaning}`,
      `For a question about ${TOPIC_EN[topic].toLowerCase()}: ${TOPIC_RELATION[topic][r.useRelation]}`,
      `What the use trigram can point to: ${TRIGRAM_IMAGE[r.use.zh]}.`,
    ],
    plainTitle: 'You and the other side',
    plain: [
      RELATION_NOW[r.useRelation],
      `Clues to who or what is involved: ${TRIGRAM_IMAGE[r.use.zh].split(', ').slice(0, 4).join(', ')}.`,
    ],
  })

  sections.push({
    id: 'mutual',
    title: `How it unfolds: ${r.mutual.fullZh}`,
    native: '互卦',
    paragraphs: [
      `The nuclear hexagram, made from lines 2 to 4 and 3 to 5, shows the middle of the matter: ${hexName(r.mutual)}. ${it.gist}`,
      `Its lower trigram ${tri(r.mutual.lower)} ${DOES[r.mutualRelations.lower]}, and its upper trigram ${tri(r.mutual.upper)} ${DOES[r.mutualRelations.upper]}. Helpful trigrams here mean support along the way; controlling ones mean hold-ups.`,
    ],
    plainTitle: 'How it unfolds',
    plain: [
      `The middle of the matter looks like “${r.mutual.en}”. ${gistPlain(it.gist, r.mutual.en)}`,
      middlePlain([r.mutualRelations.lower, r.mutualRelations.upper].map((x) => RELATION_INFO[x].tone)),
    ],
  })

  sections.push({
    id: 'changed',
    title: `The outcome: ${r.changed.fullZh}`,
    native: '變卦',
    tone: toneOf(r.changedRelation),
    paragraphs: [
      `When the moving line turns, the hexagram becomes ${hexName(r.changed)}. The classic says: ${ct.ci}`,
      ct.gist,
      `The new trigram ${tri(r.changedTrigram)} ${DOES[r.changedRelation]} (${RELATION_INFO[r.changedRelation].zh}). ${RELATION_INFO[r.changedRelation].meaning}`,
    ],
    plainTitle: 'Where it ends up',
    plain: [`It moves towards “${r.changed.en}”. ${gistPlain(ct.gist, r.changed.en)}`, RELATION_END[r.changedRelation]],
  })

  if (r.season) {
    const s = r.season
    sections.push({
      id: 'season',
      title: 'Strength in this season',
      native: '旺衰',
      paragraphs: [
        `The question was asked in the ${s.monthBranch} month, ruled by ${s.element}. Your body trigram (${r.body.element}) is ${s.bodyStrength}: ${STRENGTH_EN[s.bodyStrength].toLowerCase()}.`,
        s.bodyStrength === '旺' || s.bodyStrength === '相'
          ? 'A strong body can carry a hard situation, so even difficulties are manageable.'
          : 'A weak body needs help, so good news is smaller than it looks and bad news weighs more.',
      ],
      plainTitle: 'Your strength right now',
      plain: [STRENGTH_PLAIN[s.bodyStrength].join(' ')],
    })
  }

  const feed = GEN_BY[r.body.element]
  const stems = STEMS.filter((x) => STEM_INFO[x].element === feed)
  const branches = BRANCHES.filter((x) => BRANCH_INFO[x].element === feed)
  const same = STEMS.filter((x) => STEM_INFO[x].element === r.body.element)
  const pair = [r.body.zh, r.use.zh]
  const quick = pair.some((z) => z === '震' || z === '巽')
  const slow = pair.some((z) => z === '艮' || z === '坤')
  sections.push({
    id: 'timing',
    title: 'When it happens',
    native: '應期',
    paragraphs: [
      `Shao Yong times events by the element that helps the body. Your body is ${r.body.element}, fed by ${feed}: watch days and months of ${stems.join('')} and ${branches.join('')}, and also ${same.join('')} days, which share your element.`,
      `The trigram numbers give a count: body ${r.body.num} plus use ${r.use.num} makes ${r.body.num + r.use.num}. For a fast-moving matter read it as days, for a slower one as months. A trigram of movement (震, 巽) makes things quicker, one of stillness (艮, 坤) slower.`,
    ],
    plainTitle: 'When to expect it',
    plain: [
      `A rough count for timing is ${r.body.num + r.use.num}: about ${r.body.num + r.use.num} days for a quick matter, or ${r.body.num + r.use.num} months for a slower one.${quick && !slow ? ' Signs of movement here suggest it could come sooner.' : slow && !quick ? ' Signs of stillness here suggest it may take longer.' : ''}`,
      `The time of year that helps your side most is ${SEASON_OF[feed]}, so watch for things to move then.`,
    ],
  })

  return {
    system: 'plum',
    headline: `${r.main.fullZh} changing to ${r.changed.fullZh}: ${OUTLOOK_EN[r.outlook]}`,
    plainHeadline: `The signs look ${OUTLOOK_PLAIN[r.outlook].word} for ${TOPIC_PLAIN[topic]}: ${NOW_SHORT[r.useRelation]}, then ${END_SHORT[r.changedRelation]}.`,
    sections,
  }
}

export function plumText(r: PlumReading, topic: Topic, question?: string): string {
  const lines = ['Plum Blossom I Ching (梅花易數) reading']
  if (question) lines.push(`Question: ${question}`)
  lines.push(`Topic: ${TOPIC_EN[topic]}`)
  lines.push(...r.steps.working)
  lines.push(`Main 本卦: ${hexName(r.main)}; judgement ${HEX_TEXT[r.main.num].ci}`)
  lines.push(`Moving line: ${r.movingLine}`)
  lines.push(`Nuclear 互卦: ${hexName(r.mutual)}`)
  lines.push(`Changed 變卦: ${hexName(r.changed)}; judgement ${HEX_TEXT[r.changed.num].ci}`)
  lines.push(`Body 體: ${tri(r.body)} (${r.bodyPosition}); Use 用: ${tri(r.use)}; relation ${RELATION_INFO[r.useRelation].zh}`)
  lines.push(`Changed trigram: ${tri(r.changedTrigram)}; relation ${RELATION_INFO[r.changedRelation].zh}`)
  lines.push(`Nuclear trigrams: lower ${tri(r.mutual.lower)} ${RELATION_INFO[r.mutualRelations.lower].zh}, upper ${tri(r.mutual.upper)} ${RELATION_INFO[r.mutualRelations.upper].zh}`)
  if (r.season) lines.push(`Season: ${r.season.monthBranch} month (${r.season.element}), body ${r.season.bodyStrength}`)
  lines.push(`Overall: ${OUTLOOK_EN[r.outlook]}`)
  return lines.join('\n')
}
