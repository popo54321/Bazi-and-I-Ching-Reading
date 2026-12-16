// Zi Wei Dou Shu, topic by topic: each topic is the palace the day stem's 四化 is read against
// (PURPOSE_PALACE in goodDays.ts): 官祿 for work, 財帛 for money, 夫妻 for love, 疾厄 for health,
// 遷移 for travel, 父母 and 官祿 for study, 田宅 for home. Home is read as repairs (田宅 alone),
// not as moving (田宅 with 遷移, which is travel's palace). Needs the birth time.
import { DAY_TOPIC_PURPOSE } from '../../core/agree/purposes.ts'
import type { ArtTopics } from '../types.ts'

export const ziweiTopics: ArtTopics = {
  day: { ...DAY_TOPIC_PURPOSE, home: 'renovation' },
  hour: true,
  why: 'One palace per topic: 官祿 work, 財帛 money, 夫妻 love, 疾厄 health, 遷移 travel, 父母 study, 田宅 home.',
}
