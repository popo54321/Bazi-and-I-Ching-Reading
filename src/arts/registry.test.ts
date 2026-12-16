import { describe, expect, it } from 'vitest'
import { ART_NAMES, ART_ORDER } from '../calendar/gooddays/types.ts'
import { EXPORT_ARTS } from '../export/calendar/document.ts'
import { ARTICLES, ARTICLES_TH } from '../learn/articles/index.ts'
import { ALL_GROUPED, FAMILIES, GROUPS, groupOfArt } from '../systems/groups.ts'
import { SEALS } from '../systems/pageTheme.ts'
import { SYSTEMS } from '../systems/systems.ts'
import { THEMES } from '../systems/themes.ts'
import { ARTS, ART_BASE, ART_IDS, ORDER } from './registry.ts'
import { ART_CALENDARS } from './calendars.ts'
import { ART_VIEWS } from './views.ts'
import type { ArtId } from './types.ts'

const sorted = (xs: readonly string[]) => [...xs].sort()

describe('art registry', () => {
  it('holds each of the nine arts once, under its own id', () => {
    expect(ART_IDS).toHaveLength(9)
    expect(new Set(ART_IDS).size).toBe(9)
    expect(sorted(Object.keys(ARTS))).toEqual(sorted(ART_IDS))
    expect(sorted(Object.keys(ART_BASE))).toEqual(sorted(ART_IDS))
    expect(sorted(Object.keys(ART_VIEWS))).toEqual(sorted(ART_IDS))
    expect(sorted(Object.keys(ART_CALENDARS))).toEqual(sorted(ART_IDS))
    for (const id of ART_IDS) {
      expect(ARTS[id].id).toBe(id)
      expect(ARTS[id].info.en.id).toBe(id)
      expect(ARTS[id].export.id).toBe(id)
    }
  })

  it('lists every art in each full page order, once', () => {
    for (const order of [ORDER.info, ORDER.culture]) expect(sorted(order)).toEqual(sorted(ART_IDS))
    expect(sorted(ORDER.articles)).toEqual(sorted(ART_IDS))
    for (const order of Object.values(ORDER)) expect(new Set(order).size).toBe(order.length)
  })

  it('keeps each page’s order as it was', () => {
    expect(ORDER.info).toEqual(['bazi', 'thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic'])
    expect(SYSTEMS.map((s) => s.id)).toEqual([...ORDER.info])
    expect(ART_ORDER).toEqual([...ORDER.info])
    expect(ALL_GROUPED).toEqual([...ORDER.culture])
    expect(EXPORT_ARTS.map((a) => a.id)).toEqual([...ORDER.culture])
    expect(Object.keys(THEMES)).toEqual([...ORDER.culture])
    // The arts' articles in the registry's order, then the one on how they are combined (core/agree).
    expect(ARTICLES.map((a) => a.id)).toEqual([...ORDER.articles, 'combine'])
    expect(ARTICLES_TH.map((a) => a.id)).toEqual([...ORDER.articles, 'combine'])
  })

  it('puts every art in exactly one culture, and every culture in one family', () => {
    expect(sorted(GROUPS.flatMap((g) => g.arts))).toEqual(sorted(ART_IDS))
    for (const id of ART_IDS) expect(groupOfArt(id)).toBe(ART_BASE[id].culture)
    expect(groupOfArt('ziwei')).toBe('chinese')
    expect(groupOfArt('numerology')).toBe('western')
    expect(groupOfArt('saju')).toBe('korean')
    expect(sorted(FAMILIES.flatMap((f) => f.groups))).toEqual(sorted(GROUPS.map((g) => g.id)))
  })

  it('gives every art an article, a theme, a seal and its page names', () => {
    for (const id of ART_IDS) {
      const a = ARTS[id]
      expect(a.article.en.id, id).toBe(id)
      expect(a.article.th.id, id).toBe(id)
      expect(THEMES[id], id).toBe(a.theme)
      expect(a.theme.accent, id).toMatch(/^#[0-9a-f]{6}$/)
      expect(SEALS[id], id).toBe(a.names.seal)
      expect(a.names.seal, id).not.toBe('')
      expect(ART_NAMES[id].name, id).toBe(a.names.short.en)
      for (const s of [a.names.short.en, a.names.short.th, a.names.native, a.names.method, a.names.calendar.name.en, a.names.calendar.name.th, a.names.calendar.native, a.names.exportLabel[0], a.names.exportLabel[1], a.names.exportTh]) {
        expect((s ?? '').trim(), id).not.toBe('')
      }
    }
  })

  it('keeps the names that differ by page apart', () => {
    const n = (id: ArtId) => ART_BASE[id].names
    expect(n('saju').short).toEqual({ en: 'Korean', th: 'เกาหลี' })
    expect(n('saju').exportLabel).toEqual(['Saju', '사주'])
    expect(n('saju').exportTh).toBe('ซาจู')
    expect(n('bazi').calendar.name.en).toBe('Chinese almanac')
    expect(n('vedic').exportLabel[0]).toBe('Vedic')
    expect(n('vedic').short.en).toBe('Hindu')
  })

  it('gives every art a reader for Good days, Compatibility and Export, and the lucky arts their rules', () => {
    for (const id of ART_IDS) {
      expect(typeof ARTS[id].goodDays, id).toBe('function')
      expect(typeof ARTS[id].match.read, id).toBe('function')
      expect(ARTS[id].exportSize.perDay, id).toBeGreaterThan(0)
    }
    expect(ORDER.lucky.every((id) => ARTS[id].lucky?.person)).toBe(true)
    expect(ART_IDS.filter((id) => ARTS[id].lucky?.day)).toEqual(['bazi', 'thai', 'numerology', 'vedic'])
    expect(ART_IDS.filter((id) => ARTS[id].match.skip === 'needsTime')).toEqual(['ziwei'])
  })
})
