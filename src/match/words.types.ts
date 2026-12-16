// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Aspect } from '../arts/western/western'
import type { NumerologyMatchWords } from '../arts/numerology/matchWords'
import type { ThaiMatchWords } from '../arts/thai/matchWords'
import type { VedicMatchWords } from '../arts/vedic/matchWords'
import type { ZiweiMatchWords } from '../arts/ziwei/matchWords'
import type { NineStarMatchWords } from '../arts/ninestar/matchWords'
import type { FlyingStarsMatchWords } from '../arts/flyingstars/matchWords'
import type { SajuMatchWords } from '../arts/saju/matchWords'
import type { BaziMatchWords } from '../arts/bazi/matchWords'
import type { MatchTone } from '../core/tone'
import type { Purpose } from './kinds'
import type { ArtId } from '../arts/ids'

export interface MatchWords extends BaziMatchWords, NumerologyMatchWords, ThaiMatchWords, VedicMatchWords, NineStarMatchWords, ZiweiMatchWords, FlyingStarsMatchWords, SajuMatchWords {
  list: (xs: string[]) => string
  /** The art's name on the page and in "left out". */
  artName: Record<ArtId, string>
  method: Record<ArtId, string> & { vedicWork: string; westernWork: string; vedicKin: string; westernKin: string }
  headline: Record<MatchTone, Record<Purpose, string>>
  skip: { unread: string; needsTime: string }

  // Western
  point: (k: Aspect['a']) => string
  aspectVerb: Record<Aspect['name'], string>
  aspectName: (n: Aspect['name']) => string
  contact: (a: string, pa: string, verb: string, b: string, pb: string, name: string, orb: string) => string
  lighter: (n: number, easy: boolean) => string
  sameElement: (body: 'Sun' | 'Moon', el: string) => string
  complement: (body: 'Sun' | 'Moon', x: string, y: string) => string
  fewContacts: string
  noTimes: string
}
