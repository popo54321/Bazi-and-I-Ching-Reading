import { useState } from 'react'
import ChartPage from './chart/ChartPage'
import { CalendarView } from './calendar/CalendarView'

// App shell. Other pages (I Ching, export) add tabs here.
const TABS = [
  { id: 'chart', label: 'Chart 八字' },
  { id: 'calendar', label: 'Calendar 日历' },
] as const
type TabId = (typeof TABS)[number]['id']

export default function App() {
  const [tab, setTab] = useState<TabId>(() => (location.hash === '#calendar' ? 'calendar' : 'chart'))
  const choose = (id: TabId) => {
    setTab(id)
    history.replaceState(null, '', `#${id}`)
  }
  return (
    <div className="app">
      <header className="app-header">
        <h1>
          <span className="seal" aria-hidden="true">八字</span>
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
      <main>{tab === 'chart' ? <ChartPage /> : <CalendarView />}</main>
      <footer className="app-footer">For reflection, not fate. Calculations use the lunar-typescript library.</footer>
    </div>
  )
}
