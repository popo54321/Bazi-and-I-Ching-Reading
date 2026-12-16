import { useEffect, useState } from 'react'

/** The clock, refreshed every 30 seconds so "now" moves on by itself. */
export function useClock(): Date {
  const [at, setAt] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setAt(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])
  return at
}
