// The language the app is shown in: English or Thai, one choice kept in this
// browser. English is the default. A part of the app that has no Thai yet
// falls back to English, so the switch is safe to use while the translation
// is still being written (ROADMAP step 10).
import { useSyncExternalStore } from 'react'

export type Lang = 'en' | 'th'
export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'th', label: 'ไทย' },
]

const KEY = 'bazi.lang.v1'
const listeners = new Set<() => void>()

export function getLang(): Lang {
  try {
    return globalThis.localStorage?.getItem(KEY) === 'th' ? 'th' : 'en'
  } catch {
    return 'en'
  }
}

export function setLang(l: Lang): void {
  try {
    globalThis.localStorage?.setItem(KEY, l)
  } catch {
    /* storage blocked: the choice holds until reload */
  }
  if (globalThis.document) document.documentElement.lang = l
  listeners.forEach((f) => f())
}

export function useLang(): [Lang, (l: Lang) => void] {
  const lang = useSyncExternalStore(
    (f) => {
      listeners.add(f)
      return () => listeners.delete(f)
    },
    getLang,
    () => 'en' as Lang,
  )
  return [lang, setLang]
}

/** A piece of interface text in each language; `th` may be missing while the translation is under way. */
export type Tr = { en: string; th?: string }

/** The text for the current language, falling back to English. */
export const tr = (t: Tr, lang: Lang = getLang()): string => (lang === 'th' && t.th ? t.th : t.en)

/** Pick the word set for a language from a table that may not have Thai yet. */
export const pick = <T,>(table: { en: T; th?: T }, lang: Lang = getLang()): T => (lang === 'th' && table.th ? table.th : table.en)
