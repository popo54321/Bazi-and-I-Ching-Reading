// The headline sentence and the table rows for a day, a month and a match (core/agree), in the
// language shown. Shared by Today, Good days, the Calendar's day panel, Year ahead and Compatibility.
import type { DayAgree } from '../../calendar/gooddays/agree.ts'
import { AGREE_WORDS, DAY_TOPICS, type DayTopic, type MatchTopic, type Overall, type RowResult } from '../../core/agree/index.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import type { AgreeRow } from './AgreeBlock.tsx'

/** The no-purpose sentence: "Good for work and money; unclear for travel; not a day for love." */
export function overallSentence(o: Overall<DayTopic>, lang: Lang): string {
  const w = pick(AGREE_WORDS, lang)
  const seen = o.good.length + o.split.length + o.mixed.length + o.avoid.length
  if (o.split.length * 2 > seen && !o.result.settledBy) return w.mostlySplit
  const name = (ts: DayTopic[]) => ts.map((t) => w.topicIn[t])
  return w.fromTopics({ good: name(o.good), split: name(o.split), avoid: name(o.avoid), mixed: name(o.mixed) })
}

/** A day's headline sentence: the purpose's result, or the topics with no purpose. */
export function daySentence(ag: DayAgree, lang: Lang): string {
  const w = pick(AGREE_WORDS, lang)
  if (ag.purpose) {
    const name = lang === 'th' ? ag.purpose.th : ag.purpose.en
    return ag.head.verdict ? w.forPurpose(ag.head.verdict, name) : w.noViewFor(name)
  }
  return overallSentence(ag.overall!, lang)
}

/** A day's rows: the purpose first (naming the topics it rests on), then every other topic. */
export function dayRows(ag: DayAgree, lang: Lang): AgreeRow[] {
  const w = pick(AGREE_WORDS, lang)
  const rows: AgreeRow[] = []
  if (ag.purpose && ag.purposeRow) {
    const name = lang === 'th' ? ag.purpose.th : ag.purpose.en
    const on = ag.purposeTopics.map((t) => w.topicIn[t]).join(lang === 'th' ? ' ' : ', ')
    rows.push({ key: 'purpose', label: on ? `${name} (${on})` : name, result: ag.purposeRow })
  }
  for (const t of DAY_TOPICS) {
    const r = ag.topics[t]
    if (r) rows.push({ key: t, label: w.topic[t], result: r })
  }
  return rows
}

/** A month's rows: every topic. */
export const monthRows = (topics: Partial<Record<DayTopic, RowResult>>, lang: Lang): AgreeRow[] =>
  DAY_TOPICS.filter((t) => topics[t]).map((t) => ({ key: t, label: pick(AGREE_WORDS, lang).topic[t], result: topics[t]! }))

/** A match's rows: overall, then talking, money, family and passion. */
export const matchRows = (together: Record<MatchTopic | 'overall', RowResult>, keys: readonly (MatchTopic | 'overall')[], lang: Lang): AgreeRow[] =>
  keys.map((k) => ({ key: k, label: pick(AGREE_WORDS, lang).match[k], result: together[k] }))
