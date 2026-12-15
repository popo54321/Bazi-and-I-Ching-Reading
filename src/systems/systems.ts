import { useEffect, useState } from 'react'

export const SYSTEMS = [
  { id: 'bazi', label: 'Bazi 八字 (Chinese Four Pillars)' },
] as const
export type SystemId = (typeof SYSTEMS)[number]['id']

const KEY = 'bazi.system.v1'

export function useSystem(): [SystemId, (s: SystemId) => void] {
  const [s, set] = useState<SystemId>(() => {
    const v = globalThis.localStorage?.getItem(KEY)
    return (SYSTEMS.find((x) => x.id === v)?.id ?? 'bazi') as SystemId
  })
  useEffect(() => {
    globalThis.localStorage?.setItem(KEY, s)
  }, [s])
  return [s, set]
}
