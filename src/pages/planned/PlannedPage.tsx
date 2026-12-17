// The page of a planned section (ROADMAP step 13, placeholders): the cow, "planned,
// not started yet" and what the section will hold. One page for all five.
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { Cow } from '../../mascot/Cow.tsx'
import type { PlannedId } from './words.types.ts'
import { PLANNED_WORDS } from './words.ts'
import '../shelf/shelf.css'

export default function PlannedPage({ id }: { id: PlannedId }) {
  usePageArt(null)
  const w = useWords(PLANNED_WORDS)
  const s = w.sections[id]
  return (
    <div className="shelf-page planned-page">
      <section className="shelf-intro card">
        <Cow size={110} title={w.cowAlt} className="shelf-cow" />
        <div>
          <h2>{s.name}</h2>
          <p className="shelf-notice">{w.notStarted}</p>
        </div>
      </section>
      <section className="planned-card card">
        <span className="planned-tag small">{w.planned}</span>
        <h3>{w.willHold}</h3>
        <p>{s.about}</p>
      </section>
    </div>
  )
}
