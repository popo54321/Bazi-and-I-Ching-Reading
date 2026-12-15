import ChartPage from './chart/ChartPage'

// App shell. Other pages (calendar, I Ching, export) add tabs here.
export default function App() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>
          八字 <span>Bazi &amp; I Ching Reading</span>
        </h1>
      </header>
      <main>
        <ChartPage />
      </main>
    </div>
  )
}
