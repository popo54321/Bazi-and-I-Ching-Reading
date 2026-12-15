// Every article on the About the arts page, in the order of the buttons.
import type { Article } from '../types'
import { bazi } from './bazi'
import { saju } from './saju'
import { ziwei } from './ziwei'
import { ninestar } from './ninestar'
import { flyingstars } from './flyingstars'
import { iching } from './iching'
import { thai } from './thai'
import { vedic } from './vedic'
import { western } from './western'
import { numerology } from './numerology'

export const ARTICLES: Article[] = [bazi, saju, ziwei, ninestar, flyingstars, iching, thai, vedic, western, numerology]
