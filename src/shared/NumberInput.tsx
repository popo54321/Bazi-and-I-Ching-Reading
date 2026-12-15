import { useState, type InputHTMLAttributes } from 'react'

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type' | 'min' | 'max' | 'step'> & {
  value: number
  onValue: (n: number) => void
  min?: number
  max?: number
  /** Step for the arrow keys; whole numbers only unless this is a fraction. */
  step?: number
}

const show = (n: number) => (Number.isFinite(n) ? String(n) : '')

/**
 * A number box that holds what is typed as text, so it can be emptied and retyped.
 * A plain number box turned an empty box into 0, and the next digits then went after the 0 ("02000").
 * The value only changes when the text is a whole valid number in range; leaving the box puts the
 * last good value back if the text was empty or out of range, and drops any leading zeros.
 */
export default function NumberInput({ value, onValue, min, max, step = 1, onBlur, onKeyDown, ...rest }: Props) {
  const [text, setText] = useState(show(value))
  const [seen, setSeen] = useState(value)
  // The value changed from outside (a Today button, a saved setting): show it.
  if (value !== seen) {
    setSeen(value)
    if (Number(text) !== value || text.trim() === '') setText(show(value))
  }
  const whole = Number.isInteger(step)
  const ok = (n: number) => Number.isFinite(n) && (!whole || Number.isInteger(n)) && (min === undefined || n >= min) && (max === undefined || n <= max)
  const commit = (n: number) => {
    setSeen(n)
    onValue(n)
  }
  return (
    <input
      {...rest}
      type="text"
      inputMode={whole && (min ?? 0) >= 0 ? 'numeric' : 'decimal'}
      value={text}
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d.+-]/g, '')
        setText(t)
        const n = Number(t)
        if (t.trim() !== '' && ok(n) && n !== value) commit(n)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
        e.preventDefault()
        let n = Math.round((value + (e.key === 'ArrowUp' ? step : -step)) * 1000) / 1000
        if (min !== undefined) n = Math.max(min, n)
        if (max !== undefined) n = Math.min(max, n)
        setText(show(n))
        if (n !== value) commit(n)
      }}
      onBlur={(e) => {
        onBlur?.(e)
        setText(show(value))
      }}
    />
  )
}
