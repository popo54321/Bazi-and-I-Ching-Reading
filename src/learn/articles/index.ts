// Every article on the About the arts page, in the order of the buttons.
// The Thai articles sit beside the English ones (bazi.th.ts and so on), in the
// same shape; articlesFor picks the reader's language.
import { pick, type Lang } from '../../i18n/lang'
import type { Article } from '../types'
import { bazi } from './bazi'
import { bazi as baziTh } from './bazi.th'
import { saju } from './saju'
import { saju as sajuTh } from './saju.th'
import { ziwei } from './ziwei'
import { ziwei as ziweiTh } from './ziwei.th'
import { ninestar } from './ninestar'
import { ninestar as ninestarTh } from './ninestar.th'
import { flyingstars } from './flyingstars'
import { flyingstars as flyingstarsTh } from './flyingstars.th'
import { iching } from './iching'
import { iching as ichingTh } from './iching.th'
import { thai } from './thai'
import { thai as thaiTh } from './thai.th'
import { vedic } from './vedic'
import { vedic as vedicTh } from './vedic.th'
import { western } from './western'
import { western as westernTh } from './western.th'
import { numerology } from './numerology'
import { numerology as numerologyTh } from './numerology.th'

export const ARTICLES: Article[] = [bazi, saju, ziwei, ninestar, flyingstars, iching, thai, vedic, western, numerology]
export const ARTICLES_TH: Article[] = [baziTh, sajuTh, ziweiTh, ninestarTh, flyingstarsTh, ichingTh, thaiTh, vedicTh, westernTh, numerologyTh]

/** The articles in the reader's language. */
export const articlesFor = (lang: Lang): Article[] => pick({ en: ARTICLES, th: ARTICLES_TH }, lang)
