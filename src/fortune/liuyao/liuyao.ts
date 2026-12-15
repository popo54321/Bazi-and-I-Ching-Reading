// 六爻 (Six Lines): the I Ching cast with three coins and read by the 納甲 system
// credited to Jing Fang 京房 (Han dynasty), as set out in later manuals such as
// 增刪卜易 and 卜筮正宗. Each line gets a stem and branch (納甲), a relative
// (六親) from the element of the hexagram's palace (八宮), and a spirit (六神)
// from the day stem; the line that stands for the question (用神) is then judged
// by the month, the day, the void (旬空) and the moving lines.
import { Solar } from 'lunar-typescript'
import { BRANCHES, BRANCH_INFO, CONTROLS, GENERATES, STEMS, type Branch, type Element, type Stem } from '../../shared/ganzhi'
import { hexagramByLines, trigramByLines, type Hexagram, type Line, type Trigram } from '../../iching/data'

/** A coin throw: how many of the three coins landed heads (heads count 3, tails 2). */
export type Throw = 0 | 1 | 2 | 3

/** The line a throw gives: 6 old yin (moving), 7 young yang, 8 young yin, 9 old yang (moving). */
export const throwValue = (heads: Throw): 6 | 7 | 8 | 9 => (6 + heads) as 6 | 7 | 8 | 9
const isYang = (v: number) => v === 7 || v === 9
const isMoving = (v: number) => v === 6 || v === 9

// ---------- 納甲: stems and branches on each trigram ----------

/** Stem and the three branches (bottom to top) of a trigram as the inner (lower) and outer (upper) half. */
const NAJIA: Record<string, { inner: [Stem, Branch[]]; outer: [Stem, Branch[]] }> = {
  乾: { inner: ['甲', ['子', '寅', '辰']], outer: ['壬', ['午', '申', '戌']] },
  坤: { inner: ['乙', ['未', '巳', '卯']], outer: ['癸', ['丑', '亥', '酉']] },
  震: { inner: ['庚', ['子', '寅', '辰']], outer: ['庚', ['午', '申', '戌']] },
  巽: { inner: ['辛', ['丑', '亥', '酉']], outer: ['辛', ['未', '巳', '卯']] },
  坎: { inner: ['戊', ['寅', '辰', '午']], outer: ['戊', ['申', '戌', '子']] },
  離: { inner: ['己', ['卯', '丑', '亥']], outer: ['己', ['酉', '未', '巳']] },
  艮: { inner: ['丙', ['辰', '午', '申']], outer: ['丙', ['戌', '子', '寅']] },
  兌: { inner: ['丁', ['巳', '卯', '丑']], outer: ['丁', ['亥', '酉', '未']] },
}

/** Stem and branch of each line, bottom to top. */
export function najia(hex: Hexagram): { stem: Stem; branch: Branch }[] {
  const lo = NAJIA[hex.lower.zh].inner
  const up = NAJIA[hex.upper.zh].outer
  return [...lo[1].map((b) => ({ stem: lo[0], branch: b })), ...up[1].map((b) => ({ stem: up[0], branch: b }))]
}

// ---------- 八宮: the eight palaces, world and response ----------

export type PalaceStage = '本宮' | '一世' | '二世' | '三世' | '四世' | '五世' | '游魂' | '歸魂'
const STAGE_WORLD: Record<PalaceStage, number> = { 本宮: 6, 一世: 1, 二世: 2, 三世: 3, 四世: 4, 五世: 5, 游魂: 4, 歸魂: 3 }

const flip = (lines: Line[], i: number) => lines.map((l, k) => (k === i ? ((1 - l) as Line) : l))

/** Every hexagram's palace and stage, built the classic way: change lines 1 to 5 in turn, then line 4 back (游魂), then the lower trigram back (歸魂). */
const PALACE_OF = (() => {
  const map = new Map<string, { palace: Trigram; stage: PalaceStage }>()
  const pures: Line[][] = [[1, 1, 1], [0, 0, 0], [1, 0, 0], [0, 1, 1], [0, 1, 0], [1, 0, 1], [0, 0, 1], [1, 1, 0]]
  for (const t of pures) {
    const palace = trigramByLines(t)
    let lines: Line[] = [...t, ...t]
    const put = (stage: PalaceStage) => map.set(lines.join(''), { palace, stage })
    put('本宮')
    ;(['一世', '二世', '三世', '四世', '五世'] as PalaceStage[]).forEach((stage, i) => {
      lines = flip(lines, i)
      put(stage)
    })
    lines = flip(lines, 3)
    put('游魂')
    lines = [...t, ...lines.slice(3)]
    put('歸魂')
  }
  return map
})()

export function palaceOf(hex: Hexagram): { palace: Trigram; stage: PalaceStage; world: number; response: number } {
  const p = PALACE_OF.get(hex.lines.join(''))!
  const world = STAGE_WORLD[p.stage]
  return { ...p, world, response: ((world + 2) % 6) + 1 }
}

// ---------- 六親 and 六神 ----------

export type Relative = '父母' | '兄弟' | '子孫' | '妻財' | '官鬼'
export const RELATIVE_EN: Record<Relative, { en: string; means: string }> = {
  父母: { en: 'Parents', means: 'parents and elders, documents, contracts, a house or a car, study and news' },
  兄弟: { en: 'Siblings', means: 'brothers, sisters, friends and rivals; also spending and competition for money' },
  子孫: { en: 'Children', means: 'children and pets, joy and rest, medicine and cures; it holds off trouble' },
  妻財: { en: 'Wealth', means: 'money and goods, a wife or girlfriend, and things you own or have lost' },
  官鬼: { en: 'Officials and ghosts', means: 'a job, a boss or the law, a husband or boyfriend; also illness, worry and trouble' },
}

export function relativeOf(palace: Element, line: Element): Relative {
  if (palace === line) return '兄弟'
  if (GENERATES[line] === palace) return '父母'
  if (GENERATES[palace] === line) return '子孫'
  if (CONTROLS[palace] === line) return '妻財'
  return '官鬼'
}

export type Spirit = '青龍' | '朱雀' | '勾陳' | '螣蛇' | '白虎' | '玄武'
const SPIRITS: Spirit[] = ['青龍', '朱雀', '勾陳', '螣蛇', '白虎', '玄武']
export const SPIRIT_EN: Record<Spirit, string> = {
  青龍: 'Green Dragon: joy, kindness and good news',
  朱雀: 'Vermilion Bird: talk, papers, quarrels and gossip',
  勾陳: 'Hooked Array: land, slowness and things held up',
  螣蛇: 'Flying Serpent: worry, strange events and false alarms',
  白虎: 'White Tiger: force, injury, illness and mourning',
  玄武: 'Black Tortoise: secrets, theft and deceit',
}
/** The spirit on line 1 by day stem: 甲乙 Green Dragon, 丙丁 Vermilion Bird, 戊 Hooked Array, 己 Flying Serpent, 庚辛 White Tiger, 壬癸 Black Tortoise. */
const FIRST_SPIRIT: Record<Stem, number> = { 甲: 0, 乙: 0, 丙: 1, 丁: 1, 戊: 2, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5 }

// ---------- Branch relations ----------

const bi = (b: Branch) => BRANCHES.indexOf(b)
export const clashes = (a: Branch, b: Branch) => Math.abs(bi(a) - bi(b)) === 6
const COMBINE = new Set(['子丑', '寅亥', '卯戌', '辰酉', '巳申', '午未'])
export const combines = (a: Branch, b: Branch) => COMBINE.has(a + b) || COMBINE.has(b + a)
/** The two void branches (旬空) of the ten-day week a day pillar is in. */
export function voidOf(stem: Stem, branch: Branch): [Branch, Branch] {
  const start = (bi(branch) - STEMS.indexOf(stem) + 12) % 12
  return [BRANCHES[(start + 10) % 12], BRANCHES[(start + 11) % 12]]
}
const el = (b: Branch): Element => BRANCH_INFO[b].element

// ---------- The cast ----------

export interface YaoLine {
  /** 1 (bottom) to 6 (top). */
  pos: number
  value: 6 | 7 | 8 | 9
  yang: boolean
  moving: boolean
  stem: Stem
  branch: Branch
  element: Element
  relative: Relative
  spirit: Spirit
  world: boolean
  response: boolean
  void: boolean
  /** What a moving line turns into. */
  changed?: { stem: Stem; branch: Branch; element: Element; relative: Relative }
}

export type YaoTopic = 'general' | 'career' | 'money' | 'love-woman' | 'love-man' | 'health' | 'study' | 'home' | 'children' | 'lost' | 'dispute' | 'travel'
export const YAO_TOPICS: { id: YaoTopic; en: string; use: Relative | '世'; why: string }[] = [
  { id: 'general', en: 'General question', use: '世', why: 'the world line 世 stands for you' },
  { id: 'career', en: 'Work, a job or promotion', use: '官鬼', why: '官鬼 is the job, the post and the boss' },
  { id: 'money', en: 'Money, a deal or a business', use: '妻財', why: '妻財 is money and goods' },
  { id: 'love-woman', en: 'Love or marriage: about a woman', use: '妻財', why: 'for a man asking about a woman, 妻財 is the partner' },
  { id: 'love-man', en: 'Love or marriage: about a man', use: '官鬼', why: 'for a woman asking about a man, 官鬼 is the partner' },
  { id: 'health', en: 'Health or an illness (your own)', use: '世', why: 'the world line 世 is you; 官鬼 is the illness and 子孫 the cure' },
  { id: 'study', en: 'An exam, a document or a contract', use: '父母', why: '父母 is papers, exams and news' },
  { id: 'home', en: 'A house, land or a car', use: '父母', why: '父母 is the roof over you and the vehicle that carries you' },
  { id: 'children', en: 'Children or pets', use: '子孫', why: '子孫 is children and animals in your care' },
  { id: 'lost', en: 'Something lost', use: '妻財', why: '妻財 is things you own' },
  { id: 'dispute', en: 'A dispute or a lawsuit', use: '世', why: 'the world line 世 is your side and the response line 應 the other side' },
  { id: 'travel', en: 'A journey', use: '世', why: 'the world line 世 is the traveller' },
]

export interface Moment {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export interface YaoCast {
  values: (6 | 7 | 8 | 9)[]
  main: Hexagram
  changed: Hexagram | null
  palace: Trigram
  stage: PalaceStage
  lines: YaoLine[]
  day: { stem: Stem; branch: Branch }
  month: Branch
  voids: [Branch, Branch]
  label: string
}

/** The day pillar and the solar-term month of a moment. */
function timeOf(m: Moment) {
  const lunar = Solar.fromYmdHms(m.year, m.month, m.day, m.hour, m.minute, 0).getLunar()
  const dayGz = lunar.getDayInGanZhi()
  return {
    day: { stem: dayGz[0] as Stem, branch: dayGz[1] as Branch },
    month: lunar.getMonthZhiExact() as Branch,
    label: `${lunar.getMonthInGanZhiExact()}月 ${dayGz}日`,
  }
}

/** Builds the full chart from six line values, bottom first, and the moment of the cast. */
export function castYao(values: (6 | 7 | 8 | 9)[], at: Moment): YaoCast {
  const mainLines = values.map((v) => (isYang(v) ? 1 : 0)) as Line[]
  const main = hexagramByLines(mainLines)
  const anyMoving = values.some(isMoving)
  const changed = anyMoving ? hexagramByLines(values.map((v, i) => (isMoving(v) ? ((1 - mainLines[i]) as Line) : mainLines[i]))) : null
  const { palace, stage, world, response } = palaceOf(main)
  const t = timeOf(at)
  const voids = voidOf(t.day.stem, t.day.branch)
  const nj = najia(main)
  const cj = changed ? najia(changed) : null
  const first = FIRST_SPIRIT[t.day.stem]
  const lines: YaoLine[] = values.map((v, i) => {
    const { stem, branch } = nj[i]
    const element = el(branch)
    return {
      pos: i + 1,
      value: v,
      yang: isYang(v),
      moving: isMoving(v),
      stem,
      branch,
      element,
      relative: relativeOf(palace.element, element),
      spirit: SPIRITS[(first + i) % 6],
      world: i + 1 === world,
      response: i + 1 === response,
      void: voids.includes(branch),
      changed: isMoving(v) && cj ? { ...cj[i], element: el(cj[i].branch), relative: relativeOf(palace.element, el(cj[i].branch)) } : undefined,
    }
  })
  return { values, main, changed, palace, stage, lines, day: t.day, month: t.month, voids, label: t.label }
}

/** Six random throws, bottom line first, from the browser's secure random numbers. */
export function tossCoins(rand: () => number = secureRandom): Throw[] {
  return Array.from({ length: 6 }, () => ([0, 1, 2].filter(() => rand() < 0.5).length as Throw))
}
function secureRandom(): number {
  const a = new Uint32Array(1)
  globalThis.crypto.getRandomValues(a)
  return a[0] / 2 ** 32
}

// ---------- Judging the question ----------

export type YaoTone = 'good' | 'mixed' | 'poor'

export interface YaoJudgement {
  topic: (typeof YAO_TOPICS)[number]
  /** The line that stands for the question, or a hidden one (伏神) found in the palace's pure hexagram. */
  use: { line: YaoLine; hidden: boolean } | null
  points: { text: string; weight: number }[]
  score: number
  tone: YaoTone
}

/** How the month treats an element: 旺 same, 相 fed by it, 休 feeding it, 囚 fighting it, 死 controlled by it. */
function monthStrength(e: Element, month: Element): { word: string; weight: number } {
  if (e === month) return { word: 'in season (旺)', weight: 2 }
  if (GENERATES[month] === e) return { word: 'fed by the month (相)', weight: 1 }
  if (GENERATES[e] === month) return { word: 'resting (休)', weight: 0 }
  if (CONTROLS[e] === month) return { word: 'trapped (囚)', weight: -1 }
  return { word: 'out of season (死)', weight: -2 }
}

/** The hidden line (伏神): the relative at the same place in the palace's pure hexagram, when the cast lacks it. */
function hiddenLine(c: YaoCast, rel: Relative): YaoLine | null {
  const pure = hexagramByLines([...c.palace.lines, ...c.palace.lines] as Line[])
  const nj = najia(pure)
  const i = nj.findIndex((x) => relativeOf(c.palace.element, el(x.branch)) === rel)
  if (i < 0) return null
  return { ...c.lines[i], stem: nj[i].stem, branch: nj[i].branch, element: el(nj[i].branch), relative: rel, moving: false, changed: undefined, void: c.voids.includes(nj[i].branch), world: false, response: false }
}

export function judge(c: YaoCast, topicId: YaoTopic): YaoJudgement {
  const topic = YAO_TOPICS.find((t) => t.id === topicId) ?? YAO_TOPICS[0]
  const points: YaoJudgement['points'] = []
  const add = (text: string, weight: number) => points.push({ text, weight })
  let use: YaoJudgement['use'] = null
  if (topic.use === '世') use = { line: c.lines.find((l) => l.world)!, hidden: false }
  else {
    const found = c.lines.filter((l) => l.relative === topic.use)
    // Prefer a moving one, then the one on the world or response line, then the first.
    const pick = found.find((l) => l.moving) ?? found.find((l) => l.world || l.response) ?? found[0]
    if (pick) use = { line: pick, hidden: false }
    else {
      const h = hiddenLine(c, topic.use)
      if (h) use = { line: h, hidden: true }
    }
  }
  if (!use) return { topic, use, points, score: 0, tone: 'mixed' }
  const u = use.line
  const name = `${topic.use === '世' ? 'The world line' : topic.use} (${u.stem}${u.branch} ${u.element}, line ${u.pos})`
  if (use.hidden) add(`${topic.use} does not show in the hexagram, so it is read hidden (伏神) under line ${u.pos}: the matter is not yet in plain view.`, -1)

  const m = monthStrength(u.element, el(c.month))
  add(`${name} is ${m.word} in the ${c.month} month.`, m.weight)
  if (clashes(u.branch, c.month)) add(`The ${c.month} month clashes ${u.branch}: broken by the month (月破), so it has little strength now.`, -2)
  const d = el(c.day.branch)
  if (d === u.element) add(`The ${c.day.stem}${c.day.branch} day has the same element and props it up.`, 1)
  else if (GENERATES[d] === u.element) add(`The ${c.day.stem}${c.day.branch} day feeds it.`, 1)
  else if (CONTROLS[d] === u.element) add(`The ${c.day.stem}${c.day.branch} day controls it.`, -1)
  if (clashes(u.branch, c.day.branch)) {
    if (m.weight > 0 && !u.moving) add(`The day clashes it; as it is strong this stirs it into action (暗動).`, 0.5)
    else if (!u.moving) add(`The day clashes it while it is weak: broken by the day (日破).`, -1)
  }
  if (u.void) add(`It is void (旬空) this ten-day week (${c.voids.join('')} are void): what you ask about is not there yet. It fills when the week turns or its branch is clashed.`, -1)

  if (u.moving && u.changed) {
    const ce = u.changed.element
    if (GENERATES[ce] === u.element) add(`It moves and turns into ${u.changed.branch}, which feeds it back (回頭生): it gains as it changes.`, 1.5)
    else if (CONTROLS[ce] === u.element) add(`It moves and turns into ${u.changed.branch}, which controls it (回頭克): it is undone as it changes.`, -2)
    else if (clashes(u.branch, u.changed.branch)) add(`It moves and turns into ${u.changed.branch}, which clashes it (化沖): the matter shifts and may break off.`, -1)
    else add(`It moves (to ${u.changed.branch}): the matter is under way.`, 0.5)
  }
  for (const l of c.lines) {
    if (!l.moving || l.pos === u.pos) continue
    if (GENERATES[l.element] === u.element) add(`Line ${l.pos}, ${l.relative} ${l.branch}, moves and feeds it (元神動): help is coming.`, 1)
    else if (CONTROLS[l.element] === u.element) add(`Line ${l.pos}, ${l.relative} ${l.branch}, moves and attacks it (忌神動): something works against you.`, -1.5)
  }
  if (topic.id === 'dispute' || topic.id === 'love-woman' || topic.id === 'love-man' || topic.id === 'money') {
    const w = c.lines.find((l) => l.world)!
    const r = c.lines.find((l) => l.response)!
    if (GENERATES[r.element] === w.element) add(`The response line 應 (the other side) feeds the world line 世 (you): they lean towards you.`, 1)
    else if (CONTROLS[r.element] === w.element) add(`The response line 應 (the other side) controls the world line 世 (you): they hold the upper hand.`, -1)
    else if (combines(w.branch, r.branch)) add(`The world and response lines combine (六合): the two sides can come together.`, 1)
    else if (clashes(w.branch, r.branch)) add(`The world and response lines clash: the two sides pull apart.`, -1)
  }
  if (topic.id === 'health') {
    const ghost = c.lines.find((l) => l.relative === '官鬼' && l.moving)
    const cure = c.lines.find((l) => l.relative === '子孫' && l.moving)
    if (ghost) add(`官鬼, the illness, moves on line ${ghost.pos}: the trouble is active.`, -1)
    if (cure) add(`子孫, the cure, moves on line ${cure.pos}: treatment works.`, 1)
  }
  const score = points.reduce((s, p) => s + p.weight, 0)
  return { topic, use, points, score, tone: score >= 2 ? 'good' : score <= -2 ? 'poor' : 'mixed' }
}
