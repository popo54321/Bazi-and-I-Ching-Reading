import { tFor } from '../../core/text'
import type { Lang } from '../../i18n/lang'
import { themeStyle } from '../../systems/themes'
import { blocks, type Part } from './options'

/** The finished document: its size, copy and download buttons, and a preview coloured by art. */
export default function ExportResult({ parts, text, copied, stale, copy, saveFile, lang }: { parts: Part[]; text: string; copied: boolean; stale: boolean; copy: () => void; saveFile: () => void; lang: Lang }) {
  const t = tFor(lang)
  return (
    <div className="card export-result">
      <div className="export-result-bar">
        <b>
          {t(
            `${text.length.toLocaleString('en-GB')} characters, ${text.split('\n').length.toLocaleString('en-GB')} lines`,
            `${text.length.toLocaleString('en-GB')} ตัวอักษร ${text.split('\n').length.toLocaleString('en-GB')} บรรทัด`,
          )}
        </b>
        <button className="btn" onClick={copy}>
          {copied ? t('Copied', 'คัดลอกแล้ว') : t('Copy', 'คัดลอก')}
        </button>
        <button className="btn secondary" onClick={saveFile}>
          {t('Download .md', 'ดาวน์โหลด .md')}
        </button>
        {stale && <span className="small muted">{t('The choices have changed since this was made. Make it again to update it.', 'ตัวเลือกเปลี่ยนไปหลังจากสร้างเอกสารนี้ กดทำใหม่เพื่ออัปเดต')}</span>}
      </div>
      <p className="small muted">{t('The suggested prompt at the end is yours to edit: put your own question in before you send it.', 'คำสั่งตัวอย่างท้ายเอกสารแก้ได้ ใส่คำถามของคุณเองก่อนส่ง')}</p>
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
