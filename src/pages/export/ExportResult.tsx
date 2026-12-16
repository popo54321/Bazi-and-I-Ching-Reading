import type { Lang } from '../../i18n/lang.ts'
import { themeStyle } from '../../systems/themes.ts'
import { blocks, type Part } from './options.ts'
import { EXPORT_PAGE_WORDS as W } from './words.ts'
import { pick } from '../../i18n/lang.ts'

/** The finished document: its size, copy and download buttons, and a preview coloured by art. */
export default function ExportResult({ parts, text, copied, stale, copy, saveFile, lang }: { parts: Part[]; text: string; copied: boolean; stale: boolean; copy: () => void; saveFile: () => void; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <div className="card export-result">
      <div className="export-result-bar">
        <b>
          {w.charactersLines(text.length.toLocaleString('en-GB'), text.split('\n').length.toLocaleString('en-GB'))}
        </b>
        <button className="btn" onClick={copy}>
          {copied ? w.copied : w.copy}
        </button>
        <button className="btn secondary" onClick={saveFile}>
          {w.downloadMd}
        </button>
        {stale && <span className="small muted">{w.theChoicesHaveChanged}</span>}
      </div>
      <p className="small muted">{w.theSuggestedPromptAt}</p>
      <div className="export-preview">
        {blocks(parts).map((b, i) => (
          <pre key={i} className={b.art ? 'art-theme export-block' : 'export-block'} style={b.art ? themeStyle(b.art) : undefined}>
            {b.text}
          </pre>
        ))}
      </div>
    </div>
  )
}
