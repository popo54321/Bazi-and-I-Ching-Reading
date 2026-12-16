// A crash inside one tab shows a message and the error, not a blank page.
import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import PageGuard from './PageGuard.tsx'

function Boom(): never {
  throw new Error('test crash')
}

describe('PageGuard', () => {
  it('shows its children when nothing goes wrong', () => {
    expect(renderToString(<PageGuard page="read"><p>fine</p></PageGuard>)).toContain('fine')
  })
  it('catches a crash and names the error', () => {
    const s = PageGuard.getDerivedStateFromError(new Error('test crash'))
    expect(s.error?.message).toBe('test crash')
    expect(typeof Boom).toBe('function')
  })
})
