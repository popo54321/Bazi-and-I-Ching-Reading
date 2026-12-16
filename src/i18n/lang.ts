// The language the app is shown in: English or Thai, one choice kept in this
// browser. Thai is the default for anyone who has not chosen (Po, 16 December
// 2026); a saved choice always wins. Tests run in English, so their saved
// output stays the same. Any text with no Thai falls back to English.
import { useSyncExternalStore } from 'react'

export type Lang = 'en' | 'th'
export const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'th', label: 'ไทย' },
]

const KEY = 'bazi.lang.v1'
const listeners = new Set<() => void>()

/** The language before anyone chooses: Thai in the app, English under the tests. */
const DEFAULT_LANG: Lang = import.meta.env?.MODE === 'test' ? 'en' : 'th'

export function getLang(): Lang {
  try {
    const saved = globalThis.localStorage?.getItem(KEY)
    return saved === 'th' || saved === 'en' ? saved : DEFAULT_LANG
  } catch {
    return DEFAULT_LANG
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
