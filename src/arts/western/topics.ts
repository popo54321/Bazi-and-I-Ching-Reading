// Western electional astrology, topic by topic: the Moon's signs, phase and planetary hours that
// suit each purpose (Sun and Jupiter for work, Jupiter and Venus for money, Venus for love, a
// waning Moon and Mars for health, Mercury for travel and study, the Moon and Venus for home),
// with retrogrades and the void Moon. Transits to the Ascendant need the birth hour.
import { DAY_TOPIC_PURPOSE } from '../../core/agree/purposes.ts'
import type { ArtTopics } from '../types.ts'

export const westernTopics: ArtTopics = {
  day: DAY_TOPIC_PURPOSE,
  hour: true,
  why: 'Moon signs and planetary hours per purpose; Mercury, Venus and Mars retrograde; transits to the Sun, Moon and Ascendant.',
}
