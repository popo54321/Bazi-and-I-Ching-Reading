import { lazy, Suspense, useEffect, useState } from 'react'
import { PageArtContext, applyPageTheme } from './systems/pageTheme'
import PageGuard from './shared/PageGuard'
import { useSyncMe } from './people/useSyncMe'
import PersonSwitch from './people/PersonSwitch'
import { LANGS, tr, useLang } from './i18n/lang'

// Each page loads when its tab is first opened, so the first screen downloads
// less JavaScript. The style sheets are not split with them: src/styles.ts loads
// them all up front, in one fixed order.
// A tab left open across a deploy asks for page files that no longer exist.
// Reload once to fetch the new version; a second failure shows the error box.
function page<T>(load: () => Promise<T>): Promise<T> {
  const key = 'atlas-page-reload'
  return load().then(
    (m) => {
      sessionStorage.removeItem(key)
      return m
    },
    (e: unknown) => {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1')
        location.reload()
        return new Promise<T>(() => {})
      }
      throw e
    },
  )
}

const AtlasHome = lazy(() => page(() => import('./pages/home/AtlasHome')))
const TodayPage = lazy(() => page(() => import('./pages/today/TodayPage')))
const ProfilePage = lazy(() => page(() => import('./people/ProfilePage')))
const ReadPage = lazy(() => page(() => import('./pages/readings/ReadPage')))
const CalendarPage = lazy(() => page(() => import('./pages/calendar/CalendarPage')))
const GoodDaysView = lazy(() => page(() => import('./pages/gooddays/GoodDaysView')))
const YearAheadPage = lazy(() => page(() => import('./pages/yearahead/YearAheadPage')))
const MatchPage = lazy(() => page(() => import('./pages/match/MatchPage')))
const FortunePage = lazy(() => page(() => import('./pages/fortune/FortunePage')))
const LearnPage = lazy(() => page(() => import('./pages/learn/LearnPage')))
const ExportPage = lazy(() => page(() => import('./pages/export/ExportPage')))

// Every tab of the app. A tab whose page is still being built has ready: false
// and stays hidden. `note` and `icon` are for the links on the atlas page.
// Order (16 December 2026, Po): the map first, then today, then you (readings,
// year ahead, compatibility), then planning (good days, calendar), then asking a
// question, then learning, and last the setup and tools (birth details, export).
const ALL_TABS = [
  { id: 'home', label: { en: 'Atlas', th: 'แผนที่' }, icon: '🧭', note: { en: 'The map of every tradition', th: 'แผนที่ของทุกศาสตร์' }, ready: true },
  { id: 'today', label: { en: 'Today', th: 'วันนี้' }, icon: '☀️', note: { en: 'Good and poor times right now, across every art', th: 'ช่วงเวลาดีและไม่ดีตอนนี้ จากทุกศาสตร์' }, ready: true },
  { id: 'read', label: { en: 'Readings', th: 'อ่านดวง' }, icon: '📜', note: { en: 'Your chart in each tradition, in plain English', th: 'ดวงของคุณในแต่ละศาสตร์ เป็นภาษาที่อ่านง่าย' }, ready: true },
  { id: 'year', label: { en: 'Year ahead', th: 'ปีข้างหน้า' }, icon: '🗓️', note: { en: 'The next twelve months, art by art', th: 'สิบสองเดือนข้างหน้า แยกตามศาสตร์' }, ready: true },
  { id: 'match', label: { en: 'Compatibility', th: 'ดวงสมพงษ์' }, icon: '🤝', note: { en: 'Compare two saved people in each art', th: 'เทียบดวงของสองคนที่บันทึกไว้ ในแต่ละศาสตร์' }, ready: true },
  { id: 'gooddays', label: { en: 'Good days', th: 'หาฤกษ์' }, icon: '⭐', note: { en: 'Find the best days and times for a plan', th: 'หาวันและเวลาที่ดีที่สุดสำหรับเรื่องที่วางไว้' }, ready: true },
  { id: 'calendar', label: { en: 'Calendar', th: 'ปฏิทิน' }, icon: '📅', note: { en: 'Each tradition’s almanac, day by day', th: 'ปฏิทินของแต่ละศาสตร์ ดูทีละวัน' }, ready: true },
  { id: 'fortune', label: { en: 'Fortune telling', th: 'เสี่ยงทาย' }, icon: '☯️', note: { en: 'Ask a question: Plum Blossom I Ching and more', th: 'ตั้งคำถามแล้วเสี่ยงทาย: เหมยฮัวอี้ชู่ และศาสตร์อื่น' }, ready: true },
  { id: 'learn', label: { en: 'About the arts', th: 'เกี่ยวกับศาสตร์' }, icon: '📚', note: { en: 'Where each art comes from and how it works', th: 'แต่ละศาสตร์มาจากไหนและทำงานอย่างไร' }, ready: true },
  { id: 'people', label: { en: 'Birth details', th: 'ข้อมูลเกิด' }, icon: '✍️', note: { en: 'Enter and save the people you read for', th: 'กรอกและบันทึกข้อมูลของคนที่จะดูดวงให้' }, ready: true },
  { id: 'export', label: { en: 'Export', th: 'ส่งออก' }, icon: '📤', note: { en: 'One document of your charts for an AI chat', th: 'รวมดวงทั้งหมดเป็นเอกสารเดียว ไว้คุยกับ AI' }, ready: true },
] as const
type TabId = (typeof ALL_TABS)[number]['id']
const TABS = ALL_TABS.filter((t) => t.ready)

function fromHash(): TabId {
  const h = location.hash.slice(1)
  if (h === 'chart') return 'read'
  if (h === 'iching') return 'fortune'
  return TABS.find((t) => t.id === h)?.id ?? 'home'
}

const ignoreArt = () => {}

export default function App() {
  const [tab, setTab] = useState<TabId>(fromHash)
  useSyncMe()
  const [lang, setLang] = useLang()
  // Shared pages keep one look; only the arts' own sections are themed.
  useEffect(() => applyPageTheme(null), [])
  // Links such as <a href="#iching"> switch tabs too.
  useEffect(() => {
    const onHash = () => {
      setTab(fromHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const choose = (id: TabId) => {
    if (!TABS.some((t) => t.id === id)) return
    setTab(id)
    history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0 })
  }
  return (
    <PageArtContext.Provider value={ignoreArt}>
    <div className="app">
      <header className="app-header">
        <h1>
          <button className="brand" onClick={() => choose('home')} aria-label={tr({ en: 'Destiny Atlas: back to the map', th: 'Destiny Atlas: กลับไปที่แผนที่' }, lang)}>
            <span className="seal seal-atlas" aria-hidden="true">命</span>
            <span>
              Destiny Atlas
              <small>{tr({ en: 'Your chart and your good days, from six traditions', th: 'ดวงชะตาและวันดีของคุณ จากหกวัฒนธรรม' }, lang)}</small>
              <small className="culture-marks" aria-hidden="true">
                中 · 日 · 한 · ไทย · भा · W
              </small>
            </span>
          </button>
        </h1>
        <div className="header-tools">
        <PersonSwitch onEdit={() => choose('people')} />
        <div className="lang-switch" role="group" aria-label="Language / ภาษา">
          {LANGS.map((l) => (
            <button key={l.id} className={lang === l.id ? 'active' : ''} aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        </div>
        <nav className="app-tabs">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => choose(t.id)}>
              {tr(t.label, lang)}
            </button>
          ))}
        </nav>
      </header>
      <main key={lang}>
        <PageGuard key={tab} page={tab}>
          <Suspense fallback={<p className="small muted">{tr({ en: 'Loading…', th: 'กำลังโหลด…' }, lang)}</p>}>
            {tab === 'home' && (
              <AtlasHome
                links={TABS.filter((t) => t.id !== 'home' && t.id !== 'read').map(({ id, label, note, icon }) => ({ id, label: tr(label, lang), note: tr(note, lang), icon }))}
                onGo={(id) => choose(id as TabId)}
              />
            )}
            {tab === 'today' && <TodayPage />}
            {tab === 'people' && <ProfilePage onRead={() => choose('read')} />}
            {tab === 'read' && <ReadPage onEdit={() => choose('people')} />}
            {tab === 'calendar' && <CalendarPage />}
            {tab === 'gooddays' && <GoodDaysView />}
            {tab === 'year' && <YearAheadPage />}
            {tab === 'match' && <MatchPage />}
            {tab === 'fortune' && <FortunePage />}
            {tab === 'learn' && <LearnPage />}
            {tab === 'export' && <ExportPage />}
          </Suspense>
        </PageGuard>
      </main>
      <footer className="app-footer">
        <b>{tr({ en: 'For entertainment only. This app cannot predict the future.', th: 'เพื่อความบันเทิงเท่านั้น แอปนี้ทำนายอนาคตไม่ได้' }, lang)}</b>{' '}
        {tr({ en: 'Everything is calculated in your browser.', th: 'ทุกอย่างคำนวณในเบราว์เซอร์ของคุณ' }, lang)}
      </footer>
    </div>
    </PageArtContext.Provider>
  )
}
