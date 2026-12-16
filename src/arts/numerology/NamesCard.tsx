import { pick } from '../../i18n/lang.ts'
import { nameParts, type YRule } from './numerology.ts'
import type { numerologyChart } from './reading.ts'
import type { NameEntry } from './names.ts'
import type { PlainNumerologyView } from './plainView.ts'
import { NUMEROLOGY_VIEW_WORDS as W } from './viewWords.ts'

/** The names the numbers are worked out from: full name at birth, the name used now, the Thai name, and how Y counts. */
export default function NamesCard({ entry, birthField, save, usingStored, f, pv }: { entry: NameEntry; birthField: string; save: (p: Partial<NameEntry>) => void; usingStored: boolean; f: ReturnType<typeof numerologyChart>['full']; pv: PlainNumerologyView }) {
  return (
    <section className="card nu-names">
      <h2>{pick(W).numerology}</h2>
      <p className="small muted">
        {pick(W).numerologyNeedsTheFull}
      </p>
      <div className="nu-fields">
        <label>
          {pick(W).fullNameAtBirth}
          <input value={birthField} placeholder={pick(W).eGSomchaiDavid} onChange={(e) => save({ birth: e.target.value })} />
        </label>
        <label>
          {pick(W).nameYouUseNow} <span className="muted">{pick(W).optional}</span>
          <input value={entry.current ?? ''} placeholder={pick(W).nicknameOrMarriedName} onChange={(e) => save({ current: e.target.value })} />
        </label>
        <label>
          {pick(W).thaiName} <span className="muted">{pick(W).optional}</span>
          <input value={entry.thai ?? ''} placeholder="ชื่อ นามสกุล" lang="th" onChange={(e) => save({ thai: e.target.value })} />
        </label>
        <label>
          {pv.yLabel}
          <select value={entry.y ?? 'auto'} onChange={(e) => save({ y: e.target.value as YRule })}>
            <option value="auto">{pick(W).byTheUsualRule}</option>
            <option value="vowel">{pick(W).alwaysAVowel}</option>
            <option value="consonant">{pick(W).alwaysAConsonant}</option>
          </select>
        </label>
      </div>
      {usingStored && <p className="small nu-note">{pick(W).thisIsTheName}</p>}
      {!f && birthField.trim() && (
        <p className="small nu-note">
          {nameParts(birthField).length
            ? pick(W).theNameNumbersNeed
            : pick(W).thePythagoreanNumbersNeed}
        </p>
      )}
    </section>
  )
}
