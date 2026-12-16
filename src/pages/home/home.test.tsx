import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import HomePage, { type HomeSection } from './HomePage.tsx'
import { GROUPS } from '../../systems/groups.ts'

const SECTIONS: HomeSection[] = [
  { id: 'charts', name: 'Destiny', note: 'Your birth chart', links: [{ id: 'today', label: 'Today', note: 'Good times', icon: '☀️' }] },
  { id: 'fortune', name: 'Fortune telling', note: 'Ask a question', links: [{ id: 'fortune', label: 'Fortune telling', note: 'x', icon: '☯️' }] },
]

describe('Home page', () => {
  const html = renderToStaticMarkup(<HomePage sections={SECTIONS} more={[{ id: 'learn', label: 'About the arts', note: 'x', icon: '📚' }]} onGo={() => {}} />)
  it('has the cow saying hello, with today’s luck and the entertainment notice', () => {
    expect(html).toContain('The Holy Moo cow, with a gold halo, waving hello')
    expect(html).toContain('Today’s luck')
    expect(html).toContain('For entertainment only')
  })
  it('draws one tile per section with its tabs, and the cultures in the Destiny tile', () => {
    expect(html.match(/class="moo-tile /g)).toHaveLength(SECTIONS.length)
    for (const s of SECTIONS) expect(html).toContain(s.name)
    for (const g of GROUPS) expect(html).toContain(`${g.name} readings`)
    expect(html).toContain('About the arts')
  })
  it('shows the three sections to come, each with its own cow', () => {
    for (const pose of ['herbs', 'bracelet', 'wai']) expect(html).toContain(`data-pose="${pose}"`)
    expect(html).toContain('Coming soon')
  })
})
