import { useState } from 'react'
import { tr } from '../i18n/lang'

/** Copies a chart as plain text, ready to paste into any AI chat or notes. */
export default function CopyText({ text, label }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <div className="card copy-for-claude">
      <button
        className="btn"
        onClick={async () => {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 2000)
        }}
      >
        {done ? tr({ en: 'Copied', th: 'คัดลอกแล้ว' }) : (label ?? tr({ en: 'Copy chart data', th: 'คัดลอกข้อมูลดวง' }))}
      </button>
      <span className="small muted"> {tr({ en: 'Paste it into any AI chat to ask follow-up questions.', th: 'วางในแชต AI ไหนก็ได้ เพื่อถามต่อ' })}</span>
    </div>
  )
}
