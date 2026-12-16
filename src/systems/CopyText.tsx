import { useState } from 'react'
import { pick } from '../i18n/lang.ts'
import { COPY_WORDS as W } from './copyWords.ts'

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
        {done ? pick(W).copied : (label ?? pick(W).copyChartData)}
      </button>
      <span className="small muted"> {pick(W).pasteItIntoAny}</span>
    </div>
  )
}
