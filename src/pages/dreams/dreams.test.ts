// The Dream meanings page's search: English, Thai, plurals and the group filter.
import { describe, expect, it } from 'vitest'
import { DREAMS } from '../../sections/dreams/data.ts'
import { filterDreams } from './filters.ts'

const ids = (q: string, theme: Parameters<typeof filterDreams>[2] = null) => filterDreams(DREAMS, q, theme).map((d) => d.id)

describe('dream search', () => {
  it('shows everything with nothing typed', () => {
    expect(ids('')).toHaveLength(DREAMS.length)
  })
  it('finds a dream by its English name, a plural or another word', () => {
    expect(ids('snake')).toContain('snake')
    expect(ids('Snakes')).toContain('snake')
    expect(ids('serpent')).toContain('snake')
    expect(ids('tooth')).toContain('teeth')
  })
  it('finds a dream by its Thai name, inside a longer phrase too', () => {
    expect(ids('งู')).toContain('snake')
    expect(ids('ฟันหัก')).toContain('teeth')
    expect(ids('ฝันเห็นช้างเผือก')).toContain('elephant')
  })
  it('keeps to the chosen group', () => {
    expect(ids('', 'animals').every((id) => DREAMS.find((d) => d.id === id)?.theme === 'animals')).toBe(true)
    expect(ids('snake', 'money')).toEqual([])
  })
})
