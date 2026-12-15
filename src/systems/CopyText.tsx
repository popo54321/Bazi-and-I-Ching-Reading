import { useState } from 'react'

/** Copies a chart as plain text, ready to paste into any AI chat or notes. */
export default function CopyText({ text, label = 'Copy chart data' }: { text: string; label?: string }) {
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
        {done ? 'Copied' : label}
      </button>
      <span className="small muted"> Paste it into any AI chat to ask follow-up questions.</span>
    </div>
  )
}
