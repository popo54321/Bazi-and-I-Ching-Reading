import { beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import { gdPerson } from '../../calendar/gooddays/person.ts'
import { _resetPeopleCache } from '../../people/people.ts'
import MatchPage from './MatchPage.tsx'
import { branchRelation } from '../../match/branches.ts'
import { compare, matchText, overallTone } from '../../match/match.ts'
import { ashtakoota, vashyaOf, vedicMatch } from '../../arts/vedic/match.ts'
import type { ArtMatch } from '../../match/types.ts'

const mem = new Map<string, string>()
beforeAll(() => {
  globalThis.localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
    key: (i: number) => [...mem.keys()][i] ?? null,
    get length() {
      return mem.size
    },
  } as Storage
})

const base = { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const po = gdPerson(computeChart({ ...base, date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, gender: 'male' }), 'Po')
const qi = gdPerson(computeChart({ ...base, date: { year: 1996, month: 8, day: 20 }, time: { hour: 14, minute: 0 }, gender: 'female' }), 'Qi')
const today = new Date(2026, 11, 15)

/** A Moon in the middle of a nakshatra (index 0 = Ashwini), with its sidereal sign. */
const moon = (nak: number) => {
  const lon = nak * (360 / 27) + 360 / 54
  return { lon, sign: Math.floor(lon / 30), nak }
}
const kootas = (boy: number, girl: number) => Object.fromEntries(ashtakoota(moon(boy), moon(girl)).kootas.map((k) => [k.name, k.got]))

describe('Ashtakoota', () => {
  it('scores Rohini (groom) with Swati (bride) as worked by hand: 15 of 36', () => {
    // Rohini: Taurus, Vaishya, Chatushpada, Serpent, Manushya, Antya. Swati: Libra, Shudra, Manava, Buffalo, Deva, Antya.
    const k = ashtakoota(moon(3), moon(14))
    expect(k.kootas.map((x) => x.got)).toEqual([1, 0.5, 1.5, 1, 5, 6, 0, 0])
    expect(k.total).toBe(15)
    expect(k.nadiDosha).toBe(true)
    expect(k.bhakootDosha).toBe(true)
  })

  it('gives the same star full Yoni and Gana but no Nadi', () => {
    const k = kootas(7, 7)
    expect(k.Yoni).toBe(4)
    expect(k.Gana).toBe(6)
    expect(k.Nadi).toBe(0)
    expect(k.Bhakoot).toBe(7)
  })

  it('counts Tara the classic way: the 3rd, 5th and 7th stars score nothing', () => {
    // Bride Krittika to groom Ashwini is the 26th star (Mitra); groom to bride is the 3rd (Vipat).
    expect(kootas(0, 2).Tara).toBe(1.5)
    // Bride Ashwini to groom Bharani is the 2nd (Sampat); Bharani back to Ashwini is the 27th (Parama Mitra).
    expect(kootas(1, 0).Tara).toBe(3)
  })

  it('fails Bhakoot at 2/12, 5/9 and 6/8 signs apart', () => {
    // Moon signs: Ashwini Aries, Rohini Taurus, Ardra Gemini, Magha Leo, Chitra (second half) Libra.
    expect(kootas(0, 3).Bhakoot).toBe(0) // Aries and Taurus
    expect(kootas(0, 9).Bhakoot).toBe(0) // Aries and Leo
    expect(kootas(0, 5).Bhakoot).toBe(7) // Aries and Gemini
    expect(kootas(0, 14).Bhakoot).toBe(7) // Aries and Libra
  })

  it('reads Varna for the groom against the bride, and Graha Maitri by the sign lords', () => {
    // Groom Ardra (Gemini, Shudra) and bride Pushya (Cancer, Brahmin): no Varna point.
    expect(kootas(5, 7).Varna).toBe(0)
    expect(kootas(7, 5).Varna).toBe(1)
    // Leo (Sun) and Libra (Venus) are enemies; Cancer (Moon) and Gemini (Mercury) score 1.
    expect(kootas(9, 14)['Graha Maitri']).toBe(0)
    expect(kootas(7, 5)['Graha Maitri']).toBe(1)
  })

  it('splits Sagittarius and Capricorn at 15° for Vashya', () => {
    expect(vashyaOf(240 + 10)).toBe(1) // human
    expect(vashyaOf(240 + 20)).toBe(0) // four-footed
    expect(vashyaOf(270 + 10)).toBe(0)
    expect(vashyaOf(270 + 20)).toBe(2) // water
    expect(vashyaOf(120 + 5)).toBe(3) // Leo, wild
  })

  it('puts the man on the groom side whichever person comes first', () => {
    const one = vedicMatch(po, qi, 'love')!
    const two = vedicMatch(qi, po, 'love')!
    expect(one.headline).toBe(two.headline)
    expect(one.headline.startsWith('15 of 36')).toBe(true)
    expect(one.tone).toBe('hard')
  })
})

describe('Branch relations', () => {
  it('names combine, clash, trine, harm, punishment and 원진', () => {
    expect(branchRelation('子', '丑')).toBe('combine')
    expect(branchRelation('子', '午')).toBe('clash')
    expect(branchRelation('申', '辰')).toBe('trine')
    expect(branchRelation('子', '未')).toBe('harm')
    expect(branchRelation('子', '未', true)).toBe('wonjin')
    expect(branchRelation('辰', '辰')).toBe('punish')
    expect(branchRelation('寅', '寅')).toBe('same')
    expect(branchRelation('子', '寅')).toBe('none')
  })
})

describe('Compatibility', () => {
  const love = compare(po, qi, 'love', today)
  const art = (id: string) => love.arts.find((a) => a.art === id)!

  it('reads all nine arts when both birth times are known', () => {
    expect(love.arts.map((a) => a.art)).toEqual(['bazi', 'ziwei', 'flyingstars', 'ninestar', 'saju', 'thai', 'vedic', 'western', 'numerology'])
    expect(love.skipped).toEqual([])
    for (const a of love.arts) {
      expect(a.score).toBeGreaterThanOrEqual(0)
      expect(a.score).toBeLessThanOrEqual(100)
      expect(a.points.length).toBeGreaterThan(0)
    }
  })

  it('gives each art its own reading of Po and Qi', () => {
    // Day branches 未 and 丑 clash.
    expect(art('bazi').points.some((p) => p.tone === 'hard' && p.text.includes('六沖'))).toBe(true)
    // Gua 6 and Gua 2 meet as 延年.
    expect(art('flyingstars').points[0].text).toContain('延年')
    // 六白 metal controls 四緑 wood.
    expect(art('ninestar').tone).toBe('hard')
    // Friday (Venus) and Tuesday (Mars) are คู่มิตร; Qi's Tuesday is ศรี in Po's ทักษา.
    expect(art('thai').points.some((p) => p.text.includes('คู่มิตร'))).toBe(true)
    expect(art('thai').points.some((p) => p.text.includes('ศรี'))).toBe(true)
    // Life Paths 6 and 8 sit in different number families.
    expect(art('numerology').points[0].tone).toBe('hard')
  })

  it('weighs a business match differently', () => {
    const biz = compare(po, qi, 'business', today)
    expect(biz.arts.find((a) => a.art === 'vedic')!.headline).toContain('of 21')
    expect(biz.arts.find((a) => a.art === 'bazi')!.points.some((p) => p.text.includes('spouse'))).toBe(false)
  })

  it('leaves Zi Wei out only when neither birth time is known', () => {
    const noTime = gdPerson(computeChart({ ...base, date: { year: 1996, month: 8, day: 20 }, time: null, gender: 'female' }), 'Qi')
    const one = compare(po, noTime, 'love', today)
    expect(one.arts.some((a) => a.art === 'ziwei')).toBe(true)
    const noTimeA = gdPerson(computeChart({ ...base, date: { year: 1994, month: 4, day: 15 }, time: null, gender: 'male' }), 'Po')
    const none = compare(noTimeA, noTime, 'love', today)
    expect(none.arts.some((a) => a.art === 'ziwei')).toBe(false)
    expect(none.skipped.map((s) => s.name)).toEqual(['Zi Wei'])
  })

  it('marks the whole match by tradition, and shows a split without settling it', () => {
    const ids = ['bazi', 'saju', 'ziwei', 'thai', 'vedic', 'western', 'flyingstars', 'ninestar', 'numerology'] as const
    const mk = (score: Partial<Record<(typeof ids)[number], number>>, rest = 50) => ids.map((art) => ({ art, score: score[art] ?? rest, tone: 'mixed', headline: '' }) as unknown as ArtMatch)
    expect(overallTone(mk({}, 75)).tone).toBe('good')
    expect(overallTone(mk({}, 25)).tone).toBe('hard')
    expect(overallTone(mk({})).tone).toBe('mixed')
    // Chinese strongly for (and counted double as the user's own), Western and Korean strongly against:
    // (4 − 2 − 2) / 4 = 0, split, shown as mixed and not settled by the user's tradition.
    const split = overallTone(mk({ bazi: 80, ziwei: 80, flyingstars: 80, ninestar: 80, western: 20, numerology: 20, saju: 20 }), true, 'chinese')
    expect(split.together.overall.verdict).toBe('split')
    expect(split.together.overall.settledBy).toBeUndefined()
    expect(split.tone).toBe('mixed')
  })

  it('writes the comparison as text', () => {
    const t = matchText(love, po, qi)
    expect(t).toContain('Compatibility (partner): Po and Qi')
    expect(t).toContain('Hindu गुण मिलान: 15 of 36 gunas')
  })
})

describe('Compatibility page', () => {
  const place = { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }
  const form = (name: string, date: string, time: string, gender: string) => ({ name, date, time, timeUnknown: false, place, manualZone: '', manualLongitude: '', manualLatitude: '', gender, useTrueSolarTime: false, ziHourRule: 'next-day' })

  it('asks for a second person when only one is saved', () => {
    mem.set('bazi.people.v1', JSON.stringify({ people: [{ id: 'p1', form: form('Po', '1994-04-15', '09:31', 'male'), updated: 1 }], activeId: 'p1', meId: 'p1' }))
    _resetPeopleCache()
    expect(renderToString(<MatchPage />)).toContain('needs two people')
  })

  it('compares the two saved people', () => {
    mem.set(
      'bazi.people.v1',
      JSON.stringify({
        people: [
          { id: 'p1', form: form('Po', '1994-04-15', '09:31', 'male'), updated: 1 },
          { id: 'p2', form: form('Qi', '1996-08-20', '14:00', 'female'), updated: 1 },
        ],
        activeId: 'p1',
        meId: 'p1',
      }),
    )
    _resetPeopleCache()
    const html = renderToString(<MatchPage />)
    expect(html).toContain('Po and Qi')
    for (const name of ['Bazi', 'Zi Wei', 'Feng shui', 'Nine Star Ki', 'Korean', 'Thai', 'Hindu', 'Western', 'Numerology']) expect(html).toContain(name)
  })
})
