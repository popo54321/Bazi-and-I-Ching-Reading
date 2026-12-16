import { pick } from '../../i18n/lang.ts'
import type { numerologyChart } from './reading.ts'
import type { NumerologyWords } from './words.ts'
import type { PlainNumerologyView } from './plainView.ts'
import { NUMEROLOGY_VIEW_WORDS as UI_WORDS } from './viewWords.ts'

type NumerologyChart = ReturnType<typeof numerologyChart>

/** The Chaldean numbers from the birth day, the date and the name. */
export default function ChaldeanCard({ c, w, pv }: { c: NumerologyChart; w: NumerologyWords; pv: PlainNumerologyView }) {
  return (
    <section className="card nu-chart">
      <h3>
        {pv.chaldeanTitle[0]} <span className="nu-term">{pv.chaldeanTitle[1]}</span>
      </h3>
      <p>
        {pv.fromDay} <b>{c.chaldean.birth.birthNumber}</b> ({w.theme[c.chaldean.birth.birthNumber]}) · {pv.fromDate} <b>{c.chaldean.birth.destinyCompound}/{c.chaldean.birth.destiny}</b> ({w.theme[c.chaldean.birth.destiny]})
        {c.chaldean.name && (
          <>
            {' '}· {pv.fromName} {c.chaldean.name.name.toLowerCase().replace(/\b[a-z]/g, (x) => x.toUpperCase())} <b>{c.chaldean.name.compound}/{c.chaldean.name.single}</b> ({w.theme[c.chaldean.name.single]})
            {c.chaldean.name.compound !== c.chaldean.name.total && <span className="muted">
                {' '}
                ({pick(UI_WORDS).totalLower} {c.chaldean.name.total})
              </span>}
          </>
        )}
      </p>
      <p className="small muted">
        {pick(UI_WORDS).chaldeanValues}: 1 A I J Q Y · 2 B K R · 3 C G L S · 4 D M T · 5 E H N X · 6 U V W · 7 O Z · 8 F P. {pv.chaldeanNote}
      </p>
    </section>
  )
}
