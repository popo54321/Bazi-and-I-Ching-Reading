// Every article on the About the arts page, in the order of the buttons (the
// registry's ORDER.articles). Each art's article is in the registry. The Thai
// articles sit beside the English ones, in the same shape; articlesFor picks the
// reader's language.
import { pick, type Lang } from '../../i18n/lang.ts'
import { ARTS, ORDER } from '../../arts/registry.ts'
import type { Article } from '../types.ts'

export const ARTICLES: Article[] = ORDER.articles.map((id) => ARTS[id].article.en)
export const ARTICLES_TH: Article[] = ORDER.articles.map((id) => ARTS[id].article.th)

/** The articles in the reader's language. */
export const articlesFor = (lang: Lang): Article[] => pick({ en: ARTICLES, th: ARTICLES_TH }, lang)
