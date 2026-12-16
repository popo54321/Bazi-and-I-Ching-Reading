// Every article on the About the arts page, in the order of the buttons (the
// registry's ORDER.articles). Each art's article is in the registry; the I Ching
// is not a chart art, so its article is added here. The Thai articles sit beside
// the English ones (bazi.th.ts and so on), in the same shape; articlesFor picks the
// reader's language.
import { pick, type Lang } from '../../i18n/lang'
import { ARTS, ORDER } from '../../arts/registry'
import type { Article } from '../types'
import { iching } from './iching'
import { iching as ichingTh } from './iching.th'

const ICHING = { en: iching, th: ichingTh }
const articleOf = (id: (typeof ORDER.articles)[number]) => (id === 'iching' ? ICHING : ARTS[id].article)

export const ARTICLES: Article[] = ORDER.articles.map((id) => articleOf(id).en)
export const ARTICLES_TH: Article[] = ORDER.articles.map((id) => articleOf(id).th)

/** The articles in the reader's language. */
export const articlesFor = (lang: Lang): Article[] => pick({ en: ARTICLES, th: ARTICLES_TH }, lang)
