// The Lucky home page opens Good days on a purpose; Good days reads it once.
import { describe, expect, it } from 'vitest'
import { askedGoodDaysPurpose, clearGoodDaysPurpose, openGoodDaysOn } from './handoff.ts'

describe('Good days handoff', () => {
  it('holds a purpose until Good days clears it', () => {
    expect(askedGoodDaysPurpose()).toBeNull()
    openGoodDaysOn('housewarming')
    expect(askedGoodDaysPurpose()).toBe('housewarming')
    expect(askedGoodDaysPurpose()).toBe('housewarming')
    clearGoodDaysPurpose()
    expect(askedGoodDaysPurpose()).toBeNull()
  })
})
