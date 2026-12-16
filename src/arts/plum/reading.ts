import type { Reading, ReadingSection } from '../../reading/types.ts'
import { ELEMENT_CN, STEM_INFO, BRANCH_INFO, STEMS, BRANCHES, type Element } from '../../core/ganzhi/index.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { RELATION_INFO, type PlumReading, type Relation } from './cast.ts'
import type { Hexagram, Trigram } from './data.ts'
import { HEX_TEXT, TOPIC_EN, type Topic } from './texts.ts'
import { EN, PLUM_WORDS } from './words.ts'

const GEN_BY: Record<Element, Element> = { Wood: 'Water', Fire: 'Wood', Earth: 'Fire', Metal: 'Earth', Water: 'Metal' }
const tri = (t: Trigram) => `${t.zh} ${t.en} (${t.element} ${ELEMENT_CN[t.element]})`
export const hexName = (h: Hexagram) => `${h.fullZh} (No. ${h.num}, ${h.en})`
const toneOf = (r: Relation) => ({ good: 'favourable', mixed: 'mixed', poor: 'challenging' } as const)[RELATION_INFO[r].tone]

export const OUTLOOK_EN = EN.outlook

export function plumReading(r: PlumReading, topic: Topic = 'general', question?: string, lang: Lang = 'en'): Reading {
  const w = pick(PLUM_WORDS, lang)
  const sections: ReadingSection[] = []
  const mt = HEX_TEXT[r.main.num]
  const ct = HEX_TEXT[r.changed.num]
  const mw = w.hexText[r.main.num]
  const cw = w.hexText[r.changed.num]
  const iw = w.hexText[r.mutual.num]
  const topicLine = (rel: Relation) => w.topicLinePlain(topic, rel)

  sections.push({
    id: 'verdict',
    title: w.verdict.title,
    native: '斷',
    tone: ({ good: 'favourable', mixed: 'mixed', poor: 'challenging' } as const)[r.outlook],
    paragraphs: [
      w.verdict.asked({ question, topic: w.topic[topic], outlook: w.outlook[r.outlook] }),
      w.verdict.now(w.topicRelation[topic][r.useRelation]),
      w.verdict.end(w.topicRelation[topic][r.changedRelation]),
      w.verdict.advice(mw.advice),
    ],
    plainTitle: w.verdict.plainTitle,
    plain: [
      w.verdict.plainNow(w.outlookPlain[r.outlook].line, topicLine(r.useRelation)),
      w.verdict.plainEnd(topicLine(r.changedRelation), topic === 'health'),
      w.verdict.plainAdvice(mw.advice),
    ],
  })

  sections.push({
    id: 'cast',
    title: w.cast.title,
    native: '起卦',
    paragraphs: [w.cast.intro],
    bullets: w.working(r.input, r.steps),
    plainTitle: w.cast.plainTitle,
    plain: [w.castPlain(r.input), w.cast.plainPicture(r.main)],
  })

  sections.push({
    id: 'main',
    title: w.main.title(r.main.fullZh),
    native: '本卦',
    tone: ({ good: 'favourable', mixed: 'mixed', poor: 'challenging' } as const)[mt.tone],
    paragraphs: [w.main.above(r.main), w.main.classic(mt.ci), mw.gist, w.main.moving(r.movingLine)],
    plainTitle: w.main.plainTitle,
    plain: [w.main.plain(r.main, mw.gist), w.linePlain[r.movingLine]],
  })

  sections.push({
    id: 'body',
    title: w.body.title,
    native: '體用',
    tone: toneOf(r.useRelation),
    paragraphs: [
      w.body.roles({ body: r.body, position: r.bodyPosition, use: r.use }),
      w.body.useDoes(r.useRelation),
      w.body.forTopic(topic, w.topicRelation[topic][r.useRelation]),
      w.body.image(r.use.zh),
    ],
    plainTitle: w.body.plainTitle,
    plain: [w.relationNow[r.useRelation], w.body.plainClues(w.useClues(r.use.zh))],
  })

  sections.push({
    id: 'mutual',
    title: w.mutual.title(r.mutual.fullZh),
    native: '互卦',
    paragraphs: [
      w.mutual.nuclear(r.mutual, iw.gist),
      w.mutual.parts({ lower: r.mutual.lower, lowerRel: r.mutualRelations.lower, upper: r.mutual.upper, upperRel: r.mutualRelations.upper }),
    ],
    plainTitle: w.mutual.plainTitle,
    plain: [w.mutual.plain(r.mutual, iw.gist), w.middlePlain([r.mutualRelations.lower, r.mutualRelations.upper].map((x) => RELATION_INFO[x].tone))],
  })

  sections.push({
    id: 'changed',
    title: w.changed.title(r.changed.fullZh),
    native: '變卦',
    tone: toneOf(r.changedRelation),
    paragraphs: [w.changed.becomes(r.changed, ct.ci), cw.gist, w.changed.newTrigram(r.changedTrigram, r.changedRelation)],
    plainTitle: w.changed.plainTitle,
    plain: [w.changed.plain(r.changed, cw.gist), w.relationEnd[r.changedRelation]],
  })

  if (r.season) {
    const s = r.season
    sections.push({
      id: 'season',
      title: w.season.title,
      native: '旺衰',
      paragraphs: [
        w.season.asked({ monthBranch: s.monthBranch, element: s.element, body: r.body.element, strength: s.bodyStrength }),
        s.bodyStrength === '旺' || s.bodyStrength === '相' ? w.season.strong : w.season.weak,
      ],
      plainTitle: w.season.plainTitle,
      plain: [w.strengthPlain(s.bodyStrength)],
    })
  }

  const feed = GEN_BY[r.body.element]
  const stems = STEMS.filter((x) => STEM_INFO[x].element === feed)
  const branches = BRANCHES.filter((x) => BRANCH_INFO[x].element === feed)
  const same = STEMS.filter((x) => STEM_INFO[x].element === r.body.element)
  const pair = [r.body.zh, r.use.zh]
  const quick = pair.some((z) => z === '震' || z === '巽')
  const slow = pair.some((z) => z === '艮' || z === '坤')
  const count = r.body.num + r.use.num
  sections.push({
    id: 'timing',
    title: w.timing.title,
    native: '應期',
    paragraphs: [
      w.timing.feed({ body: r.body.element, feed, stems: stems.join(''), branches: branches.join(''), same: same.join('') }),
      w.timing.count(r.body.num, r.use.num),
    ],
    plainTitle: w.timing.plainTitle,
    plain: [w.timing.plainCount(count, quick, slow), w.timing.plainSeason(feed)],
  })

  return {
    system: 'plum',
    headline: w.headline(r.main.fullZh, r.changed.fullZh, w.outlook[r.outlook]),
    plainHeadline: w.plainHeadline({
      outlook: w.outlookPlain[r.outlook].word,
      topic: w.topicPlain[topic],
      now: w.nowShort[r.useRelation],
      end: w.endShort[r.changedRelation],
    }),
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
