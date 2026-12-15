import { useEffect, useState } from 'react'
import { PageArtContext, SEALS, applyPageTheme } from './systems/pageTheme'
import type { SystemId } from './systems/systems'
import ProfilePage from './people/ProfilePage'
import ReadPage from './systems/ReadPage'
import CalendarPage from './calendar/CalendarPage'
import GoodDaysView from './calendar/GoodDaysView'
import PlumPage from './iching/PlumPage'
import ExportPage from './export/calendar/ExportPage'
import { useSyncMe } from './people/useSyncMe'

const TABS = [
  { id: 'people', label: 'Birth details 生辰' },
  { id: 'read', label: 'Readings 解讀' },
  { id: 'calendar', label: 'Calendar 日历' },
  { id: 'gooddays', label: 'Good days 擇日' },
  { id: 'iching', label: 'I Ching 梅花' },
  { id: 'export', label: 'Export 匯出' },
] as const
type TabId = (typeof TABS)[number]['id']

function fromHash(): TabId {
  const h = location.hash.slice(1)
  if (h === 'chart') return 'read'
  return TABS.find((t) => t.id === h)?.id ?? 'people'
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
    setTab(id)
    history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0 })
  }
  return (
    <PageArtContext.Provider value={setPageArt}>
    <div className="app">
      <header className="app-header">
        <h1>
          <span className={`seal seal-${pageArt ?? 'bazi'}`} aria-hidden="true">{SEALS[pageArt ?? 'bazi']}</span>
          <span>
            Bazi &amp; I Ching Reading
            <small>四柱八字 · 萬年曆 · 梅花易數</small>
          </span>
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
        {tab === 'people' && <ProfilePage onRead={() => choose('read')} />}
        {tab === 'read' && <ReadPage onEdit={() => choose('people')} />}
        {tab === 'calendar' && <CalendarPage />}
        {tab === 'gooddays' && <GoodDaysView />}
        {tab === 'iching' && <PlumPage />}
        {tab === 'export' && <ExportPage />}
      </main>
      <footer className="app-footer">For reflection, not fate. Everything is calculated in your browser.</footer>
    </div>
    </PageArtContext.Provider>
  )
}
