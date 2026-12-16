// The short "t(en, th)" helper the views use for inline interface text.
import { tr, useLang, type Lang } from '../../i18n/lang'

/** A `t(en, th)` for a fixed language; Thai falls back to English when empty, as `tr` does. */
export const tFor = (lang: Lang) => (en: string, th: string): string => tr({ en, th }, lang)

/** `t(en, th)` for the language the app is shown in now. */
export function useT(): (en: string, th: string) => string {
  const [lang] = useLang()
  return tFor(lang)
}
