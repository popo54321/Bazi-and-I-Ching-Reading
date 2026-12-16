import { tr } from '../../i18n/lang'
import { nameParts, type YRule } from './numerology'
import type { numerologyChart } from './reading'
import type { NameEntry } from './names'
import type { PlainNumerologyView } from './plainView'

/** The names the numbers are worked out from: full name at birth, the name used now, the Thai name, and how Y counts. */
export default function NamesCard({ entry, birthField, save, usingStored, f, pv }: { entry: NameEntry; birthField: string; save: (p: Partial<NameEntry>) => void; usingStored: boolean; f: ReturnType<typeof numerologyChart>['full']; pv: PlainNumerologyView }) {
  return (
    <section className="card nu-names">
      <h2>{tr({ en: 'Numerology', th: 'เลขศาสตร์' })}</h2>
      <p className="small muted">
        {tr({
          en: 'Numerology needs the full name on your birth certificate: every given name and the family name, spelled as it was then. Names are kept in this browser for each person.',
          th: 'เลขศาสตร์ต้องใช้ชื่อเต็มตามสูติบัตร ทั้งชื่อตัวทุกชื่อและนามสกุล สะกดแบบตอนนั้น ชื่อจะเก็บไว้ในเบราว์เซอร์นี้แยกตามแต่ละคน',
        })}
      </p>
      <div className="nu-fields">
        <label>
          {tr({ en: 'Full name at birth', th: 'ชื่อเต็มตอนเกิด (ตัวอักษรอังกฤษ)' })}
          <input value={birthField} placeholder={tr({ en: 'e.g. Somchai David Jaidee', th: 'เช่น Somchai David Jaidee' })} onChange={(e) => save({ birth: e.target.value })} />
        </label>
        <label>
          {tr({ en: 'Name you use now', th: 'ชื่อที่ใช้อยู่ตอนนี้' })} <span className="muted">{tr({ en: '(optional)', th: '(ไม่ใส่ก็ได้)' })}</span>
          <input value={entry.current ?? ''} placeholder={tr({ en: 'nickname or married name', th: 'ชื่อเล่น หรือชื่อหลังแต่งงาน' })} onChange={(e) => save({ current: e.target.value })} />
        </label>
        <label>
          {tr({ en: 'Thai name ชื่อภาษาไทย', th: 'ชื่อภาษาไทย' })} <span className="muted">{tr({ en: '(optional)', th: '(ไม่ใส่ก็ได้)' })}</span>
          <input value={entry.thai ?? ''} placeholder="ชื่อ นามสกุล" lang="th" onChange={(e) => save({ thai: e.target.value })} />
        </label>
        <label>
          {pv.yLabel}
          <select value={entry.y ?? 'auto'} onChange={(e) => save({ y: e.target.value as YRule })}>
            <option value="auto">{tr({ en: 'by the usual rule', th: 'ตามหลักทั่วไป' })}</option>
            <option value="vowel">{tr({ en: 'always a vowel', th: 'นับเป็นสระเสมอ' })}</option>
            <option value="consonant">{tr({ en: 'always a consonant', th: 'นับเป็นพยัญชนะเสมอ' })}</option>
          </select>
        </label>
      </div>
      {usingStored && <p className="small nu-note">{tr({ en: 'This is the name saved for this person. If it is a nickname, replace it with the full name at birth.', th: 'นี่คือชื่อที่บันทึกไว้ของคนนี้ ถ้าเป็นชื่อเล่น ให้เปลี่ยนเป็นชื่อเต็มตอนเกิด' })}</p>}
      {!f && birthField.trim() && (
        <p className="small nu-note">
          {nameParts(birthField).length
            ? tr({ en: 'The name numbers need at least one vowel and one consonant. Keep typing the full name at birth.', th: 'เลขจากชื่อต้องมีทั้งสระและพยัญชนะอย่างน้อยอย่างละตัว พิมพ์ชื่อเต็มตอนเกิดต่อได้เลย' })
            : tr({ en: 'The Pythagorean numbers need Latin letters. Enter the romanised spelling here and the Thai script in the Thai name box.', th: 'เลขแบบพีทาโกรัสต้องใช้ตัวอักษรอังกฤษ ใส่ตัวสะกดภาษาอังกฤษที่นี่ และใส่ชื่อภาษาไทยในช่องชื่อภาษาไทย' })}
        </p>
      )}
    </section>
  )
}
