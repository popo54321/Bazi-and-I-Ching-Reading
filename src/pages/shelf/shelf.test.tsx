// @vitest-environment happy-dom
// The three list sections' pages: the intro with the cow and the notice, the
// filters, the cards and the detail, and the "being filled in" state when a list
// is empty. Thai and English.
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import HerbsPage from '../herbs/HerbsPage.tsx'
import CharmsPage from '../charms/CharmsPage.tsx'
import PrayPage from '../pray/PrayPage.tsx'
import PlannedPage from '../planned/PlannedPage.tsx'
import { filterHerbs, filterRemedies } from '../herbs/filters.ts'
import { filterStones } from '../charms/filters.ts'
import { filterPlaces, mapLink, placeCountries, wishCounts } from '../pray/filters.ts'
import { suggestStones } from '../charms/bracelet.ts'
import { EmptyShelf } from './Shelf.tsx'
import { HERBS, REMEDIES } from '../../sections/herbs/data.ts'
import { STONES } from '../../sections/charms/data.ts'
import { PLACES } from '../../sections/pray/data.ts'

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
function show(el: React.ReactElement, lang: 'en' | 'th' = 'en') {
  localStorage.setItem('bazi.lang.v1', lang)
  box = document.createElement('div')
  document.body.append(box)
  root = createRoot(box)
  act(() => root!.render(el))
}
const click = (text: string) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent?.includes(text))
  if (!b) throw new Error(`no button “${text}”`)
  act(() => b.click())
}

describe('Herbs and remedies', () => {
  it('opens with the cow, the medical notice and the herbs', () => {
    show(<HerbsPage />)
    expect(box.querySelector('[data-pose="herbs"]')).toBeTruthy()
    expect(box.textContent).toContain('This is not medical advice')
    expect(box.textContent).toContain('pregnant')
    expect(box.textContent).toContain('Turmeric')
  })
  it('opens a herb with its safety notes and sources, and goes back', () => {
    show(<HerbsPage />)
    click('Turmeric')
    expect(box.textContent).toContain('Who should take care')
    expect(box.textContent).toContain('Pregnant or breastfeeding')
    expect(box.textContent).toContain('Where this comes from')
    click('Back to the list')
    expect(box.textContent).toContain('Ginger')
  })
  it('opens a remedy with what goes in it, the steps and the safety notes, in Thai', () => {
    show(<HerbsPage />, 'th')
    click('ตำรับยา')
    click('น้ำขิง')
    expect(box.textContent).toContain('ส่วนผสม')
    expect(box.textContent).toContain('ขิง: ขิงสด 20 กรัม')
    expect(box.textContent).toContain('น้ำ: 500 มล.')
    expect(box.textContent).toContain('วิธีทำ')
    expect(box.textContent).toContain('ใครต้องระวัง')
    expect(box.textContent).toContain('ไม่ใช่คำแนะนำทางการแพทย์')
  })
  it('keeps what tradition says apart from what studies show', () => {
    show(<HerbsPage />)
    click('St John’s wort')
    expect(box.textContent).toContain('What tradition uses it for')
    expect(box.textContent).toContain('does not mean it has been shown to work')
    expect(box.textContent).toContain('What studies show')
    expect(box.textContent).toContain('birth control pills')
  })
  it('filters by region, use and name', () => {
    expect(filterHerbs(HERBS, 'americas', 'energy').map((h) => h.id)).toEqual(['maca', 'yerba-mate'])
    expect(filterHerbs(HERBS, null, null, 'ขิง').map((h) => h.id)).toEqual(['ginger'])
    expect(filterHerbs(HERBS, null, null, 'curcuma').map((h) => h.id)).toEqual(['turmeric'])
    expect(filterHerbs(HERBS, null, null, '人参').map((h) => h.id)).toEqual(['ginseng'])
    expect(filterRemedies(REMEDIES, null, null, 'plai', HERBS).map((r) => r.id)).toEqual(['herbal-compress'])
    expect(filterRemedies(REMEDIES, 'china', null).map((r) => r.id)).toEqual(['chrysanthemum-goji-tea'])
  })
  it('uses drop-downs for the filters, and says when nothing matches', () => {
    show(<HerbsPage />)
    const selects = box.querySelectorAll('select')
    expect(selects.length).toBe(2)
    const pickRegion = (v: string) => {
      const s = [...selects].find((x) => [...x.options].some((o) => o.value === v))!
      act(() => {
        s.value = v
        s.dispatchEvent(new Event('change', { bubbles: true }))
      })
    }
    pickRegion('americas')
    expect(box.textContent).toContain('Maca')
    expect(box.textContent).not.toContain('Turmeric')
    pickRegion('sleep')
    expect(box.textContent).toContain('Nothing here matches yet.')
    click('Show everything')
    expect(box.textContent).toContain('Turmeric')
  })
})

describe('Charms', () => {
  it('lists the stones and opens one', () => {
    show(<CharmsPage />)
    expect(box.querySelector('[data-pose="bracelet"]')).toBeTruthy()
    click('Rose quartz')
    expect(box.textContent).toContain('How to look after it')
  })
  it('suggests stones in the bracelet maker', () => {
    show(<CharmsPage />)
    click('Make a bracelet')
    expect(box.textContent).toContain('Choose a wish or a colour')
    click('Love')
    expect(box.textContent).toContain('Stones that fit')
    expect(box.textContent).toContain('Rose quartz')
  })
  it('filters and suggests by wish and colour', () => {
    expect(filterStones(STONES, 'love', 'pink').map((s) => s.id)).toEqual(['rose-quartz'])
    expect(filterStones(STONES, 'money', null)).toEqual([])
    expect(suggestStones(STONES, { wish: null, colours: [] })).toEqual([])
    expect(suggestStones(STONES, { wish: null, colours: ['pink'] }).map((s) => s.id)).toEqual(['rose-quartz'])
  })
})

describe('Places to pray', () => {
  it('lists the places by topic first, opens one with how to pray and a map link', () => {
    show(<PrayPage />, 'th')
    expect(box.querySelector('[data-pose="wai"]')).toBeTruthy()
    expect(box.textContent).toContain('อยากขอเรื่องอะไร')
    const countries = [...box.querySelectorAll('select option')].map((o) => o.textContent)
    expect(countries.slice(0, 3)).toEqual(['ทั้งหมด', 'ไทย', 'เมียนมา'])
    const topic = [...box.querySelectorAll<HTMLButtonElement>('.pray-topic')].find((b) => b.textContent?.includes('ความรัก'))!
    act(() => topic.click())
    expect(topic.getAttribute('aria-pressed')).toBe('true')
    expect(box.querySelector('.shelf-card strong')?.textContent).toBe('ศาลพระตรีมูรติ เซ็นทรัลเวิลด์')
    click('ศาลท้าวมหาพรหม')
    expect(box.textContent).toContain('ไหว้อย่างไร')
    expect(box.textContent).toContain('การแต่งกายและมารยาท')
    expect(box.querySelector('a[href^="https://www.google.com/maps/"]')).toBeTruthy()
  })
  it('filters by country and wish, the main reason first', () => {
    const love = filterPlaces(PLACES, null, 'love')
    expect(love.length).toBeGreaterThan(5)
    expect(love[0].askFor[0]).toBe('love')
    expect(filterPlaces(PLACES, 'japan', 'study').map((p) => p.id)).toEqual(['kitano-tenmangu'])
    expect(placeCountries(PLACES)[0]).toBe('thailand')
    expect(placeCountries(PLACES)).not.toContain('india')
    expect(wishCounts(PLACES, null).court).toBeGreaterThanOrEqual(3)
    expect(mapLink(PLACES[0])).toBe('https://www.google.com/maps/search/?api=1&query=13.7443,100.5404')
    expect(mapLink(PLACES.find((p) => p.id === 'wat-pho')!)).toBe('https://www.google.com/maps/search/?api=1&query=Wat%20Pho%2C%20Phra%20Nakhon%2C%20Bangkok')
  })
})

describe('empty and planned pages', () => {
  it('draws the cow with “being filled in”', () => {
    const html = renderToStaticMarkup(<EmptyShelf pose="wai" />)
    expect(html).toContain('data-pose="wai"')
    expect(html).toContain('Being filled in')
  })
  it('says a planned section is not started, and what it will hold', () => {
    for (const lang of ['en', 'th'] as const) {
      show(<PlannedPage id="signs" />, lang)
      expect(box.textContent).toContain(lang === 'en' ? 'Planned, not started yet' : 'ยังไม่ได้เริ่มทำ')
      expect(box.textContent).toContain(lang === 'en' ? 'eye twitching' : 'ตากระตุก')
      act(() => root?.unmount())
      root = null
      box.remove()
    }
  })
})
