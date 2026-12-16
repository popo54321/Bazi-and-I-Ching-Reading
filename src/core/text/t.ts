// The short "t(en, th)" helper the views use for inline interface text.
import { pick, tr, useLang, type Lang } from '../../i18n/lang.ts'

/** A `t(en, th)` for a fixed language; Thai falls back to English when empty, as `tr` does. */
export const tFor = (lang: Lang) => (en: string, th: string): string => tr({ en, th }, lang)

/** `t(en, th)` for the language the app is shown in now. */
export function useT(): (en: string, th: string) => string {
  const [lang] = useLang()
  return tFor(lang)
}

/** A view's word set (`{ en, th }`) for the language the app is shown in now. */
export function useWords<T>(table: { en: T; th?: T }): T {
  const [lang] = useLang()
  return pick(table, lang)
}
