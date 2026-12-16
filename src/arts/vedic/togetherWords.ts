// Hindu astrology's words on the Read together card (systems/togetherWords.ts puts them under `vedic`).
import { NAKSHATRAS, RASHI, SIGN_EN as VEDIC_SIGN_EN, type Graha } from './vedic.ts'

export interface VedicTogetherWords {
  lagna: (known: boolean) => string
  sign: (s: number) => string
  nak: string
  nakValue: (nak: number, sign: number) => string
  dasha: string
  dashaValue: (maha: Graha, antar: Graha, end: number) => string
  sadeSati: string
  sadeSatiNow: (end: number) => string
  sadeSatiNext: (start: number, end: number) => string
}

const fmtDate = (ms: number) => new Date(ms).toISOString().slice(0, 10)

export const VEDIC_TOGETHER_EN: VedicTogetherWords = {
  lagna: (known) => (known ? 'Lagna (rising sign)' : 'Chandra lagna (Moon as first house)'),
  sign: (s) => `${RASHI[s]} (${VEDIC_SIGN_EN[s]})`,
  nak: 'Moon nakshatra',
  nakValue: (n, s) => `${NAKSHATRAS[n]}, in ${RASHI[s]}`,
  dasha: 'Dasha now',
  dashaValue: (maha, antar, end) => `${maha}–${antar}, until ${fmtDate(end)}`,
  sadeSati: 'Sade Sati',
  sadeSatiNow: (end) => `running until ${fmtDate(end)}`,
  sadeSatiNext: (start, end) => `next from ${fmtDate(start).slice(0, 7)} to ${fmtDate(end).slice(0, 7)}`,
}
