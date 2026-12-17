// @vitest-environment happy-dom
// The header's tabs come from the sections registry (step 12, PR 19). Their
// order (Po, 16 December 2026), their words, the home page's links and the
// addresses that open them must stay as they were: people keep links such as
// #chart. Fortune telling was removed (16 December 2026), so #fortune and
// #iching now open the home page. Herbs and remedies were scrapped (17 December
// 2026), so #herbs opens the home page too.
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import App from '../App.tsx'
import { HOME, SHELL_TABS, TABS, buildTabs, tabOf } from './tabs.tsx'
import { SECTIONS, TAB_ORDER } from '../sections/registry.ts'
import { ORDER } from '../arts/base.ts'
import { ATLAS_LOOK } from '../systems/pageTheme.ts'

const ORDER_EN = ['Home', 'Today', 'Readings', 'Year ahead', 'Compatibility', 'Good days', 'Calendar', 'Charms', 'Places to pray', 'Dream meanings', 'About the arts', 'Birth details', 'Export']
const ORDER_TH = ['หน้าแรก', 'วันนี้', 'อ่านดวง', 'ปีข้างหน้า', 'ดวงสมพงษ์', 'หาฤกษ์', 'ปฏิทิน', 'เครื่องราง', 'ที่ขอพร', 'ทำนายฝัน', 'เกี่ยวกับศาสตร์', 'ข้อมูลเกิด', 'ส่งออก']
/** The tabs with a header button, in order. */
const IDS = ['home', 'today', 'read', 'year', 'match', 'gooddays', 'calendar', 'charms', 'pray', 'dreams', 'learn', 'people', 'export']
/** The planned sections: a page and a home tile each, but no header button. */
const PLANNED = ['signs', 'names', 'house']
/** Festivals (J8) is a section with content, but like the planned ones it has no header button. */
const NO_HEADER = ['festivals', ...PLANNED]
const IN_HEADER = () => TABS.filter((t) => t.header !== false)

describe('tabs from the registry', () => {
  it('keeps the header order', () => {
    expect(IN_HEADER().map((t) => t.id)).toEqual(IDS)
    expect(IN_HEADER().map((t) => t.label.en)).toEqual(ORDER_EN)
    expect(IN_HEADER().map((t) => t.label.th)).toEqual(ORDER_TH)
    expect([...TAB_ORDER]).toEqual(IDS)
    expect(TABS.map((t) => t.id)).toEqual([...IDS, ...NO_HEADER])
  })
  it('gives every tab an id once, with a label, note and icon in both languages', () => {
    const all = [...SHELL_TABS, ...SECTIONS.flatMap((s) => s.tabs)]
    expect(new Set(all.map((t) => t.id)).size).toBe(all.length)
    for (const t of all) {
      expect(t.label.en && t.label.th && t.note.en && t.note.th && t.icon).toBeTruthy()
    }
  })
  it('links every tab but the home page itself from the home page', () => {
    expect(TABS.filter((t) => t.onHome !== false).map((t) => t.id)).toEqual([...IDS, ...NO_HEADER].filter((id) => id !== 'home'))
  })
  it('opens each tab from its own address and the old ones', () => {
    for (const id of [...IDS, ...NO_HEADER]) {
      expect(tabOf(id).id).toBe(id)
      expect(tabOf(`#${id}`).id).toBe(id)
    }
    expect(tabOf('chart').id).toBe('read')
    expect(tabOf('#iching').id).toBe(HOME)
    expect(tabOf('#fortune').id).toBe(HOME)
    expect(tabOf('#herbs').id).toBe(HOME)
    expect(tabOf('').id).toBe(HOME)
    expect(tabOf('nonsense').id).toBe(HOME)
  })
  it('lists the sections and their arts', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(['charts', 'charms', 'pray', 'dreams', 'festivals', ...PLANNED])
    expect(SECTIONS[0].arts).toEqual(ORDER.culture)
    for (const s of SECTIONS.slice(1)) expect(s.arts).toEqual([])
    expect(SECTIONS.filter((s) => s.placeholder).map((s) => s.id)).toEqual(PLANNED)
    for (const t of TABS) expect(t.look).toBe(ATLAS_LOOK)
  })
  it('puts a tab missing from TAB_ORDER last, so a new section needs no other change', () => {
    const spells = { ...SECTIONS[1], tabs: [{ ...SECTIONS[1].tabs[0], id: 'spells' }] }
    expect(buildTabs([...SECTIONS, spells]).map((t) => t.id)).toEqual([...IDS, ...NO_HEADER, 'spells'])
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
  it.each([...IDS.map((id, i) => [id, ORDER_EN[i]]), ['chart', 'Readings'], ['iching', 'Home'], ['fortune', 'Home'], ['herbs', 'Home'], ['', 'Home'], ['nonsense', 'Home']])(
    '#%s opens %s',
    (hash, label) => {
      show(hash)
      expect(active()).toBe(label)
      expect(document.documentElement.dataset.look).toBe('atlas')
    },
  )
  it('opens a planned section from its address, with no header button', async () => {
    show('signs')
    expect(active()).toBeUndefined()
    expect(buttons().map((b) => b.textContent)).not.toContain('Signs and everyday beliefs')
    for (let i = 0; i < 40 && !box.textContent?.includes('Planned, not started yet'); i++)
      await act(async () => {
        await new Promise((r) => setTimeout(r, 50))
      })
    expect(box.textContent).toContain('Planned, not started yet')
  })
  it('moves the address when a tab is chosen', () => {
    show('')
    for (const [i, b] of buttons().entries()) {
      act(() => b.click())
      expect(location.hash).toBe(`#${IDS[i]}`)
      expect(active()).toBe(ORDER_EN[i])
    }
  })
})
