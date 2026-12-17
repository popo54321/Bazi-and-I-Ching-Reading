// @vitest-environment happy-dom
// The calendars' Previous month / Next month buttons (Po asked, 17 December 2026).
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi } from 'vitest'
import MonthStep from './MonthStep.tsx'
import { shiftMonth } from './monthShift.ts'

describe('month step', () => {
  it('moves across the end and start of the year', () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 })
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 })
    expect(shiftMonth({ year: 2026, month: 6 }, 0)).toEqual({ year: 2026, month: 6 })
  })

  it('gives the month before and after, and This month only when away from it', () => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    const el = document.createElement('div')
    const root = createRoot(el)
    const onChange = vi.fn()
    const now = new Date()
    act(() => root.render(<MonthStep year={now.getFullYear()} month={now.getMonth() + 1} onChange={onChange} />))
    const buttons = () => [...el.querySelectorAll('button')]
    expect(buttons().map((b) => b.textContent)).toEqual(['‹ Previous month', 'Next month ›'])
    act(() => root.render(<MonthStep year={2026} month={1} onChange={onChange} />))
    act(() => buttons()[0].click())
    act(() => buttons()[1].click())
    expect(onChange.mock.calls).toEqual([[{ year: 2025, month: 12 }], [{ year: 2026, month: 2 }]])
    if (now.getFullYear() !== 2026 || now.getMonth() !== 0) expect(buttons()[2].textContent).toBe('This month')
    act(() => root.unmount())
  })
})
