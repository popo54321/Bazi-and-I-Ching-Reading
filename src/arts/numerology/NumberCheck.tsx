import { useState } from 'react'
import { pick } from '../../i18n/lang.ts'
import { pairKey, phoneCheck, plateCheck } from './thaiNumbers.ts'
import type { NumerologyWords } from './words.ts'
import { NUMEROLOGY_VIEW_WORDS as W } from './viewWords.ts'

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
      <h3>{pick(W).checkANumber}</h3>
      <div className="nu-fields">
        <label>
          {pick(W).kind}
          <select value={kind} onChange={(e) => setKind(e.target.value as 'phone' | 'plate')}>
            <option value="phone">{pick(W).phoneNumber}</option>
            <option value="plate">{pick(W).carPlate}</option>
          </select>
        </label>
        <label>
          {kind === 'phone' ? pick(W).mobileNumber : pick(W).plateLettersAndDigits}
          <input value={value} placeholder={kind === 'phone' ? '081-234-5678' : 'กข 1234'} onChange={(e) => setValue(e.target.value)} />
        </label>
      </div>
      {total !== undefined && (
        <div className="nu-check">
          <p>
            {pick(W).total} <b>{total}</b>
            {plate && plate.letters.length > 0 && (
              <span className="muted">
                {' '}
                ({pick(W).letters} {plate.letters.map((l) => `${l.ch}${l.value}`).join(' + ')}, {pick(W).digits} {[...plate.digits].join(' + ') || pick(W).none})
              </span>
            )}
            {meaning ? (
              <>
                : <span className={`nu-v ${meaning.v}`}>{meaning.title}</span> {meaning.text}.
              </>
            ) : (
              pick(W).beyondThe1To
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
          ? pick(W).theCommonThaiMethod
          : pick(W).theCommonThaiMethod2}{' '}
        {pick(W).thisIsThaiPopular}
      </p>
    </>
  )
}
