// Bazi and the Chinese almanac, topic by topic: each topic is read as the almanac reads a purpose
// (its 宜 and 忌 terms, the Yellow and Black Path, the 建除 officer, the person's useful elements
// and clashes). Work is read as deals and paperwork (立券, 交易): the almanac's terms for taking
// up a post (赴任) come up only a couple of days a year.
import { DAY_TOPIC_PURPOSE } from '../../core/agree/purposes.ts'
import type { ArtTopics } from '../types.ts'

export const baziTopics: ArtTopics = {
  day: { ...DAY_TOPIC_PURPOSE, work: 'contract' },
  why: 'The almanac terms of each purpose: 立券 交易 for work, 纳财 for money, 订盟 纳采 for love, 求医 治病 for health, 出行 for travel, 入学 for study, 入宅 移徙 for home.',
}
