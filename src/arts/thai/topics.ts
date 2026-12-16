// Thai astrology, topic by topic: the ทักษา places and the ฤกษ์ group that suit each purpose
// (เดช and ราชาฤกษ์ for work, ศรี and มูละ for money, ศรี บริวาร มนตรี with เทวีฤกษ์ for love,
// อายุ for health, ทักษา and เทศาตรีฤกษ์ for travel, มนตรี for study, มูละ and ภูมิปาโลฤกษ์ for home),
// with the year's วันอุบาทว์ and โลกาวินาศ, ดิถี bans and the customs as firm don'ts for auspicious matters.
import { DAY_TOPIC_PURPOSE } from '../../core/agree/purposes.ts'
import type { ArtTopics } from '../types.ts'

export const thaiTopics: ArtTopics = {
  day: DAY_TOPIC_PURPOSE,
  why: 'ทักษา places and ฤกษ์ per purpose; วันอุบาทว์, โลกาวินาศ, ดิถีห้าม and กาลกิณี are firm don’ts for auspicious matters.',
}
