import { describe, expect, it } from 'vitest'
import {
  AGREE_WORDS,
  DAY_TOPICS,
  allAgree,
  capped,
  combineRow,
  followChoices,
  isSplit,
  nearestAgreed,
  overall,
  purposeBoost,
  purposeTopics,
  slotRatingOf,
  traditionViews,
  verdictOf,
  type ArtScore,
  type DayTopic,
  type RowResult,
  type TraditionId,
} from '.'

const art = (art: string, tradition: TraditionId, score: number | null, weight = 1, firm?: string[]): ArtScore => ({ art, tradition, score, weight, ...(firm ? { firm } : {}) })
const EN = AGREE_WORDS.en
const TH = AGREE_WORDS.th

describe('scores and thresholds', () => {
  it('reads a score as a result', () => {
    expect(verdictOf(2)).toBe('veryGood')
    expect(verdictOf(0.5)).toBe('veryGood')
    expect(verdictOf(0.49)).toBe('good')
    expect(verdictOf(0.1)).toBe('good')
    expect(verdictOf(0.09)).toBe('mixed')
    expect(verdictOf(-0.34)).toBe('mixed')
    expect(verdictOf(-0.35)).toBe('avoid')
    expect(verdictOf(-2)).toBe('avoid')
  })

  it('caps at Mixed', () => {
    expect(capped('veryGood')).toBe('mixed')
    expect(capped('good')).toBe('mixed')
    expect(capped('split')).toBe('mixed')
    expect(capped('mixed')).toBe('mixed')
    expect(capped('avoid')).toBe('avoid')
  })

  it('maps results to hour ratings', () => {
    expect(slotRatingOf('veryGood')).toBe('good')
    expect(slotRatingOf('good')).toBe('good')
    expect(slotRatingOf('split')).toBe('fair')
    expect(slotRatingOf('mixed')).toBe('fair')
    expect(slotRatingOf('avoid')).toBe('poor')
    expect(slotRatingOf(null)).toBe('fair')
  })
})

describe('averaging inside a tradition', () => {
  it('averages the arts of one tradition, so four Chinese arts count as one tradition', () => {
    const v = traditionViews([art('bazi', 'chinese', 2), art('ziwei', 'chinese', 2), art('flyingstars', 'chinese', 2), art('ninestar', 'chinese', -2), art('western', 'western', -1)])
    expect(v.map((x) => [x.tradition, x.score])).toEqual([
      ['chinese', 1],
      ['western', -1],
    ])
  })

  it('leaves out arts with no view, and traditions with none', () => {
    const v = traditionViews([art('bazi', 'chinese', null), art('ziwei', 'chinese', 1), art('saju', 'korean', null)])
    expect(v).toHaveLength(1)
    expect(v[0].score).toBe(1)
  })

  it('counts a half-weight art half', () => {
    // western +2 at full weight, numerology −2 at half: (2 − 1) / 1.5 = 0.67
    const v = traditionViews([art('western', 'western', 2), art('numerology', 'western', -2, 0.5)])
    expect(v[0].score).toBe(0.67)
  })

  it('keeps a lone half-weight art at its own score', () => {
    expect(traditionViews([art('numerology', 'western', -2, 0.5)])[0].score).toBe(-2)
  })
})

describe('combining traditions', () => {
  it('averages the traditions with a view, and counts those that agree', () => {
    // Western says "neither" (0): shown, but left out of the average: (2 + 1 + 1) / 3 = 1.33.
    const r = combineRow([art('bazi', 'chinese', 2), art('saju', 'korean', 1), art('thai', 'thaiIndian', 1), art('western', 'western', 0)])
    expect(r.score).toBe(1.33)
    expect(r.verdict).toBe('veryGood')
    expect(r.traditions.find((t) => t.tradition === 'western')!.neutral).toBe(true)
    expect([r.agree, r.total]).toEqual([3, 4])
  })

  it('leaves a tradition out of the average only when every art in it says neither', () => {
    // Chinese: bazi +1, ziwei 0 → 0.5 (the 0 still counts inside the tradition); Western 0 left out.
    const r = combineRow([art('bazi', 'chinese', 1), art('ziwei', 'chinese', 0), art('western', 'western', 0), art('saju', 'korean', -0.5)])
    expect(r.score).toBe(0)
    expect(r.verdict).toBe('mixed')
  })

  it('gives no view when no art has one', () => {
    const r = combineRow([art('bazi', 'chinese', null)])
    expect(r.verdict).toBeNull()
    expect(r.total).toBe(0)
  })

  it('doubles the traditions known for the purpose', () => {
    const arts = [art('bazi', 'chinese', 2), art('western', 'western', -1), art('saju', 'korean', -1)]
    // plain: (2 − 1 − 1) / 3 = 0 → split? Chinese +2 and others −1, score 0: split.
    expect(combineRow(arts).verdict).toBe('split')
    // Chinese ×2: (4 − 1 − 1) / 4 = 0.5 → very good
    const r = combineRow(arts, { boost: ['chinese'] })
    expect(r.score).toBe(0.5)
    expect(r.verdict).toBe('veryGood')
    expect(r.traditions[0].weight).toBe(2)
  })

  it('doubles the user’s own tradition, and boosts stack', () => {
    const r = combineRow([art('thai', 'thaiIndian', 1), art('western', 'western', -1)], { boost: ['thaiIndian'], own: 'thaiIndian' })
    expect(r.traditions.find((t) => t.tradition === 'thaiIndian')!.weight).toBe(4)
    expect(r.score).toBe(0.6) // (4 − 1) / 5
    expect(r.verdict).toBe('veryGood')
  })
})

describe('split against mixed', () => {
  it('is split when strong views on both sides cancel out', () => {
    const r = combineRow([art('thai', 'thaiIndian', 2), art('western', 'western', -2)])
    expect(r.verdict).toBe('split')
    expect(r.sides!.yes.map((t) => t.tradition)).toEqual(['thaiIndian'])
    expect(r.sides!.no.map((t) => t.tradition)).toEqual(['western'])
    expect(followChoices(r)).toEqual(['thaiIndian', 'western'])
  })

  it('is split at exactly +1 and −1', () => {
    expect(combineRow([art('thai', 'thaiIndian', 1), art('western', 'western', -1)]).verdict).toBe('split')
  })

  it('is mixed when the views are mild', () => {
    expect(combineRow([art('thai', 'thaiIndian', 0.9), art('western', 'western', -0.9)]).verdict).toBe('mixed')
    expect(combineRow([art('thai', 'thaiIndian', 0), art('western', 'western', 0)]).verdict).toBe('mixed')
  })

  it('is not split when one side wins clearly', () => {
    // three strongly for, one strongly against: (2 + 2 + 2 − 2) / 4 = 1 → very good, 3 of 4 agree
    const r = combineRow([art('bazi', 'chinese', 2), art('saju', 'korean', 2), art('thai', 'thaiIndian', 2), art('western', 'western', -2)])
    expect(r.verdict).toBe('veryGood')
    expect([r.agree, r.total]).toEqual([3, 4])
    expect(isSplit(r.traditions, r.score)).toBe(false)
  })

  it('needs the score strictly between −0.35 and +0.1', () => {
    // +2, −1, −1, −1 → −0.25 → split
    expect(combineRow([art('a', 'chinese', 2), art('b', 'western', -1), art('c', 'korean', -1), art('d', 'thaiIndian', -1)]).verdict).toBe('split')
    // +1, −1, −1, −1 → −0.5 → avoid
    expect(combineRow([art('a', 'chinese', 1), art('b', 'western', -1), art('c', 'korean', -1), art('d', 'thaiIndian', -1)]).verdict).toBe('avoid')
    // +2, +1, −1 → 0.67 → very good
    expect(combineRow([art('a', 'chinese', 2), art('b', 'korean', 1), art('c', 'western', -1)]).verdict).toBe('veryGood')
    // +1, +1, −1 → 0.33 → good
    expect(combineRow([art('a', 'chinese', 1), art('b', 'korean', 1), art('c', 'western', -1)]).verdict).toBe('good')
  })
})

describe('the user’s own tradition settles a split', () => {
  const arts = [art('thai', 'thaiIndian', 2), art('vedic', 'thaiIndian', 2), art('western', 'western', -2), art('bazi', 'chinese', -2)]
  it('follows the user’s tradition', () => {
    // Thai and Indian ×2: (4 − 2 − 2) / 4 = 0 → still split, settled by Thai and Indian (+2 → very good)
    const r = combineRow(arts, { own: 'thaiIndian' })
    expect(r.raw).toBe('split')
    expect(r.verdict).toBe('veryGood')
    expect(r.settledBy).toBe('thaiIndian')
    expect(r.sides!.no.map((t) => t.tradition)).toEqual(['chinese', 'western'])
  })

  it('does not settle when asked not to (Compatibility)', () => {
    const r = combineRow(arts, { own: 'thaiIndian', settle: false })
    expect(r.verdict).toBe('split')
    expect(r.settledBy).toBeUndefined()
  })

  it('does nothing when the user’s tradition has no view', () => {
    expect(combineRow([art('thai', 'thaiIndian', 2), art('western', 'western', -2)], { own: 'korean' }).verdict).toBe('split')
  })
})

describe('firm don’ts', () => {
  it('from one tradition alone always show, but do not cap the result', () => {
    const r = combineRow([art('bazi', 'chinese', 2), art('saju', 'korean', 2), art('thai', 'thaiIndian', -2, 1, ['วันอุบาทว์']), art('western', 'western', 2)])
    expect(r.verdict).toBe('veryGood')
    expect(r.capped).toBeUndefined()
    expect(r.firm).toEqual([{ art: 'thai', text: 'วันอุบาทว์', tradition: 'thaiIndian' }])
  })

  it('from two traditions keep the result at Mixed', () => {
    // Western: western +2, numerology −2 at half weight → 0.67; (2 + 2 − 2 + 0.67) / 4 = 0.67
    const r = combineRow([art('bazi', 'chinese', 2), art('saju', 'korean', 2), art('thai', 'thaiIndian', -2, 1, ['วันอุบาทว์']), art('western', 'western', 2), art('numerology', 'western', -2, 0.5, ['7'])])
    expect(r.raw).toBe('veryGood')
    expect(r.verdict).toBe('mixed')
    expect(r.capped).toBe(true)
  })

  it('from the user’s own tradition keep the result at Mixed alone', () => {
    const r = combineRow([art('bazi', 'chinese', 2), art('saju', 'korean', 2), art('thai', 'thaiIndian', -2, 1, ['วันอุบาทว์']), art('western', 'western', 2)], { own: 'thaiIndian' })
    expect(r.raw).toBe('good') // (2 + 2 − 4 + 2) / 5 = 0.4
    expect(r.verdict).toBe('mixed')
  })

  it('still apply after the user’s tradition settles a split its way', () => {
    const r = combineRow([art('thai', 'thaiIndian', 2), art('bazi', 'chinese', -2, 1, ['破日']), art('western', 'western', -2, 1, ['Moon void of course'])], { own: 'thaiIndian' })
    expect(r.settledBy).toBe('thaiIndian')
    expect(r.verdict).toBe('mixed')
    expect(r.firm).toHaveLength(2)
  })

  it('leave Avoid as it is', () => {
    expect(combineRow([art('thai', 'thaiIndian', -2, 1, ['x'])]).verdict).toBe('avoid')
  })
})

describe('agreement and the nearest agreed day', () => {
  const yes = combineRow([art('a', 'chinese', 2), art('b', 'western', 1)])
  const partly = combineRow([art('a', 'chinese', 2), art('b', 'western', -0.5), art('c', 'korean', 1)])
  const split = combineRow([art('a', 'chinese', 2), art('b', 'western', -2)])
  const firm = combineRow([art('a', 'chinese', 2, 1, ['x']), art('b', 'western', 2, 1, ['y'])])
  it('needs a Good result, no tradition below 0, and no firm don’t that caps it', () => {
    expect(allAgree(yes)).toBe(true)
    expect(allAgree(combineRow([art('a', 'chinese', 2), art('b', 'western', 0)]))).toBe(true)
    expect(allAgree(combineRow([art('a', 'chinese', 2, 1, ['x']), art('b', 'western', 2)]))).toBe(true)
    expect(allAgree(partly)).toBe(false)
    expect(allAgree(split)).toBe(false)
    expect(allAgree(firm)).toBe(false)
    expect(allAgree(null)).toBe(false)
  })

  it('finds the first such day', () => {
    expect(nearestAgreed([split, partly, null, firm, yes, yes])).toBe(4)
    expect(nearestAgreed([split, partly])).toBe(-1)
  })
})

describe('the overall result with no purpose', () => {
  const rows = (m: Partial<Record<DayTopic, RowResult>>) => m
  const good = combineRow([art('a', 'chinese', 2), art('b', 'western', 1)])
  const bad = combineRow([art('a', 'chinese', -2), art('b', 'western', -1)])
  const split = combineRow([art('a', 'chinese', 2), art('b', 'western', -2)])
  const mixed = combineRow([art('a', 'chinese', 0), art('b', 'western', 0)])

  it('groups the topics and averages each tradition over them', () => {
    const o = overall(rows({ work: good, money: good, love: bad, travel: split, health: mixed }), DAY_TOPICS)
    expect(o.good).toEqual(['work', 'money'])
    expect(o.avoid).toEqual(['love'])
    expect(o.split).toEqual(['travel'])
    expect(o.mixed).toEqual(['health'])
    expect(o.none).toEqual(['study', 'home'])
    // Chinese (2 + 2 − 2 + 2 + 0) / 5 = 0.8, Western (1 + 1 − 1 − 2 + 0) / 5 = −0.2 → 0.3, good
    expect(o.result.verdict).toBe('good')
  })

  it('is split only when most topics are split', () => {
    expect(overall(rows({ work: split, money: split, love: good }), DAY_TOPICS).result.verdict).toBe('split')
    expect(overall(rows({ work: split, money: good }), DAY_TOPICS).result.verdict).not.toBe('split')
  })

  it('lets the user’s tradition settle a mostly split day', () => {
    const o = overall(rows({ work: split, money: split }), DAY_TOPICS, { own: 'western' })
    expect(o.result.raw).toBe('split')
    expect(o.result.verdict).toBe('avoid')
    expect(o.result.settledBy).toBe('western')
  })

  it('counts a firm don’t only when it caps every topic', () => {
    const firm = combineRow([art('a', 'chinese', 2, 1, ['破日']), art('b', 'western', 2, 1, ['void'])])
    expect(overall(rows({ work: firm, money: good }), DAY_TOPICS).result.verdict).toBe('veryGood')
    expect(overall(rows({ work: firm, money: firm }), DAY_TOPICS).result.verdict).toBe('mixed')
  })
})

describe('headline sentences', () => {
  it('builds the no-purpose sentence from the topics', () => {
    expect(EN.fromTopics({ good: ['work', 'money'], split: ['travel'], avoid: ['love'], mixed: [] })).toBe('Good for work and money; unclear for travel; not a day for love.')
    expect(EN.fromTopics({ good: [], split: [], avoid: [], mixed: ['health'] })).toBe('An ordinary day: nothing stands out.')
    expect(TH.fromTopics({ good: ['การงาน', 'การเงิน'], split: [], avoid: ['ความรัก'], mixed: [] })).toBe('ดีเรื่องการงาน และการเงิน ไม่ใช่วันของความรัก')
  })

  it('names the purpose in the sentence', () => {
    expect(EN.forPurpose('good', 'Signing a contract or deal')).toBe('Good for signing a contract or deal.')
    expect(EN.forPurpose('split', 'Wedding')).toBe('The traditions disagree on wedding.')
    expect(EN.agreeCount(3, 4)).toBe('3 of 4 traditions agree.')
    expect(TH.agreeCount(3, 4)).toBe('3 ใน 4 สายเห็นตรงกัน')
  })

  it('has every word in both languages', () => {
    for (const w of [EN, TH]) {
      for (const k of DAY_TOPICS) expect(w.topic[k]).toBeTruthy()
      expect(Object.keys(w.verdict)).toHaveLength(5)
    }
  })
})

describe('purpose tables', () => {
  const P = (id: string, group: string) => ({ id, group })
  it('reads a purpose’s topics by its id, then its menu section', () => {
    expect(purposeTopics(P('wedding', 'love'))).toEqual(['love', 'home'])
    expect(purposeTopics(P('contract', 'money'))).toEqual(['money', 'work'])
    expect(purposeTopics(P('money', 'money'))).toEqual(['money'])
    expect(purposeTopics(P('travel', 'travel'))).toEqual(['travel'])
    expect(purposeTopics(P('any', 'general'))).toEqual([])
  })

  it('doubles the traditions known for the purpose', () => {
    expect(purposeBoost(P('wedding', 'love'))).toEqual(['chinese', 'thaiIndian', 'japanese'])
    expect(purposeBoost(P('move', 'home'))).toEqual(['chinese', 'thaiIndian', 'korean'])
    expect(purposeBoost(P('business', 'money'))).toEqual(['chinese', 'thaiIndian'])
    expect(purposeBoost(P('firstdate', 'modern'))).toEqual([])
    expect(purposeBoost(P('contract', 'money'))).toEqual([])
    expect(purposeBoost(P('any', 'general'))).toEqual([])
  })
})
