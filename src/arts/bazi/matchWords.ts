// Bazi's words on the Compatibility page (合婚): the day masters, what each is to the other (Ten
// Gods), the elements each brings and the day and year branches. match/words.ts and
// match/plainView.ts take these fields into their word sets (MatchWords, MatchPlainWords).
import { BRANCH_INFO, ELEMENT_CN, TEN_GOD_EN, type Branch, type Element, type TenGod } from '../../core/ganzhi/index.ts'
import type { BranchKind } from '../../match/kinds.ts'

/** What one day master is to the other, after the head: a tail in plain words, without a full stop. */
type GodLines = Record<TenGod, (me: string, other: string) => string>

export interface BaziMatchWords {
  branch: Record<BranchKind, string>
  animal: (b: Branch) => string
  element: (e: Element) => string
  stemCombine: (x: string, y: string, made: string) => string
  stemClash: (x: string, y: string) => string
  godHead: (me: string, other: string, g: TenGod) => string
  wifeMain: (head: string) => string
  wife: (head: string) => string
  husbandMain: (head: string) => string
  husband: (head: string) => string
  godLove: GodLines
  godWork: GodLines
  godKin: GodLines
  /** Puts the head (who is what to whom) before a god line. */
  godText: (head: string, tail: string) => string
  supplyGood: (other: string, me: string, el: string) => string
  supplyBad: (other: string, me: string, el: string) => string
  dayBranches: (x: string, y: string, love: boolean, rel: string) => string
  yearAnimals: (x: string, y: string, rel: string) => string
  baziNone: string
}

export interface BaziMatchPlainWords {
  stemCombine: string
  stemCombineTerm: (x: string, y: string, made: string) => string
  stemClash: string
  stemClashTerm: (x: string, y: string) => string
  godTail: (tail: string) => string
  godTerm: (me: string, other: string, g: TenGod) => string
  wifeMain: (me: string, other: string) => string
  wife: (me: string, other: string) => string
  husbandMain: (me: string, other: string) => string
  husband: (me: string, other: string) => string
  supply: (good: boolean, other: string, me: string) => string
  supplyTerm: (good: boolean, other: string, me: string, el: string) => string
}

export const BAZI_MATCH_EN: BaziMatchWords = {
  branch: {
    same: 'are the same branch: alike in rhythm and habits',
    combine: 'combine (六合): the closest bond two branches can make',
    trine: 'belong to one three-harmony group (三合): you pull in the same direction',
    clash: 'clash (六沖): opposite instincts, so expect sparks and sudden changes',
    harm: 'harm each other (六害): small hurts and misunderstandings build up',
    punish: 'punish each other (刑): friction that comes back unless it is talked through',
    destroy: 'break each other (破): plans get undone if you do not agree the details',
    wonjin: 'are 원진 (怨嗔): an old resentment pairing, quick irritation without a clear reason',
    none: 'have no special link: neither help nor harm',
  },
  animal: (b) => `${b} ${BRANCH_INFO[b].animal}`,
  element: (e) => `${e} ${ELEMENT_CN[e]}`,
  stemCombine: (x, y, made) => `The day masters ${x} and ${y} combine (天干五合, making ${made}): a natural pull towards each other.`,
  stemClash: (x, y) => `The day masters ${x} and ${y} clash (天干相沖): different instincts about how to act.`,
  godHead: (me, other, g) => `To ${me}, ${other}'s day master is ${TEN_GOD_EN[g]} ${g}`,
  wifeMain: (head) => `${head}, the textbook wife star for a man: steady care and a shared home.`,
  wife: (head) => `${head}, a wife star for a man: warm and generous, more freedom-loving.`,
  husbandMain: (head) => `${head}, the textbook husband star for a woman: respect, order and commitment.`,
  husband: (head) => `${head}, a husband star for a woman: strong attraction, with some pressure.`,
  godLove: {
    比肩: () => `equals and friends who understand each other`,
    劫财: () => `equals who can compete, especially over money`,
    食神: (me, o) => `${me} enjoys looking after ${o}`,
    伤官: (me, o) => `${me} tends to correct ${o}, which can sting`,
    偏财: (me) => `${me} enjoys and manages the bond`,
    正财: (me, o) => `${me} feels responsible for ${o}`,
    七杀: (me, o) => `${o} pushes ${me} hard`,
    正官: (me, o) => `${o} brings order to ${me}'s life`,
    偏印: (me, o) => `${o} understands ${me} in an unusual, intuitive way`,
    正印: (me, o) => `${o} nurtures and protects ${me}`,
  },
  godWork: {
    比肩: () => `equal partners with the same drive`,
    劫财: () => `rivals over money and credit, so keep the accounts and roles clear`,
    食神: (me, o) => `${me}'s ideas and skills feed ${o}'s work`,
    伤官: (me, o) => `${me} challenges ${o}'s way of doing things`,
    偏财: (me, o) => `${me} can turn ${o}'s work into income, and leads`,
    正财: (me, o) => `${me} can rely on ${o} for steady results`,
    七杀: (me, o) => `${o} drives ${me} hard, with pressure and deadlines`,
    正官: (me, o) => `${o} brings structure and rules that ${me} follows`,
    偏印: (_me, o) => `${o} brings unusual know-how and backing`,
    正印: (me, o) => `${o} backs, teaches and protects ${me}`,
  },
  godKin: {
    比肩: () => `equals who understand each other, like close friends or siblings`,
    劫财: () => `equals who can compete for attention, credit or money`,
    食神: (me, o) => `${me} enjoys looking after ${o} and sharing good times`,
    伤官: (me, o) => `${me} is quick to criticise ${o}, so watch the tone`,
    偏财: (me) => `${me} takes the lead and keeps things lively`,
    正财: (me, o) => `${me} feels responsible for ${o} and takes care of practical things`,
    七杀: (me, o) => `${o} pushes ${me} hard and can feel overbearing`,
    正官: (me, o) => `${o} guides ${me} and sets the rules ${me} respects`,
    偏印: (me, o) => `${o} understands ${me} in an unusual, intuitive way`,
    正印: (me, o) => `${o} nurtures, teaches and protects ${me}`,
  },
  godText: (head, tail) => `${head}: ${tail}.`,
  supplyGood: (o, me, el) => `${o}'s chart is rich in ${el}, which ${me}'s chart needs: being together tops up what ${me} lacks.`,
  supplyBad: (o, me, el) => `${o}'s chart is rich in ${el}, which ${me}'s chart already has too much of: ${me} can feel crowded or drained.`,
  dayBranches: (x, y, love, rel) => `Day branches ${x} and ${y} (${love ? 'the spouse palace 夫妻宮, the most personal part of the chart' : 'how each of you is in private, day to day'}) ${rel}.`,
  yearAnimals: (x, y, rel) => `Birth-year animals ${x} and ${y} ${rel}.`,
  baziNone: 'No strong links or clashes between the two charts.',
}

export const BAZI_MATCH_PLAIN_EN: BaziMatchPlainWords = {
  stemCombine: 'You are naturally drawn to each other: your core elements fit together.',
  stemCombineTerm: (x, y, made) => `day masters ${x} + ${y}: 天干五合, making ${made}`,
  stemClash: 'You have different instincts about how and when to act.',
  stemClashTerm: (x, y) => `day masters ${x} + ${y}: 天干相沖`,
  godTail: (t) => `${t.charAt(0).toUpperCase()}${t.slice(1)}.`,
  godTerm: (me, o, g) => `Ten Gods: ${o} is ${me}'s ${TEN_GOD_EN[g]} ${g}`,
  wifeMain: (me, o) => `By the old rules, ${o} is just the partner ${me}'s chart looks for: steady care and a shared home.`,
  wife: (me, o) => `${me}'s chart is drawn to ${o}: warm and generous, but freedom-loving.`,
  husbandMain: (me, o) => `By the old rules, ${o} is just the partner ${me}'s chart looks for: respect, order and commitment.`,
  husband: (me, o) => `${me} feels a strong pull towards ${o}, with some pressure.`,
  supply: (good, o, me) => (good ? `${o} brings what ${me} lacks, so time together tops ${me} up.` : `${o} brings more of what ${me} already has too much of, so ${me} can feel crowded or drained.`),
  supplyTerm: (good, o, me, el) => `${o}'s strongest element, ${el}, is ${good ? `useful to ${me} (喜用神)` : `too much for ${me} (忌神)`}`,
}
