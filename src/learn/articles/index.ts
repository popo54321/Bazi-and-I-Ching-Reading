// Every article on the About the arts page, in the order of the buttons (the
// registry's ORDER.articles). Each art's article is in the registry. The Thai
// articles sit beside the English ones, in the same shape; articlesFor picks the
// reader's language. (The I Ching article went with fortune telling, which was
// taken out on Po's request, 16 December 2026.) "How we combine the arts" comes last.
import { pick, type Lang } from '../../i18n/lang.ts'
import { ARTS, ORDER } from '../../arts/registry.ts'
import type { Article } from '../types.ts'
import { COMBINE_EN } from './combine.ts'
import { COMBINE_TH } from './combine.th.ts'

const articleOf = (id: (typeof ORDER.articles)[number]) => ARTS[id].article

export const ARTICLES: Article[] = [...ORDER.articles.map((id) => articleOf(id).en), COMBINE_EN]
export const ARTICLES_TH: Article[] = [...ORDER.articles.map((id) => articleOf(id).th), COMBINE_TH]

/** The articles in the reader's language. */
export const articlesFor = (lang: Lang): Article[] => pick({ en: ARTICLES, th: ARTICLES_TH }, lang)
