import { useLang, pick } from '../../i18n/lang.ts'
import NumberCheck from './NumberCheck.tsx'
import type { numerologyChart } from './reading.ts'
import { THAI_TABLE } from './thaiNumbers.ts'
import type { NumerologyWords } from './words.ts'
import { NUMEROLOGY_VIEW_WORDS as W } from './viewWords.ts'

/** Thai name numbers: each letter's value, the whole name, the กาลกิณี letters, the letter table and the number check. */
export default function ThaiCard({ c, w }: { c: ReturnType<typeof numerologyChart>; w: NumerologyWords }) {
  const THAI_TOTAL = w.thaiTotal
  const [lang] = useLang()
  return (
    <section className="card nu-chart">
      <h3>{pick(W).thaiNameNumbers} {lang === 'en' && <span className="nu-term" lang="th">เลขศาสตร์</span>}</h3>
      <p className="small muted">
        {pick(W).thaiPopularPracticeSeparate}
      </p>
      {c.thai ? (
        <>
          <div className="nu-letters">
            {c.thai.name.words.map((w, wi) => (
              <div key={wi} className="nu-word">
                <div className="nu-word-row">
                  {w.letters.map((l, i) => (
                    <span key={i} className="nu-letter thai">
                      <b>{l.ch}</b>
                      <span>{l.value}</span>
                    </span>
                  ))}
                </div>
                <span className="small">
                  {w.word} = <b>{w.total}</b> {THAI_TOTAL[w.total] && <span className={`nu-v ${THAI_TOTAL[w.total].v}`}>{THAI_TOTAL[w.total].title}</span>}
                </span>
              </div>
            ))}
          </div>
          {c.thai.name.words.length > 1 && (
            <p>
              {pick(W).wholeName}: <b>{c.thai.name.total}</b> {THAI_TOTAL[c.thai.name.total] && <span className={`nu-v ${THAI_TOTAL[c.thai.name.total].v}`}>{THAI_TOTAL[c.thai.name.total].title}</span>}
            </p>
          )}
          <p className="small">
            {pick(W).lettersAChildShould(w.day(c.thai.kalakini.dayTh))}: {[...c.thai.kalakini.letters].join(' ')}.{' '}
            {c.thai.kalakini.found.length ? (
              <span className="bad-text">
                {pick(W).foundInTheName}: {c.thai.kalakini.found.join(' ')}
              </span>
            ) : (
              <span className="good-text">{pick(W).noneInTheName}</span>
            )}
          </p>
        </>
      ) : (
        <p className="small">{pick(W).enterAThaiName}</p>
      )}
      <details className="small">
        <summary>{pick(W).theLetterTable}</summary>
        <table className="nu-table thai-table">
          <tbody>
            {THAI_TABLE.map((r) => (
              <tr key={r.value}>
                <td>
                  <b>{r.value}</b>
                </td>
                <td lang="th">{r.chars.map((ch) => (/[ัิ-ฺ็-๎]/.test(ch) ? `◌${ch}` : ch)).join(' ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted">
          {pick(W).fromSinsaeComS}
        </p>
      </details>
      <NumberCheck w={w} />
    </section>
  )
}
