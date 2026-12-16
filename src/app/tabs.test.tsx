// @vitest-environment happy-dom
// The header's tabs come from the sections registry (step 12, PR 19). Their
// order (Po, 16 December 2026), their words, the atlas page's links and the
// addresses that open them must stay as they were: people keep links such as
// #chart and #iching.
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import App from '../App.tsx'
import { HOME, SHELL_TABS, TABS, buildTabs, tabOf } from './tabs.tsx'
import { SECTIONS, TAB_ORDER } from '../sections/registry.ts'
import { ORACLE_BASE } from '../arts/oracleBase.ts'
import { ORDER } from '../arts/base.ts'
import { ATLAS_LOOK } from '../systems/pageTheme.ts'

const ORDER_EN = ['Atlas', 'Today', 'Readings', 'Year ahead', 'Compatibility', 'Good days', 'Calendar', 'Fortune telling', 'About the arts', 'Birth details', 'Export']
const ORDER_TH = ['แผนที่', 'วันนี้', 'อ่านดวง', 'ปีข้างหน้า', 'ดวงสมพงษ์', 'หาฤกษ์', 'ปฏิทิน', 'เสี่ยงทาย', 'เกี่ยวกับศาสตร์', 'ข้อมูลเกิด', 'ส่งออก']
const IDS = ['home', 'today', 'read', 'year', 'match', 'gooddays', 'calendar', 'fortune', 'learn', 'people', 'export']

describe('tabs from the registry', () => {
  it('keeps the header order', () => {
    expect(TABS.map((t) => t.id)).toEqual(IDS)
    expect(TABS.map((t) => t.label.en)).toEqual(ORDER_EN)
    expect(TABS.map((t) => t.label.th)).toEqual(ORDER_TH)
    expect([...TAB_ORDER]).toEqual(IDS)
  })
  it('gives every tab an id once, with a label, note and icon in both languages', () => {
    const all = [...SHELL_TABS, ...SECTIONS.flatMap((s) => s.tabs)]
    expect(new Set(all.map((t) => t.id)).size).toBe(all.length)
    for (const t of all) {
      expect(t.label.en && t.label.th && t.note.en && t.note.th && t.icon).toBeTruthy()
    }
  })
  it('links every tab but the atlas and Readings from the atlas page', () => {
    expect(TABS.filter((t) => t.onHome !== false).map((t) => t.id)).toEqual(IDS.filter((id) => id !== 'home' && id !== 'read'))
  })
  it('opens each tab from its own address and the old ones', () => {
    for (const id of IDS) {
      expect(tabOf(id).id).toBe(id)
      expect(tabOf(`#${id}`).id).toBe(id)
    }
    expect(tabOf('chart').id).toBe('read')
    expect(tabOf('#iching').id).toBe('fortune')
    expect(tabOf('').id).toBe(HOME)
    expect(tabOf('nonsense').id).toBe(HOME)
  })
  it('lists the sections and their arts', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(['charts', 'fortune'])
    expect(SECTIONS[0].arts).toEqual(ORDER.culture)
    expect(SECTIONS[1].arts).toEqual(ORACLE_BASE.map((o) => o.id))
    for (const t of TABS) expect(t.look).toBe(ATLAS_LOOK)
  })
  it('puts a tab missing from TAB_ORDER last, so a new section needs no other change', () => {
    const spells = { ...SECTIONS[1], tabs: [{ ...SECTIONS[1].tabs[0], id: 'spells' }] }
    expect(buildTabs([...SECTIONS, spells]).map((t) => t.id)).toEqual([...IDS, 'spells'])
  })
})

describe('the shell', () => {
  let root: Root | null = null
  let box: HTMLDivElement
  beforeAll(() => {
    ;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    window.scrollTo = () => {}
  })
  afterEach(() => {
    act(() => root?.unmount())
    root = null
    box?.remove()
    localStorage.clear()
  })
  function show(hash: string, lang: 'en' | 'th' = 'en') {
    localStorage.setItem('bazi.lang.v1', lang)
    history.replaceState(null, '', hash ? `#${hash}` : '#')
    box = document.createElement('div')
    document.body.append(box)
    root = createRoot(box)
    act(() => root!.render(<App />))
  }
  const buttons = () => [...box.querySelectorAll<HTMLButtonElement>('nav.app-tabs button')]
  const active = () => box.querySelector('nav.app-tabs button.active')?.textContent

  it.each([
    ['en', ORDER_EN],
    ['th', ORDER_TH],
  ] as const)('draws the tabs in order, in %s', (lang, labels) => {
    show('', lang)
    expect(buttons().map((b) => b.textContent)).toEqual(labels)
    expect(active()).toBe(labels[0])
  })
  it.each([...IDS.map((id, i) => [id, ORDER_EN[i]]), ['chart', 'Readings'], ['iching', 'Fortune telling'], ['', 'Atlas'], ['nonsense', 'Atlas']])(
    '#%s opens %s',
    (hash, label) => {
      show(hash)
      expect(active()).toBe(label)
      expect(document.documentElement.dataset.look).toBe('atlas')
    },
  )
  it('moves the address when a tab is chosen', () => {
    show('')
    for (const [i, b] of buttons().entries()) {
      act(() => b.click())
      expect(location.hash).toBe(`#${IDS[i]}`)
      expect(active()).toBe(ORDER_EN[i])
    }
  })
})
