import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import NumberInput from './NumberInput.tsx'

const sources = import.meta.glob('../**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

describe('number boxes', () => {
  it('shows the value as text the user can clear', () => {
    const html = renderToString(<NumberInput value={2026} min={1800} max={2200} onValue={() => {}} />)
    expect(html).toContain('type="text"')
    expect(html).toContain('value="2026"')
    expect(html).toContain('inputMode="numeric"')
  })

  it('offers a decimal keypad for steps of a half', () => {
    expect(renderToString(<NumberInput value={7} min={-12} max={14} step={0.5} onValue={() => {}} />)).toContain('inputMode="decimal"')
  })

  // A type="number" box bound to a number turns an empty box into 0, so the next digits go after it ("02000").
  it('no page uses a plain number box', () => {
    const offenders = Object.entries(sources)
      .filter(([path, text]) => !path.endsWith('.test.tsx') && /type="number"/.test(text))
      .map(([path]) => path)
    expect(offenders).toEqual([])
    expect(Object.keys(sources).length).toBeGreaterThan(20)
  })
})
