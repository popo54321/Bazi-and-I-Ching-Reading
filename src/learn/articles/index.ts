// Every article on the About the arts page, in the order of the buttons (the
// registry's ORDER.articles). Each chart art's article is in the registry; the
// I Ching is a fortune art, so its article comes from the fortune registry
// (Plum Blossom's entry). The Thai articles sit beside the English ones, in the
// same shape; articlesFor picks the reader's language.
import { pick, type Lang } from '../../i18n/lang.ts'
import { ARTS, ORDER } from '../../arts/registry.ts'
import type { Article } from '../types.ts'
import { ORACLE_BASE } from '../../arts/oracleBase.ts'

const ICHING = ORACLE_BASE.find((o) => o.article?.en.id === 'iching')?.article
if (!ICHING) throw new Error('The I Ching article is missing from the fortune registry')
const articleOf = (id: (typeof ORDER.articles)[number]) => (id === 'iching' ? ICHING : ARTS[id].article)

export const ARTICLES: Article[] = ORDER.articles.map((id) => articleOf(id).en)
export const ARTICLES_TH: Article[] = ORDER.articles.map((id) => articleOf(id).th)

/** The articles in the reader's language. */
export const articlesFor = (lang: Lang): Article[] => pick({ en: ARTICLES, th: ARTICLES_TH }, lang)
