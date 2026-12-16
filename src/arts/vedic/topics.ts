// Hindu muhurta, topic by topic: the nakshatra lists of the muhurta books (Vivaha for love, Griha
// pravesh for home, Yatra for travel, Vidyarambha for study), with the tithi, Tara and Chandra
// Bala and the season bars. Tara and Chandra Bala count from the birth Moon, which can change
// sign or nakshatra within a day, so the art counts half when the birth hour is not known.
import { DAY_TOPIC_PURPOSE } from '../../core/agree/purposes.ts'
import type { ArtTopics } from '../types.ts'

export const vedicTopics: ArtTopics = {
  day: DAY_TOPIC_PURPOSE,
  hour: true,
  why: 'Nakshatra lists per purpose (Vivaha, Griha pravesh, Yatra, Vidyarambha), tithi, Tara and Chandra Bala.',
}
