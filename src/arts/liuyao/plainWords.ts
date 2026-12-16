// Everyday words for the 六爻 page (ROADMAP 8e, Po's rule: nothing is just jargon).
// The screen leads with these; the art's own terms (六親, 六神, 世, 應, 旬空 ...)
// sit beside them in small grey type or under "Details". The copied text for an
// AI chat keeps the classic English in words.ts, so it does not change.
// Thai is in plainWords.th.ts with the same shape.
import type { Lang } from '../../i18n/lang'
import type { YaoTone } from './liuyao'
import type { Relative, Spirit } from './terms'
import { EN, type KeyName, type LiuyaoWords } from './words'
import { VIEW_TH } from './plainWords.th'
import { TH } from './words.th'

export interface YaoView {
  /** What each relative (六親) stands for, as it reads inside a sentence: "money and things". */
  rel: Record<Relative, string>
  /** What each spirit (六神) colours the line with: "good news". */
  spirit: Record<Spirit, string>
  /** The marks on a line. */
  mark: { you: string; them: string; moving: string; empty: string; key: string }
  head: { line: string; stands: string; marks: string }
  chartTitle: string
  chartNote: string
  /** "Becomes" before what a changing line turns into. */
  becomes: string
  /** The line the app follows for a question: "your own line" or "the line for money and things". */
  useHint: (use: Relative | '世', dispute: boolean) => string
  /** What to do, by how the cast leans. */
  advice: Record<YaoTone, string>
  pointsLead: string
  noKey: string
  now: string
  leads: string
  classic: string
  details: string
  /** The marks as the details list them. */
  marksKey: string
  summary: (o: { label: string; palace: string; element: string; stage: string; voids: string }) => string
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const REL_EN: Record<Relative, string> = {
  父母: 'papers and home',
  兄弟: 'friends and rivals',
  子孫: 'children and joy',
  妻財: 'money and things',
  官鬼: 'work and worries',
}

export const VIEW_EN: YaoView = {
  rel: REL_EN,
  spirit: { 青龍: 'good news', 朱雀: 'talk and gossip', 勾陳: 'delays', 螣蛇: 'worry', 白虎: 'harm and loss', 玄武: 'secrets' },
  mark: { you: 'You', them: 'Them', moving: 'Changing', empty: 'Not yet', key: 'Your question' },
  head: { line: 'Line', stands: 'What it stands for', marks: 'Marks' },
  chartTitle: 'The six lines',
  chartNote: 'The top line comes first. The highlighted line stands for your question. “Changing” lines are the ones on the move, and “Not yet” means that part has not arrived.',
  becomes: 'becomes',
  useHint: (use, dispute) =>
    use === '世'
      ? `For this question the app follows your own line${dispute ? ' and the other side’s line' : ''}.`
      : `For this question the app follows the line for ${REL_EN[use]}.`,
  advice: {
    good: 'The signs lean your way. Go ahead, and keep an eye on the points below.',
    mixed: 'Some things help and some hold you back. Take it slowly and keep your options open.',
    poor: 'The signs lean against you for now. Wait, or change your plan, before you push on.',
  },
  pointsLead: 'What pushes it up (+) or down (−):',
  noKey: 'The line for this question does not show up anywhere in this cast, so the cast gives no clear answer.',
  now: 'Where you stand:',
  leads: 'Where it leads:',
  classic: 'The classic text:',
  details: 'Details for 六爻 readers',
  marksKey: '○ and × mark moving lines (動爻). 世 is the world line (you), 應 the response line (the other side or the matter), 空 is void (旬空).',
  summary: ({ label, palace, element, stage, voids }) => `${label} · ${palace} palace (${element}), ${stage} · void this week: ${voids}`,
}

const name = (k: KeyName) => (k.world ? 'Your own line' : `The line for ${REL_EN[k.relative as Relative]}`)

/** The judgement in everyday words, for the screen. Same shape and weights as EN. */
export const PLAIN_EN: LiuyaoWords = {
  element: EN.element,
  // Getters, as in words.ts: the tables in liuyao.ts may not be ready when this file first runs.
  get relative() {
    return EN.relative
  },
  get spirit() {
    return EN.spirit
  },
  get topic() {
    return EN.topic
  },
  get tone() {
    return EN.tone
  },
  season: { 旺: 'at full strength', 相: 'gaining strength', 休: 'resting', 囚: 'held back', 死: 'at its weakest' },
  point: {
    name,
    hidden: (rel) => `${rel === '世' ? 'Your own line' : cap(REL_EN[rel])} does not show in this cast, so the app looks for it in the background: the matter is not out in the open yet.`,
    month: (n, season) => `${n} is ${season} this month.`,
    monthBreak: () => 'This month pulls against it, so it has little strength now.',
    daySame: () => 'The day you asked backs it up.',
    dayFeeds: () => 'The day you asked gives it strength.',
    dayControls: () => 'The day you asked holds it down.',
    dayStirs: 'The day you asked knocks against it, and because it is strong, that sets things moving.',
    dayBreaks: 'The day you asked knocks against it while it is weak, and that breaks it.',
    void: () => 'It is empty for now: what you ask about is not there yet. It may fill once the next ten days begin.',
    turnFeeds: () => 'It is changing, and what it turns into gives it strength: things get better as they change.',
    turnControls: () => 'It is changing into something that works against it: things come apart as they change.',
    turnClashes: () => 'It is changing into its opposite: the matter shifts and may break off.',
    turnMoves: () => 'It is changing: the matter is already under way.',
    lineFeeds: (pos, rel) => `The line for ${REL_EN[rel]} (line ${pos}) is changing and helps it: help is on the way.`,
    lineAttacks: (pos, rel) => `The line for ${REL_EN[rel]} (line ${pos}) is changing and works against it: something stands in your way.`,
    responseFeeds: 'The other side’s line helps yours: they lean towards you.',
    responseControls: 'The other side’s line holds yours down: they have the upper hand.',
    combine: 'Your line and theirs fit together: the two sides can come to terms.',
    clash: 'Your line and theirs clash: the two sides pull apart.',
    illness: (pos) => `The illness line (line ${pos}) is changing: the trouble is active.`,
    cure: (pos) => `The cure line (line ${pos}) is changing: treatment works.`,
  },
}

export const YAO_VIEW: Record<Lang, YaoView> = { en: VIEW_EN, th: VIEW_TH }

/** The words the screen uses for the judgement: everyday English, and the Thai in words.th.ts (Thai is screen-only). */
export const LIUYAO_PLAIN: Record<Lang, LiuyaoWords> = { en: PLAIN_EN, th: TH }
