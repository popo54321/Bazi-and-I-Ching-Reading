import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import HomePage, { type HomeSection } from './HomePage.tsx'
import { GROUPS } from '../../systems/groups.ts'

const SECTIONS: HomeSection[] = [
  { id: 'charts', name: 'Destiny', note: 'Your birth chart', links: [{ id: 'today', label: 'Today', note: 'Good times', icon: '☀️' }] },
  { id: 'herbs', name: 'Herbs and remedies', note: 'Plants', links: [{ id: 'herbs', label: 'Herbs', note: 'x', icon: '🌿' }] },
  { id: 'charms', name: 'Charms', note: 'Stones', links: [{ id: 'charms', label: 'Charms', note: 'x', icon: '📿' }] },
  { id: 'pray', name: 'Places to pray', note: 'Temples', links: [{ id: 'pray', label: 'Places to pray', note: 'x', icon: '🙏' }] },
  { id: 'dreams', name: 'Dream meanings', note: 'Dreams', placeholder: true, links: [{ id: 'dreams', label: 'Dream meanings', note: 'Planned', icon: '💭' }] },
]

describe('Home page', () => {
  const html = renderToStaticMarkup(<HomePage sections={SECTIONS} more={[{ id: 'learn', label: 'About the arts', note: 'x', icon: '📚' }]} onGo={() => {}} />)
  it('has the cow saying hello, with today’s luck and the entertainment notice', () => {
    expect(html).toContain('The Holy Moo cow, with a gold halo, waving hello')
    expect(html).toContain('Today’s luck')
    expect(html).toContain('For entertainment only')
  })
  it('draws one tile per section with its tabs, and the cultures in the Destiny tile', () => {
    expect(html.match(/class="moo-tile /g)).toHaveLength(SECTIONS.length - 1)
    for (const s of SECTIONS) expect(html).toContain(s.name)
    for (const g of GROUPS) expect(html).toContain(`${g.name} readings`)
    expect(html).toContain('About the arts')
  })
  it('gives the herbs, charms and prayer tiles their cow', () => {
    for (const pose of ['herbs', 'bracelet', 'wai']) expect(html).toContain(`data-pose="${pose}"`)
  })
  it('puts a planned section under “Coming later”, marked as a placeholder', () => {
    expect(html).toContain('Coming later')
    expect(html).toContain('moo-planned-dreams')
    expect(html).toContain('Placeholder, not started')
    expect(html).not.toContain('moo-tile moo-tile-dreams')
  })
})
