import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import AtlasHome from './AtlasHome.tsx'
import { GROUPS } from '../../systems/groups.ts'

describe('Atlas home', () => {
  it('draws every culture as a place on the map and as a button', () => {
    const html = renderToStaticMarkup(<AtlasHome links={[{ id: 'today', label: 'Today', note: 'x', icon: '☀️' }]} onGo={() => {}} />)
    expect(html).toContain('Destiny Atlas')
    for (const g of GROUPS) expect(html).toContain(`${g.name} readings`)
    expect(html).not.toContain('Oracle Isle')
    expect(html).not.toContain('Fortune telling')
    expect(html.match(/atlas-place-btn/g)).toHaveLength(GROUPS.length)
  })
})
