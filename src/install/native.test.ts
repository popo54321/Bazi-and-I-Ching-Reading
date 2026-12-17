import { describe, expect, it } from 'vitest'
import { leavesApp } from './native.ts'

describe('Android app links', () => {
  it('sends links to other sites to the phone browser, and keeps the app’s own pages', () => {
    const app = 'https://localhost'
    expect(leavesApp('https://github.com/popo54321/Destiny-Atlas/releases/latest', app)).toBe(true)
    expect(leavesApp('https://www.google.com/maps/search/?api=1&query=x', app)).toBe(true)
    expect(leavesApp('https://localhost/#today', app)).toBe(false)
    expect(leavesApp('#app-and-updates', app)).toBe(false)
    expect(leavesApp('mailto:someone@example.com', app)).toBe(false)
  })
})
