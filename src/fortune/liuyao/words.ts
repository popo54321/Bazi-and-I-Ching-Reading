// Every word of the 六爻 judgement and page, kept apart from the rules in
// liuyao.ts. English is here; Thai is in words.th.ts with the same shape.
// The rules pick one set with pick(LIUYAO_WORDS, lang).
import type { Lang } from '../../i18n/lang'
import type { Element } from '../../core/ganzhi'
import { RELATIVE_EN, SPIRIT_EN, YAO_TOPICS, type Relative, type Spirit, type YaoTone, type YaoTopic } from './liuyao'
import { ORACLE_TONE_WORD, wordsIn } from '../../core/tone'
import { TH } from './words.th'

/** How the month treats the key line's element. */
export type Season = '旺' | '相' | '休' | '囚' | '死'

/** The key line as the judgement names it. */
export interface KeyName {
  /** True when the key line is the world line 世 itself. */
  world: boolean
  relative: Relative | '世'
  stem: string
  branch: string
  element: Element
  pos: number
}

export interface LiuyaoWords {
  element: Record<Element, string>
  relative: Record<Relative, { en: string; means: string }>
  spirit: Record<Spirit, string>
  topic: Record<YaoTopic, { label: string; why: string }>
  tone: Record<YaoTone, string>
  season: Record<Season, string>
  point: {
    name: (k: KeyName) => string
    hidden: (rel: Relative | '世', pos: number) => string
    month: (name: string, season: string, month: string) => string
    monthBreak: (month: string, branch: string) => string
    daySame: (day: string) => string
    dayFeeds: (day: string) => string
    dayControls: (day: string) => string
    dayStirs: string
    dayBreaks: string
    void: (voids: string) => string
    turnFeeds: (to: string) => string
    turnControls: (to: string) => string
    turnClashes: (to: string) => string
    turnMoves: (to: string) => string
    lineFeeds: (pos: number, rel: Relative, branch: string) => string
    lineAttacks: (pos: number, rel: Relative, branch: string) => string
    responseFeeds: string
    responseControls: string
    combine: string
    clash: string
    illness: (pos: number) => string
    cure: (pos: number) => string
  }
}

export const EN: LiuyaoWords = {
  element: { Wood: 'Wood', Fire: 'Fire', Earth: 'Earth', Metal: 'Metal', Water: 'Water' },
  // Getters, because liuyao.ts imports this file and its tables are not ready
  // when this file first runs.
  get relative() {
    return RELATIVE_EN
  },
  get spirit() {
    return SPIRIT_EN
  },
  get topic() {
    return Object.fromEntries(YAO_TOPICS.map((t) => [t.id, { label: t.en, why: t.why }])) as LiuyaoWords['topic']
  },
  tone: wordsIn(ORACLE_TONE_WORD, 'en'),
  season: { 旺: 'in season (旺)', 相: 'fed by the month (相)', 休: 'resting (休)', 囚: 'trapped (囚)', 死: 'out of season (死)' },
  point: {
    name: (k) => `${k.world ? 'The world line' : k.relative} (${k.stem}${k.branch} ${k.element}, line ${k.pos})`,
    hidden: (rel, pos) => `${rel} does not show in the hexagram, so it is read hidden (伏神) under line ${pos}: the matter is not yet in plain view.`,
    month: (name, season, month) => `${name} is ${season} in the ${month} month.`,
    monthBreak: (month, branch) => `The ${month} month clashes ${branch}: broken by the month (月破), so it has little strength now.`,
    daySame: (day) => `The ${day} day has the same element and props it up.`,
    dayFeeds: (day) => `The ${day} day feeds it.`,
    dayControls: (day) => `The ${day} day controls it.`,
    dayStirs: `The day clashes it; as it is strong this stirs it into action (暗動).`,
    dayBreaks: `The day clashes it while it is weak: broken by the day (日破).`,
    void: (voids) => `It is void (旬空) this ten-day week (${voids} are void): what you ask about is not there yet. It fills when the week turns or its branch is clashed.`,
    turnFeeds: (to) => `It moves and turns into ${to}, which feeds it back (回頭生): it gains as it changes.`,
    turnControls: (to) => `It moves and turns into ${to}, which controls it (回頭克): it is undone as it changes.`,
    turnClashes: (to) => `It moves and turns into ${to}, which clashes it (化沖): the matter shifts and may break off.`,
    turnMoves: (to) => `It moves (to ${to}): the matter is under way.`,
    lineFeeds: (pos, rel, branch) => `Line ${pos}, ${rel} ${branch}, moves and feeds it (元神動): help is coming.`,
    lineAttacks: (pos, rel, branch) => `Line ${pos}, ${rel} ${branch}, moves and attacks it (忌神動): something works against you.`,
    responseFeeds: `The response line 應 (the other side) feeds the world line 世 (you): they lean towards you.`,
    responseControls: `The response line 應 (the other side) controls the world line 世 (you): they hold the upper hand.`,
    combine: `The world and response lines combine (六合): the two sides can come together.`,
    clash: `The world and response lines clash: the two sides pull apart.`,
    illness: (pos) => `官鬼, the illness, moves on line ${pos}: the trouble is active.`,
    cure: (pos) => `子孫, the cure, moves on line ${pos}: treatment works.`,
  },
}

export const LIUYAO_WORDS: Record<Lang, LiuyaoWords> = { en: EN, th: TH }
