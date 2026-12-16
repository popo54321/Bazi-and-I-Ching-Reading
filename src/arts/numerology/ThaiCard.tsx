import { tr, useLang } from '../../i18n/lang'
import NumberCheck from './NumberCheck'
import type { numerologyChart } from './reading'
import { THAI_TABLE } from './thaiNumbers'
import type { NumerologyWords } from './words'

/** Thai name numbers: each letter's value, the whole name, the กาลกิณี letters, the letter table and the number check. */
export default function ThaiCard({ c, w }: { c: ReturnType<typeof numerologyChart>; w: NumerologyWords }) {
  const THAI_TOTAL = w.thaiTotal
  const [lang] = useLang()
  return (
    <section className="card nu-chart">
      <h3>{tr({ en: 'Thai name numbers', th: 'เลขศาสตร์แบบไทย' })} {lang === 'en' && <span className="nu-term" lang="th">เลขศาสตร์</span>}</h3>
      <p className="small muted">
        {tr({
          en: 'Thai popular practice, separate from Western numerology: every Thai letter, vowel and tone mark has a value from 1 to 9.',
          th: 'ความเชื่อแบบไทย แยกจากเลขศาสตร์ตะวันตก พยัญชนะ สระ และวรรณยุกต์ไทยทุกตัวมีค่า 1 ถึง 9',
        })}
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
              {tr({ en: 'Whole name', th: 'ทั้งชื่อ' })}: <b>{c.thai.name.total}</b> {THAI_TOTAL[c.thai.name.total] && <span className={`nu-v ${THAI_TOTAL[c.thai.name.total].v}`}>{THAI_TOTAL[c.thai.name.total].title}</span>}
            </p>
          )}
          <p className="small">
            {tr({ en: `Letters a ${w.day(c.thai.kalakini.dayTh)} child should not have in their name (กาลกิณี)`, th: `ตัวอักษรที่คนเกิด${w.day(c.thai.kalakini.dayTh)}ไม่ควรมีในชื่อ (อักษรกาลกิณี)` })}: {[...c.thai.kalakini.letters].join(' ')}.{' '}
            {c.thai.kalakini.found.length ? (
              <span className="bad-text">
                {tr({ en: 'Found in the name', th: 'พบในชื่อ' })}: {c.thai.kalakini.found.join(' ')}
              </span>
            ) : (
              <span className="good-text">{tr({ en: 'None in the name.', th: 'ไม่มีในชื่อ' })}</span>
            )}
          </p>
        </>
      ) : (
        <p className="small">{tr({ en: 'Enter a Thai name above to see what its letters add up to.', th: 'ใส่ชื่อภาษาไทยด้านบนเพื่อดูว่าตัวอักษรในชื่อรวมได้เท่าไร' })}</p>
      )}
      <details className="small">
        <summary>{tr({ en: 'The letter table', th: 'ตารางค่าตัวอักษร' })}</summary>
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
          {tr({
            en: 'From sinsae.com, s-momclub.com and programcalculator.com, which agree on every sign they list. ไม้ตรี is missing from some tables; 7 is the value common tables give it.',
            th: 'จาก sinsae.com, s-momclub.com และ programcalculator.com ซึ่งให้ค่าตรงกันทุกตัวที่มี บางตารางไม่มีไม้ตรี ค่าที่ตารางทั่วไปให้คือ 7',
          })}
        </p>
      </details>
      <NumberCheck w={w} />
    </section>
  )
}
