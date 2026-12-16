import { tr } from '../../i18n/lang'
import Fact from './Fact'
import { isVowelAt, label, pythValue } from './numerology'
import type { numerologyChart } from './reading'
import type { NumerologyWords } from './words'
import type { PlainNumerologyView } from './plainView'

type NumerologyChart = ReturnType<typeof numerologyChart>

const GRID = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]

/** The name letter by letter, the 1 to 9 grid of how often each number comes, and the name facts. */
export default function NameNumbers({ c, f, w, pv }: { c: NumerologyChart; f: NonNullable<NumerologyChart['full']>; w: NumerologyWords; pv: PlainNumerologyView }) {
  return (
    <>
      <h3>{tr({ en: 'Your name in numbers', th: 'ชื่อของคุณเป็นตัวเลข' })}</h3>
      <div className="nu-letters">
        {f.parts.map((p, pi) => (
          <div key={pi} className="nu-word">
            <div className="nu-word-row">
              {[...p.part].map((ch, i) => (
                <span key={i} className={`nu-letter${isVowelAt(p.part, i, c.y) ? ' vowel' : ''}`}>
                  <b>{ch}</b>
                  <span>{pythValue(ch)}</span>
                </span>
              ))}
            </div>
            <span className="small muted">
              {pv.allLetters} {p.all} → {label(p.allR)} · {tr({ en: 'vowels', th: 'สระ' })} {p.vowels} → {label(p.vowelsR)} · {tr({ en: 'consonants', th: 'พยัญชนะ' })} {p.consonants} → {label(p.consonantsR)}
            </span>
          </div>
        ))}
      </div>
      <p className="small muted">
        {tr({
          en: 'Shaded letters are counted as vowels. Y follows the usual rule: a vowel when it carries the vowel sound (Lynn, Mary), a consonant after a vowel (Murray) or before one at the start (Yolanda).',
          th: 'ตัวที่แรเงานับเป็นสระ ตัว Y ใช้หลักทั่วไป นับเป็นสระเมื่อเป็นเสียงสระ (Lynn, Mary) นับเป็นพยัญชนะเมื่ออยู่หลังสระ (Murray) หรือขึ้นต้นหน้าสระ (Yolanda)',
        })}
      </p>

      <div className="nu-row">
        <div>
          <h3>
            {pv.gridTitle[0]} <span className="nu-term">{pv.gridTitle[1]}</span>
          </h3>
          <div className="nu-grid">
            {GRID.flat().map((n) => (
              <div key={n} className={`nu-cell${f.counts[n] === 0 ? ' empty' : ''}${f.hiddenPassion.includes(n) ? ' passion' : ''}`}>
                <span className="nu-cell-n">{n}</span>
                <span className="nu-cell-c">{f.counts[n] || '–'}</span>
              </div>
            ))}
          </div>
          <p className="small muted">{pv.gridNote}</p>
        </div>
        <div className="nu-facts small">
          <Fact label={pv.lessons}>
            {f.karmicLessons.length ? w.list(f.karmicLessons.map((n) => `${n} (${w.lessonBrief(n)})`)) : tr({ en: 'none', th: 'ไม่มี' })}
          </Fact>
          <Fact label={pv.passion}>{w.list(f.hiddenPassion.map((n) => `${n} (${w.theme[n]})`))}</Fact>
          <Fact label={pv.subconscious}>{pv.subconsciousValue(f.subconscious)}</Fact>
          <Fact label={pv.start}>
            {f.cornerstone.letter}
          </Fact>
          <Fact label={pv.finish}>
            {f.capstone.letter}
          </Fact>
          <Fact label={pv.instinct}>
            {f.firstVowel?.letter ?? '–'}
          </Fact>
          {c.minor && (
            <p>
              <b>{pv.nameNow}</b>: {pv.tile.expression[0]} <b>{label(c.minor.expression)}</b>, {pv.tile.soul[0]} <b>{label(c.minor.soul)}</b>, {pv.tile.personality[0]} <b>{label(c.minor.personality)}</b>
            </p>
          )}
        </div>
      </div>
    </>
  )
}
