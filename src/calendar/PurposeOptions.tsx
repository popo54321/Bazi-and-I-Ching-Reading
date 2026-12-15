// The "What for" choices, grouped into sections, for any <select> of purposes.
import { PURPOSES, PURPOSE_GROUPS } from './purposes'

export function PurposeOptions({ thai = true }: { thai?: boolean }) {
  return PURPOSE_GROUPS.map((g) => (
    <optgroup key={g.id} label={thai ? `${g.en} · ${g.th}` : g.en}>
      {PURPOSES.filter((p) => p.group === g.id).map((p) => (
        <option key={p.id} value={p.id}>
          {thai ? `${p.en} · ${p.th}` : p.en}
        </option>
      ))}
    </optgroup>
  ))
}
