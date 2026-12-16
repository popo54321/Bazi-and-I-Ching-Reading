// The whole page takes an art's theme: the root variables, the seal and the
// browser's theme colour follow the art, and null brings back the Bazi look.
import { describe, expect, it } from 'vitest'
import { SEALS, rootVars } from './pageTheme.ts'
import { ATLAS, THEMES } from './themes.ts'
import { SYSTEMS } from './systems.ts'

describe('page theme', () => {
  it('gives every art a seal and full root colours', () => {
    for (const s of SYSTEMS) {
      expect(SEALS[s.id]).toBeTruthy()
      const v = rootVars(s.id)
      expect(v['--bg']).toBe(THEMES[s.id].paper)
      expect(v['--accent']).toBe(THEMES[s.id].accent)
      expect(v['--serif']).toBe(THEMES[s.id].font)
    }
  })
  it('falls back to the atlas look', () => {
    expect(rootVars(null)['--accent']).toBe(ATLAS.accent)
    expect(rootVars(null)['--bg']).toBe(ATLAS.paper)
  })
  it('differs between arts', () => {
    expect(rootVars('vedic')['--bg']).not.toBe(rootVars('western')['--bg'])
  })
})
