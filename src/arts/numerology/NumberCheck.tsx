import { useState } from 'react'
import { tr } from '../../i18n/lang'
import { pairKey, phoneCheck, plateCheck } from './thaiNumbers'
import type { NumerologyWords } from './words'

/** Checks a phone number or a car plate the common Thai way. */
export default function NumberCheck({ w }: { w: NumerologyWords }) {
  const THAI_TOTAL = w.thaiTotal
  const [kind, setKind] = useState<'phone' | 'plate'>('phone')
  const [value, setValue] = useState('')
  const phone = kind === 'phone' ? phoneCheck(value) : null
  const plate = kind === 'plate' ? plateCheck(value) : null
  const total = phone?.total ?? plate?.total
  const meaning = total !== undefined ? THAI_TOTAL[total] : undefined
  return (
    <>
      <h3>{tr({ en: 'Check a number', th: 'ดูเลขเบอร์โทรหรือทะเบียนรถ' })}</h3>
      <div className="nu-fields">
        <label>
          {tr({ en: 'Kind', th: 'ประเภท' })}
          <select value={kind} onChange={(e) => setKind(e.target.value as 'phone' | 'plate')}>
            <option value="phone">{tr({ en: 'Phone number', th: 'เบอร์โทรศัพท์' })}</option>
            <option value="plate">{tr({ en: 'Car plate', th: 'ทะเบียนรถ' })}</option>
          </select>
        </label>
        <label>
          {kind === 'phone' ? tr({ en: 'Mobile number', th: 'เบอร์มือถือ' }) : tr({ en: 'Plate (letters and digits)', th: 'ทะเบียน (ตัวอักษรและตัวเลข)' })}
          <input value={value} placeholder={kind === 'phone' ? '081-234-5678' : 'กข 1234'} onChange={(e) => setValue(e.target.value)} />
        </label>
      </div>
      {total !== undefined && (
        <div className="nu-check">
          <p>
            {tr({ en: 'Total', th: 'ผลรวม' })} <b>{total}</b>
            {plate && plate.letters.length > 0 && (
              <span className="muted">
                {' '}
                ({tr({ en: 'letters', th: 'ตัวอักษร' })} {plate.letters.map((l) => `${l.ch}${l.value}`).join(' + ')}, {tr({ en: 'digits', th: 'ตัวเลข' })} {[...plate.digits].join(' + ') || tr({ en: 'none', th: 'ไม่มี' })})
              </span>
            )}
            {meaning ? (
              <>
                : <span className={`nu-v ${meaning.v}`}>{meaning.title}</span> {meaning.text}.
              </>
            ) : (
              tr({ en: ': beyond the 1 to 100 table.', th: ': เกินตำรา 1 ถึง 100' })
            )}
          </p>
          {phone && (
            <ul className="nu-pairs">
              {phone.pairs.map((p, i) => {
                const m = w.thaiPair[pairKey(p)]
                return (
                  <li key={i}>
                    <b>{p}</b> <span className={`nu-v ${m.v}`}>{w.verdict[m.v]}</span> {m.text}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
      <p className="small muted">
        {kind === 'phone'
          ? tr({
              en: 'The common Thai method: add all the digits, and read the six pairs of neighbouring digits in the last seven (the first three belong to the network). Pairs count more than the sum.',
              th: 'วิธีที่นิยมกันในไทย รวมทุกหลัก แล้วอ่านเลขคู่ติดกันหกคู่ในเจ็ดหลักท้าย (สามหลักแรกเป็นของเครือข่าย) เลขคู่มีน้ำหนักมากกว่าผลรวม',
            })
          : tr({
              en: 'The common Thai method: add the letter values of the plate’s Thai letters and every digit. The province is not counted.',
              th: 'วิธีที่นิยมกันในไทย รวมค่าตัวอักษรไทยบนป้ายกับตัวเลขทุกตัว ไม่นับชื่อจังหวัด',
            })}{' '}
        {tr({ en: 'This is Thai popular practice, for fun and reflection.', th: 'เป็นความเชื่อแบบไทย ไว้ดูเล่นและคิดตาม' })}
      </p>
    </>
  )
}
