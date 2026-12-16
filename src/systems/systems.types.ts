// The shapes of the words in systems.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { ArtId } from '../arts/ids.ts'

export interface SystemInfo {
  id: ArtId
  name: string
  native: string
  /** Built and usable now. */
  ready: boolean
  origin: string
  how: string
  goodAt: string[]
  limits: string[]
  needs: string
}
