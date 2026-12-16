// The "Details" toggle under a calendar day: the art's own terms, closed by default,
// so the day reads in plain words first (ROADMAP 8e).
import type { ReactNode } from 'react'
import { useLang } from '../i18n/lang.ts'
import { CAL_WORDS } from './plainDay.ts'

export default function Tech({ art, children }: { art: string; children: ReactNode }) {
  const [lang] = useLang()
  return (
    <details className="tech">
      <summary>{CAL_WORDS[lang].details(art)}</summary>
      {children}
    </details>
  )
}
