// Compatibility in Korean Saju (궁합): 겉궁합 by the year animals, 속궁합 by the day pillars, and
// whether each chart's strongest element is the 용신 the other needs. The branch relations and
// their weights are shared with Bazi (match/branches.ts).
import { STEM_COMBINE, pairKey, type Branch } from '../../core/ganzhi/index.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { animalOf, branchRelation, BRANCH_TOPIC } from '../../match/branches.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import type { BranchKind } from '../../match/kinds.ts'
import type { MatchWords } from '../../match/words.types.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import type { MatchPlainWords } from '../../match/plainView.types.ts'
import { finish, good, hard, note, on, say, type ArtMatch, type MatchPerson, type MatchPoint, byPurpose } from '../../match/types.ts'
import type { Purpose } from '../../match/kinds.ts'
import type { MatchTopic } from '../../core/agree/types.ts'
import { sajuChart } from './chart.ts'
import type { SajuChart } from './chart.types.ts'
import { BRANCH_KO, BRANCH_TTI, STEM_KO } from './korean.ts'
import type { SajuNeed } from './matchWords.ts'

const GROUP_KO: Partial<Record<BranchKind, string>> = { combine: '육합(六合)', trine: '삼합(三合)', clash: '충(沖)', wonjin: '원진(怨嗔)', punish: '형(刑)', harm: '해(害)', destroy: '파(破)', same: '같은 띠' }

function yongsinPoint(me: MatchPerson, mine: SajuChart, other: MatchPerson, theirs: SajuChart, w: MatchWords, p: MatchPlainWords): MatchPoint | null {
  const top = [...theirs.elements].sort((x, y) => y.percent - x.percent)[0].element
  const y = mine.yongsin
  const plain = (pt: MatchPoint, need: SajuNeed) => say(pt, p.saju[need](other.name, me.name), p.sajuTerm(other.name, me.name, top, need))
  // Each one's strongest element against the other's 용신: what they bring each other to live on (money, family).
  if (top === y.yongsin) return plain(on(good(w.yong(other.name, top, me.name), 10), 'money', 'family'), '용신')
  if (top === y.huisin) return plain(on(good(w.hui(other.name, top, me.name), 5), 'money', 'family'), '희신')
  if (top === y.gisin) return plain(on(hard(w.gi(other.name, top, me.name), 8, 'space'), 'money', 'family'), '기신')
  if (top === y.gusin) return plain(on(hard(w.gu(other.name, top, me.name), 4, 'space'), 'money', 'family'), '구신')
  return null
}

const tti = (b: Branch) => `${BRANCH_KO[b]}(${b}) ${BRANCH_TTI[b]}띠`

export function sajuMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch {
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const sa = sajuChart(a.chart)
  const sb = sajuChart(b.chart)
  const pts: (MatchPoint | null)[] = []
  // 겉궁합: the year animals, what other people see.
  const yk = branchRelation(a.yearBranch, b.yearBranch, true)
  const yw = { combine: 10, trine: 10, same: 2, clash: -10, wonjin: -10, punish: -5, harm: -5, destroy: -3, none: 0 }[yk]
  const ygroup = yk === 'none' ? null : String(GROUP_KO[yk])
  const ytext = w.outer(tti(a.yearBranch), tti(b.yearBranch), ygroup)
  const yplain = (pt: MatchPoint) => say(pt, pw.yearAnimals(animalOf(a.yearBranch, lang), animalOf(b.yearBranch, lang), yk), pw.outerTerm(tti(a.yearBranch), tti(b.yearBranch), ygroup))
  // 겉궁합 is how the pair sits with the families and the world around them.
  if (yw > 0) pts.push(yplain(on(good(ytext, yw), 'family')))
  else if (yw < 0) pts.push(yplain(on(hard(ytext, -yw, BRANCH_TOPIC[yk]), 'family')))
  else pts.push(yplain(note(ytext)))
  // 속궁합: the day pillars, the inner match, as Korean Saju counts them.
  const dayOf = (c: SajuChart) => c.pillars.find((x) => x.key === 'day')!
  const da = dayOf(sa).stem
  const db = dayOf(sb).stem
  const dba = dayOf(sa).branch
  const dbb = dayOf(sb).branch
  const ska = `${STEM_KO[da]}(${da})`
  const skb = `${STEM_KO[db]}(${db})`
  // 속궁합, the inner match: passion for a couple, talking for anyone else.
  const inner: MatchTopic[] = purpose === 'love' ? ['passion', 'talking'] : ['talking']
  if (STEM_COMBINE.has(pairKey(da, db))) pts.push(say(on(good(w.innerStem(ska, skb), byPurpose(purpose, 12, 6)), ...inner), pw.innerStem, pw.innerStemTerm(ska, skb)))
  const dk = branchRelation(dba, dbb, true)
  const dw = { combine: 10, trine: 6, same: 2, clash: -10, wonjin: -8, punish: -5, harm: -4, destroy: -2, none: 0 }[dk] * byPurpose(purpose, 1, 0.5)
  if (dw) {
    const love = purpose === 'love'
    const [x, y] = [`${BRANCH_KO[dba]}(${dba})`, `${BRANCH_KO[dbb]}(${dbb})`]
    const t = w.innerBranch(love, x, y, String(GROUP_KO[dk]))
    pts.push(say(on(dw > 0 ? good(t, dw) : hard(t, -dw, BRANCH_TOPIC[dk]), ...inner), pw.dayBranch(love, dk), pw.innerBranchTerm(x, y, love, String(GROUP_KO[dk]))))
  }
  pts.push(yongsinPoint(a, sa, b, sb, w, pw), yongsinPoint(b, sb, a, sa, w, pw))
  const points = pts.filter((p): p is MatchPoint => !!p)
  return finish({ art: 'saju', name: w.artName.saju, native: '궁합', method: w.method.saju, points, purpose }, w)
}
