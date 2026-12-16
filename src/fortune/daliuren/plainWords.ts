// Everyday words for the 大六壬 page (ROADMAP 8e, Po's rule: nothing is just jargon).
// The screen leads with these; the art's terms (四課, 三傳, 天將, 六親 ...) sit beside
// them in small grey type or under "Details". The copied text keeps the classic
// English in words.ts. Thai is in plainWords.th.ts with the same shape.
import type { Lang } from '../../i18n/lang'
import type { LrTone, Rel } from './daliuren'
import { EN, type LiurenWords } from './words'
import { TH } from './words.th'
import { VIEW_TH } from './plainWords.th'

export interface LiurenView {
  title: string
  advice: Record<LrTone, string>
  storyTitle: string
  /** The three steps: start, middle, end. */
  stage: [string, string, string]
  /** One step: what its helper or trouble means and what it touches on. */
  step: (means: string, kin: string) => string
  empty: string
  pointsLead: string
  caution: string
  lessonsTitle: string
  lessonsNote: string
  lessonLabel: (n: number) => string
  rel: Record<Rel, string>
  details: string
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const STAGE_EN: [string, string, string] = ['How it starts', 'How it turns', 'How it ends']
const STAGE_IN = ['the start', 'the middle', 'the end']

export const VIEW_EN: LiurenView = {
  title: 'How it looks',
  advice: {
    good: 'On the whole this leans your way. Go ahead, and watch the step that looks weakest.',
    mixed: 'Good and bad are mixed. Move carefully and be ready to change course.',
    poor: 'On the whole this leans against you. Wait, or find another way, before you commit.',
  },
  storyTitle: 'How the matter runs',
  stage: STAGE_EN,
  step: (means, kin) => `${cap(means)}. It touches on ${kin}.`,
  empty: 'Empty for now, so this step comes to little.',
  pointsLead: 'What tips the balance:',
  caution:
    'This is a first reading from the helpers and troubles on each step, the empty steps and how the end meets you. Someone trained in the art weighs far more, such as the board’s patterns (課體), the year and month spirits and your birth year, so take it as a start.',
  lessonsTitle: 'Where the matter comes from',
  lessonsNote: 'Four pairs taken from the day you asked. The first two are about you and the last two about the matter. Each pair is named by its animal sign, with how its two halves get on underneath.',
  lessonLabel: (n) => (n <= 2 ? `You ${n}` : `The matter ${n - 2}`),
  rel: { 下賊上: 'trouble from below', 上剋下: 'pressure from above', 比和: 'in step', 下生上: 'support from below', 上生下: 'support from above' },
  details: 'Details for 大六壬 readers',
}

/** The leaning in everyday words, for the screen. Same shape and weights as EN. */
export const PLAIN_EN: LiurenWords = {
  element: EN.element,
  // Getters, as in words.ts: the tables in daliuren.ts may not be ready when this file first runs.
  get method() {
    return EN.method
  },
  get general() {
    return EN.general
  },
  get kin() {
    return EN.kin
  },
  kinName: EN.kinName,
  rel: EN.rel,
  get tone() {
    return EN.tone
  },
  label: EN.label,
  point: {
    transmission: ({ stage, general, kin }) => `${STAGE_EN[stage]}: ${EN.general[general].means}. It touches on ${EN.kin[kin]}.`,
    void: (_branch, stage) => `${cap(stage === undefined ? 'one step' : STAGE_IN[stage])} is empty for now, so that step comes to little.`,
    endFeeds: 'The way it ends helps you: the outcome supports you.',
    endControls: 'The way it ends presses on you: the outcome is hard on you.',
    youControl: 'You have the upper hand over how it ends: you can take hold of the result, with effort.',
    fuyin: 'The board sits still: things are stuck, so waiting suits you better than moving.',
    fanyin: 'The board is turned right round: things go back and forth, so expect reversals.',
  },
}

export const LIUREN_VIEW: Record<Lang, LiurenView> = { en: VIEW_EN, th: VIEW_TH }
/** The words the screen uses for the leaning: everyday English, and the Thai in words.th.ts (Thai is screen-only). */
export const LIUREN_PLAIN: Record<Lang, LiurenWords> = { en: PLAIN_EN, th: TH }
