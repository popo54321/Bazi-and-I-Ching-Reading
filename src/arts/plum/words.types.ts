// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Element } from '../../core/ganzhi/index.ts'
import type { CastInput, CastSteps, Relation, Strength, Tone } from './cast.ts'
import type { Hexagram, Trigram } from './data.ts'
import type { SignGroup } from './signs.ts'
import type { Topic } from './texts.ts'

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
