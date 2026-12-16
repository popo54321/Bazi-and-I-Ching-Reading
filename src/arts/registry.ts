// The art registry: one entry per chart art, built from the arts' existing modules
// (docs/architecture.md, sections 8 and 9, PR 7). Pages read the arts from here
// instead of keeping their own lists. Each page keeps its own order (ORDER) and its
// own names for the arts (names), so nothing a user sees changes.
//
// No React here: the views are in views.ts and the calendars in calendars.ts.
// The light part (ids, orders, names, looks) is in base.ts, so files the arts
// themselves import, such as the Good days types and the themes, can read it
// without importing every art.
import { chineseDay } from '../calendar/gooddays/chinese'
import { flyingStarsDay } from '../calendar/gooddays/flyingstars'
import { japaneseDay } from '../calendar/gooddays/japanese'
import { koreanDay } from '../calendar/gooddays/korean'
import { numerologyDay } from '../calendar/gooddays/numerology'
import { thaiDay } from '../calendar/gooddays/thai'
import { vedicDay } from '../calendar/gooddays/vedic'
import { westernDay } from '../calendar/gooddays/western'
import { ziweiDay } from '../calendar/gooddays/ziwei'
import { baziExport, flyingStarsExport, ziweiExport } from '../export/calendar/arts/chinese'
import { nineStarExport, sajuExport } from '../export/calendar/arts/eastAsia'
import { thaiExport, vedicExport } from '../export/calendar/arts/south'
import { numerologyExport, westernExport } from '../export/calendar/arts/west'
import { bazi as baziArticle } from '../learn/articles/bazi'
import { bazi as baziArticleTh } from '../learn/articles/bazi.th'
import { flyingstars as flyingstarsArticle } from '../learn/articles/flyingstars'
import { flyingstars as flyingstarsArticleTh } from '../learn/articles/flyingstars.th'
import { ninestar as ninestarArticle } from '../learn/articles/ninestar'
import { ninestar as ninestarArticleTh } from '../learn/articles/ninestar.th'
import { numerology as numerologyArticle } from '../learn/articles/numerology'
import { numerology as numerologyArticleTh } from '../learn/articles/numerology.th'
import { saju as sajuArticle } from '../learn/articles/saju'
import { saju as sajuArticleTh } from '../learn/articles/saju.th'
import { thai as thaiArticle } from '../learn/articles/thai'
import { thai as thaiArticleTh } from '../learn/articles/thai.th'
import { vedic as vedicArticle } from '../learn/articles/vedic'
import { vedic as vedicArticleTh } from '../learn/articles/vedic.th'
import { western as westernArticle } from '../learn/articles/western'
import { western as westernArticleTh } from '../learn/articles/western.th'
import { ziwei as ziweiArticle } from '../learn/articles/ziwei'
import { ziwei as ziweiArticleTh } from '../learn/articles/ziwei.th'
import * as luck from '../lucky/byArt'
import { baziMatch, fengShuiMatch, nineStarMatch, sajuMatch, ziweiMatch } from '../match/east'
import { thaiMatch, vedicMatch } from '../match/south'
import { numerologyMatch, westernMatch } from '../match/west'
import { systemInfo } from '../systems/systems'
import { SYSTEMS_TH } from '../systems/systems.th'
import { ART_BASE } from './base'
import type { ArtBase, ArtId, ArtModule } from './types'

export { ART_BASE, ART_IDS, ORDER } from './base'

type Parts = Omit<ArtModule, keyof ArtBase | 'info'>

/** One art's entry: its light part, its All systems text and its code for each page. */
const entry = (id: ArtId, parts: Parts): ArtModule => ({ ...ART_BASE[id], info: { en: systemInfo(id), th: SYSTEMS_TH[id] }, ...parts })

/** Every chart art, culture by culture. Read a page's order from ORDER, not from this object. */
export const ARTS: Record<ArtId, ArtModule> = {
  bazi: entry('bazi', {
    goodDays: chineseDay,
    match: { read: (a, b, purpose, { lang }) => baziMatch(a, b, purpose, lang), skip: 'unread' },
    export: baziExport,
    exportSize: { perDay: 330, profile: 2400 },
    lucky: { person: luck.baziPerson, day: luck.baziDay },
    article: { en: baziArticle, th: baziArticleTh },
  }),
  ziwei: entry('ziwei', {
    goodDays: ziweiDay,
    match: { read: (a, b, purpose, { lang }) => ziweiMatch(a, b, purpose, lang), skip: 'needsTime' },
    export: ziweiExport,
    exportSize: { perDay: 190, profile: 1200 },
    article: { en: ziweiArticle, th: ziweiArticleTh },
  }),
  flyingstars: entry('flyingstars', {
    goodDays: flyingStarsDay,
    match: { read: (a, b, purpose, { lang }) => fengShuiMatch(a, b, purpose, lang), skip: 'unread' },
    export: flyingStarsExport,
    exportSize: { perDay: 150, profile: 500 },
    article: { en: flyingstarsArticle, th: flyingstarsArticleTh },
  }),
  ninestar: entry('ninestar', {
    goodDays: japaneseDay,
    match: { read: (a, b, purpose, { lang }) => nineStarMatch(a, b, purpose, lang), skip: 'unread' },
    export: nineStarExport,
    exportSize: { perDay: 230, profile: 1600 },
    lucky: { person: luck.nineStarPerson },
    article: { en: ninestarArticle, th: ninestarArticleTh },
  }),
  saju: entry('saju', {
    goodDays: koreanDay,
    match: { read: (a, b, purpose, { lang }) => sajuMatch(a, b, purpose, lang), skip: 'unread' },
    export: sajuExport,
    exportSize: { perDay: 210, profile: 2200 },
    article: { en: sajuArticle, th: sajuArticleTh },
  }),
  thai: entry('thai', {
    goodDays: thaiDay,
    match: { read: (a, b, purpose, { lang }) => thaiMatch(a, b, purpose, lang), skip: 'unread' },
    export: thaiExport,
    exportSize: { perDay: 420, profile: 1300 },
    lucky: { person: luck.thaiPerson, day: luck.thaiDay },
    article: { en: thaiArticle, th: thaiArticleTh },
  }),
  vedic: entry('vedic', {
    goodDays: vedicDay,
    match: { read: (a, b, purpose, { lang }) => vedicMatch(a, b, purpose, lang), skip: 'unread' },
    export: vedicExport,
    exportSize: { perDay: 400, profile: 3500 },
    lucky: { person: luck.vedicPerson, day: luck.vedicDay },
    article: { en: vedicArticle, th: vedicArticleTh },
  }),
  western: entry('western', {
    goodDays: westernDay,
    match: { read: (a, b, purpose, { lang }) => westernMatch(a, b, purpose, lang), skip: 'unread' },
    export: westernExport,
    exportSize: { perDay: 230, profile: 1700 },
    lucky: { person: luck.westernPerson },
    article: { en: westernArticle, th: westernArticleTh },
  }),
  numerology: entry('numerology', {
    goodDays: numerologyDay,
    match: { read: (a, b, purpose, { today, lang }) => numerologyMatch(a, b, purpose, today, lang), skip: 'unread' },
    export: numerologyExport,
    exportSize: { perDay: 170, profile: 1500 },
    lucky: { person: luck.numerologyPerson, day: luck.numerologyDay },
    article: { en: numerologyArticle, th: numerologyArticleTh },
  }),
}
