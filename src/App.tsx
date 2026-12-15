import { useEffect, useState } from 'react'
import { PageArtContext, applyPageTheme } from './systems/pageTheme'
import type { SystemId } from './systems/systems'
import ProfilePage from './people/ProfilePage'
import ReadPage from './systems/ReadPage'
import CalendarPage from './calendar/CalendarPage'
import GoodDaysView from './calendar/GoodDaysView'
import ExportPage from './export/calendar/ExportPage'
import AtlasHome from './home/AtlasHome'
import TodayPage from './today/TodayPage'
import YearAheadPage from './yearahead/YearAheadPage'
import MatchPage from './match/MatchPage'
import FortunePage from './fortune/FortunePage'
import LearnPage from './learn/LearnPage'
import { useSyncMe } from './people/useSyncMe'

// Every tab of the app. A tab whose page is still being built has ready: false
// and stays hidden. `note` and `icon` are for the links on the atlas page.
const ALL_TABS = [
  { id: 'home', label: 'Atlas', icon: '🧭', note: 'The map of every tradition', ready: true },
  { id: 'today', label: 'Today', icon: '☀️', note: 'Good and poor times right now, across every art', ready: true },
  { id: 'people', label: 'Birth details', icon: '✍️', note: 'Enter and save the people you read for', ready: true },
  { id: 'read', label: 'Readings', icon: '📜', note: 'Your chart in each tradition, in plain English', ready: true },
  { id: 'year', label: 'Year ahead', icon: '🗓️', note: 'The next twelve months, art by art', ready: true },
  { id: 'match', label: 'Compatibility', icon: '🤝', note: 'Compare two saved people in each art', ready: true },
  { id: 'calendar', label: 'Calendar', icon: '📅', note: 'Each tradition’s almanac, day by day', ready: true },
  { id: 'gooddays', label: 'Good days', icon: '⭐', note: 'Find the best days and times for a plan', ready: true },
  { id: 'fortune', label: 'Fortune telling', icon: '☯️', note: 'Ask a question: Plum Blossom I Ching and more', ready: true },
  { id: 'learn', label: 'About the arts', icon: '📚', note: 'Where each art comes from and how it works', ready: true },
  { id: 'export', label: 'Export', icon: '📤', note: 'One document of your charts for an AI chat', ready: true },
] as const
type TabId = (typeof ALL_TABS)[number]['id']
const TABS = ALL_TABS.filter((t) => t.ready)

function fromHash(): TabId {
  const h = location.hash.slice(1)
  if (h === 'chart') return 'read'
  if (h === 'iching') return 'fortune'
  return TABS.find((t) => t.id === h)?.id ?? 'home'
}

export default function App() {
  const [tab, setTab] = useState<TabId>(fromHash)
  useSyncMe()
  const [pageArt, setPageArt] = useState<SystemId | null>(null)
  useEffect(() => applyPageTheme(pageArt), [pageArt])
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
    <PageArtContext.Provider value={setPageArt}>
    <div className="app">
      <header className="app-header">
        <h1>
          <button className="brand" onClick={() => choose('home')} aria-label="Destiny Atlas: back to the map">
            <span className="seal seal-atlas" aria-hidden="true">命</span>
            <span>
              Destiny Atlas
              <small>Your chart and your good days, from six traditions</small>
              <small className="culture-marks" aria-hidden="true">
                中 · 日 · 한 · ไทย · भा · W
              </small>
            </span>
          </button>
        </h1>
        <nav className="app-tabs">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => choose(t.id)}>
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {tab === 'home' && (
          <AtlasHome
            links={TABS.filter((t) => t.id !== 'home' && t.id !== 'read').map(({ id, label, note, icon }) => ({ id, label, note, icon }))}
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
      </main>
      <footer className="app-footer">For reflection, not fate. Everything is calculated in your browser.</footer>
    </div>
    </PageArtContext.Provider>
  )
}
