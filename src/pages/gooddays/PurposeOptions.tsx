// The "What for" choices, grouped into sections, for any <select> of purposes.
// In English each name carries its Thai beside it (unless `thai` is off); in Thai only the Thai shows.
import { useLang } from '../../i18n/lang.ts'
import { PURPOSES, PURPOSE_GROUPS } from '../../calendar/purposes.ts'

export function PurposeOptions({ thai = true }: { thai?: boolean }) {
  const [lang] = useLang()
  const name = (x: { en: string; th: string }) => (lang === 'th' ? x.th : thai ? `${x.en} · ${x.th}` : x.en)
  return PURPOSE_GROUPS.map((g) => (
    <optgroup key={g.id} label={name(g)}>
      {PURPOSES.filter((p) => p.group === g.id).map((p) => (
        <option key={p.id} value={p.id}>
          {name(p)}
        </option>
      ))}
    </optgroup>
  ))
}
