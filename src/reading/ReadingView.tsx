import type { Reading } from './types'
import './reading.css'

export default function ReadingView({ reading, title = 'Your reading' }: { reading: Reading; title?: string }) {
  return (
    <section className="reading">
      <div className="card reading-head">
        <h2>{title}</h2>
        <p className="reading-headline">{reading.headline}</p>
        <nav className="reading-toc small">
          {reading.sections.map((s) => (
            <a key={s.id} href={`#r-${reading.system}-${s.id}`} onClick={(e) => {
              e.preventDefault()
              document.getElementById(`r-${reading.system}-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}>
              {s.title}
            </a>
          ))}
        </nav>
      </div>
      {reading.sections.map((s) => (
        <article key={s.id} id={`r-${reading.system}-${s.id}`} className={`card reading-section${s.tone ? ` v-${s.tone}` : ''}`}>
          <h3>
            {s.title}
            {s.native && <span className="native">{s.native}</span>}
          </h3>
          {s.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {s.bullets && s.bullets.length > 0 && (
            <ul>
              {s.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          )}
        </article>
      ))}
      <p className="muted small reading-note">This reading is generated in your browser from classical rules. It is for reflection, not a prediction of fate.</p>
    </section>
  )
}
