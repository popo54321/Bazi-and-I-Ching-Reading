import '../reading/reading.css'
import { SYSTEMS, type SystemId } from './systems'

export default function SystemPicker({ value, onChange }: { value: SystemId; onChange: (s: SystemId) => void }) {
  return (
    <div className="card system-picker">
      <label htmlFor="system-select"><strong>Reading system</strong></label>
      <select id="system-select" value={value} onChange={(e) => onChange(e.target.value as SystemId)}>
        {SYSTEMS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <span className="muted small">Same birth details, read by each tradition.</span>
    </div>
  )
}
