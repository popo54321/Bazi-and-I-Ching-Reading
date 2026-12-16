import type { Reading, ReadingSection } from './types'
import { useReadingMode } from './readingMode'
import { tr } from '../i18n/lang'
import './reading.css'

function Detail({ s }: { s: ReadingSection }) {
  return (
    <>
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
    </>
  )
}

export function ModeSwitch() {
  const [mode, setMode] = useReadingMode()
  return (
    <div className="mode-switch small" role="group" aria-label={tr({ en: 'How to show the reading', th: 'รูปแบบการแสดงคำทำนาย' })}>
      <button type="button" className={mode === 'plain' ? 'on' : ''} aria-pressed={mode === 'plain'} onClick={() => setMode('plain')}>
        {tr({ en: 'Plain English', th: 'ภาษาง่าย' })}
      </button>
      <button type="button" className={mode === 'detail' ? 'on' : ''} aria-pressed={mode === 'detail'} onClick={() => setMode('detail')}>
        {tr({ en: 'Full detail', th: 'ละเอียดเต็ม' })}
      </button>
    </div>
  )
}

export default function ReadingView({ reading, title }: { reading: Reading; title?: string }) {
  const [mode] = useReadingMode()
  const plain = mode === 'plain'
  const titleOf = (s: ReadingSection) => (plain && s.plainTitle) || s.title
  return (
    <section className={`reading${plain ? ' plain' : ''}`}>
      <div className="card reading-head">
        <div className="reading-head-top">
          <h2>{title ?? tr({ en: 'Your reading', th: 'คำทำนายของคุณ' })}</h2>
          <ModeSwitch />
        </div>
        <p className="reading-headline">{reading.plainHeadline || reading.headline}</p>
        {!plain && reading.plainHeadline && reading.headline !== reading.plainHeadline && <p className="small muted">{reading.headline}</p>}
        {plain && (
          <p className="small muted">
            {tr({ en: 'Everyday words first. Tap “Show the detail” under any part for the full traditional reading.', th: 'ภาษาง่ายมาก่อน แตะ “ดูรายละเอียด” ใต้หัวข้อไหนก็ได้ เพื่ออ่านคำทำนายแบบดั้งเดิมฉบับเต็ม' })}
          </p>
        )}
        <nav className="reading-toc small">
          {reading.sections.map((s) => (
            <a key={s.id} href={`#r-${reading.system}-${s.id}`} onClick={(e) => {
              e.preventDefault()
              document.getElementById(`r-${reading.system}-${s.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}>
              {titleOf(s)}
            </a>
          ))}
        </nav>
      </div>
      {reading.sections.map((s) => (
        <article key={s.id} id={`r-${reading.system}-${s.id}`} className={`card reading-section${s.tone ? ` v-${s.tone}` : ''}`}>
          <h3>
            {titleOf(s)}
            {!plain && s.native && <span className="native">{s.native}</span>}
          </h3>
          {plain && s.plain && s.plain.length > 0 ? (
            <>
              <div className="plain-text">
                {s.plain.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <details className="plain-detail">
                <summary>
                  {tr({ en: 'Show the detail', th: 'ดูรายละเอียด' })}
                  {s.native ? ` · ${s.native}` : ''}
                </summary>
                <Detail s={s} />
              </details>
            </>
          ) : (
            <Detail s={s} />
          )}
        </article>
      ))}
      <p className="muted small reading-note">
        {tr({
          en: 'This reading is generated in your browser from classical rules. It is for reflection, not a prediction of fate.',
          th: 'คำทำนายนี้สร้างขึ้นในเบราว์เซอร์ของคุณจากหลักในตำราโบราณ ใช้เพื่อทบทวนตัวเอง ไม่ใช่การบอกชะตาที่ตายตัว',
        })}
      </p>
    </section>
  )
}
