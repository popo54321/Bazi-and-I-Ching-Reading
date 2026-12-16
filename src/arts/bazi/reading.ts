// Rule-based Bazi reading built from a computed chart. No network, no AI.
// The rules live here; every word comes from a word set in words.ts.
import type { ChartResult } from '../../chart/engine/chart.ts'
import { BRANCH_INFO, CONTROLS, ELEMENTS, ELEMENT_CN, GENERATES, STEM_INFO, tenGod, type Element, type TenGod } from '../../core/ganzhi/index.ts'
import { STRUCTURE_OF, type StrengthResult } from './strength.ts'
import type { ChartAnalysis } from './analysis.ts'
import type { PillarKey, SimplePillar } from './pillars.ts'
import { assessPillar, yearGanZhi, type FlowAssessment } from './flow.ts'
import type { Reading, ReadingSection } from '../../reading/types.ts'
import { BAZI_WORDS, type BaziWords, type FlowNoteFacts, type PatternFacts, type RelFacts, type StrengthFacts } from './words.ts'
import { pick, type Lang } from '../../i18n/lang.ts'

// Natal interactions are named in Chinese; map them to the calendar's kinds.
const NATAL_KIND: Record<string, string> = {
  天干合: 'stem-combine', 天干沖: 'stem-clash', 六合: 'six-combine', 六沖: 'clash', 六害: 'harm', 六破: 'destruction', 刑: 'punishment',
  自刑: 'self-punishment', 三合: 'three-harmony', 三會: 'directional', 半合: 'half-three-harmony', 三刑: 'full-punishment',
}

/** Takes an interaction's English detail apart into facts, so each language can say it its own way. */
export function relFacts(r: { type?: string; zh: string; detail: string; with?: PillarKey[] }): RelFacts {
  const kind = r.type ?? NATAL_KIND[r.zh] ?? r.zh
  const el = r.detail.match(/\b(Wood|Fire|Earth|Metal|Water)(\/(Wood|Fire|Earth|Metal|Water))?\b/)
  const sub = r.detail.match(/\b(ungrateful|bullying|rude)\b/)
  return {
    kind,
    chars: r.detail.replace(/[^\p{Script=Han}]/gu, ''),
    element: el?.[0],
    sub: sub?.[1],
    outside: !!r.type,
    detail: r.detail,
  }
}

const generatorOf = (e: Element) => ELEMENTS.find((x) => GENERATES[x] === e)!
const controllerOf = (e: Element) => ELEMENTS.find((x) => CONTROLS[x] === e)!

/** The facts behind the strength call, read back from the analysis's result. */
export function strengthFacts(s: StrengthResult, dmEl: Element): StrengthFacts {
  const strongSide = s.label === 'Strong' || s.label === 'Very strong'
  const resource = generatorOf(dmEl)
  const output = GENERATES[dmEl]
  const wealth = CONTROLS[dmEl]
  const influence = controllerOf(dmEl)
  const why: StrengthFacts['why'] = strongSide
    ? s.favourable.length === 2
      ? { kind: 'resource', resource, wealth, output, influence }
      : { kind: 'companion', dmEl, influence, output, wealth }
    : s.favourable[0] === dmEl
      ? { kind: 'wealthDrain', wealth, dmEl, resource }
      : { kind: 'drain', drain: s.unfavourable[0], resource, dmEl }
  return {
    supportPercent: s.supportPercent,
    branch: s.season.branch,
    seasonEl: s.season.element,
    state: s.season.state,
    supports: s.season.supports,
    close: s.supportPercent > 45 && s.supportPercent < 55,
    why,
    extreme: s.label === 'Very strong' || s.label === 'Very weak',
  }
}

/** The facts behind the chart pattern. */
export function patternFacts(a: ChartAnalysis, pillars: SimplePillar[]): PatternFacts | null {
  const g = a.pattern.tenGod
  if (!g) return null
  const month = pillars.find((p) => p.key === 'month')!
  const dm = pillars.find((p) => p.key === 'day')!.stem
  if (g === '比肩' || g === '劫财') return { kind: 'own', branch: month.branch, zh: a.pattern.zh, god: g }
  const hidden = BRANCH_INFO[month.branch].hidden
  if (!a.pattern.revealed) return { kind: 'main', stem: hidden[0], zh: a.pattern.zh, god: g }
  const others = pillars.filter((p) => p.key !== 'day').map((p) => p.stem)
  const stem = hidden.find((h) => others.includes(h) && !['比肩', '劫财'].includes(tenGod(dm, h)))!
  return { kind: 'revealed', stem, branch: month.branch, zh: a.pattern.zh, god: g }
}

/** The facts behind an outside pillar's outlook, for the yearly table. */
export function flowNoteFacts(f: FlowAssessment, s: StrengthResult): FlowNoteFacts {
  const tone = (el: Element) => (s.favourable.includes(el) ? { el, tone: 'good' as const } : s.unfavourable.includes(el) ? { el, tone: 'bad' as const } : null)
  return {
    stem: tone(f.stemElement),
    branch: tone(f.branchElement),
    clashes: f.relations.filter((r) => r.type === 'clash').map((r) => ({ with: r.with, rel: relFacts(r) })),
  }
}

function flowLine(w: BaziWords, label: string, a: FlowAssessment, female: boolean): string {
  return w.luck.flow({
    label,
    stem: a.stem,
    branch: a.branch,
    sEl: STEM_INFO[a.stem].element,
    bEl: BRANCH_INFO[a.branch].element,
    verdict: a.verdict,
    rels: a.relations.map((r) => ({ rel: relFacts(r), with: r.with })),
    themes: [...new Set([a.stemTenGod, a.branchTenGod])].map((g) => w.luck.theme(g, female)),
  })
}

/** The themes of an outside period in everyday words, with a romance note where the detail gives one. */
function plainThemes(w: BaziWords, a: FlowAssessment, female: boolean): { themes: string; tip: string } {
  const gods = [...new Set([a.stemTenGod, a.branchTenGod])]
  const romance = gods.some((g) => (female ? g === '七杀' || g === '正官' : g === '正财'))
  return { themes: w.luck.plainThemes(gods, romance), tip: w.rolePlain[gods[0]].tip }
}

export function baziReading(chart: ChartResult, today = new Date(), lang: Lang = 'en'): Reading {
  const w = pick(BAZI_WORDS, lang)
  const a = chart.analysis
  const dm = chart.dayMaster
  const info = w.dayMaster[dm.stem]
  const s = a.strength
  const simple: SimplePillar[] = chart.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
  const female = chart.input.gender === 'female'
  const sections: ReadingSection[] = []
  const year = today.getFullYear()
  const nature = w.nature(dm.stem)
  const strongSide = s.label === 'Strong' || s.label === 'Very strong'
  const weakSide = s.label === 'Weak' || s.label === 'Very weak'
  const side = strongSide ? 'strong' : weakSide ? 'weak' : 'even'
  const elCn = (e: Element) => `${w.element[e]} ${ELEMENT_CN[e]}`

  // 1. Day Master
  const dayP = chart.pillars.find((p) => p.key === 'day')!
  sections.push({
    id: 'self',
    title: w.self.title,
    native: '日主',
    paragraphs: [
      w.self.p1({ stem: dm.stem, pinyin: STEM_INFO[dm.stem].pinyin, polarity: w.polarity[dm.polarity], element: w.element[dm.element], cn: ELEMENT_CN[dm.element], image: info.image, nature: info.nature }),
      w.self.p2(info.strengths, info.cautions),
      w.self.p3({
        branch: dayP.branch,
        animal: w.animal[dayP.branch],
        stageName: w.lifeStage[dayP.lifeStage] ?? dayP.lifeStage,
        stage: dayP.lifeStage,
        hidden: dayP.hidden.map((h) => `${h.stem} ${w.god(h.tenGod)}`),
      }),
    ],
    plainTitle: w.self.plainTitle,
    plain: [w.self.plain1(nature), w.self.plain2(w.polarityPlain[dm.polarity], nature.gifts), w.stemTip[dm.stem]],
  })

  // 2. Strength and useful elements
  const excess = a.elements.filter((e) => e.percent >= 30).map((e) => e.key)
  const missing = a.elements.filter((e) => e.points === 0).map((e) => e.key)
  sections.push({
    id: 'balance',
    title: w.balance.title,
    native: '旺衰 · 用神',
    paragraphs: [
      w.balance.p1({ label: s.label, pct: s.supportPercent, branch: s.season.branch, element: w.element[dm.element], state: s.season.state }),
      ...w.reasoning(strengthFacts(s, dm.element)),
      w.balance.useful(s.favourable.map(elCn), s.unfavourable.map(elCn)),
      w.balance.mix({ mix: a.elements.map((e) => ({ e: e.key, pct: e.percent })), excess, missing }),
    ],
    plainTitle: w.balance.plainTitle,
    plain: [w.balance.plain1(side, s.season.supports), w.balance.plain2(s.favourable.slice(0, 2), s.unfavourable[0]), w.balance.plain3(side, missing)],
  })

  // 3. Pattern
  const pf = patternFacts(a, simple)
  sections.push({
    id: 'pattern',
    title: w.pattern.title,
    native: a.pattern.zh,
    paragraphs: [w.pattern.p1(w.patternName(a.pattern.tenGod, a.pattern.en), pf ? w.patternDetail(pf) : a.pattern.detail), a.pattern.tenGod ? w.patternText[a.pattern.tenGod] : ''].filter(Boolean),
    plainTitle: w.pattern.plainTitle,
    plain: a.pattern.tenGod ? [w.patternPlain[a.pattern.tenGod].join(' ')] : [w.pattern.plainNone],
  })

  // 4. Ten Gods profile
  const ranked = [...a.tenGods].sort((x, y) => y.percent - x.percent)
  const top = ranked.filter((g) => g.percent >= 10).slice(0, 4)
  const absentStructures = a.structures.filter((x) => x.points === 0).map((x) => x.key)
  sections.push({
    id: 'tengods',
    title: w.tenGods.title,
    native: '十神',
    paragraphs: [w.tenGods.intro, ...(absentStructures.length ? [w.tenGods.absent(absentStructures)] : [])],
    bullets: top.map((g) => w.tenGods.bullet(g.key, g.percent)),
    plainTitle: w.tenGods.plainTitle,
    plain: [
      ...(top.length ? top : ranked).slice(0, 2).map((g) => w.rolePlain[g.key].trait),
      ...(absentStructures.length ? [absentStructures.slice(0, 2).map((k) => w.missingRole[k]).join(' ')] : []),
    ],
  })

  // 5. Career and wealth
  const struct = (k: string) => a.structures.find((x) => x.key === k)?.percent ?? 0
  const workEls = s.favourable.slice(0, 2)
  const strongWork = (['Influence', 'Output', 'Wealth', 'Resource', 'Companion'] as const).filter((k) => struct(k) >= ({ Influence: 20, Output: 20, Wealth: 20, Resource: 25, Companion: 30 } as const)[k])
  const wealthUseful = s.favourable.includes(CONTROLS[dm.element])
  sections.push({
    id: 'career',
    title: w.career.title,
    native: '事業 · 財運',
    paragraphs: [...strongWork.map((k) => w.career.line[k]), w.career.industries(workEls), w.career.money(dm.element, CONTROLS[dm.element], wealthUseful)].filter(Boolean),
    plainTitle: w.career.plainTitle,
    plain: [strongWork.length ? w.career.plainWork(strongWork.slice(0, 2)) : w.career.plainNone, w.career.plainFields(workEls[0], workEls[1]), w.career.plainMoney(wealthUseful)],
  })

  // 6. Relationships
  const spouseGods: TenGod[] = female ? ['正官', '七杀'] : ['正财', '偏财']
  const spousePct = a.tenGods.filter((g) => spouseGods.includes(g.key)).reduce((t, g) => t + g.percent, 0)
  const loveStars = a.stars.filter((x) => ['桃花', '紅艷', '紅鸞', '天喜', '孤鸞', '孤辰', '寡宿', '陰差陽錯', '金輿'].includes(x.zh))
  const dayRels = a.interactions.filter((r) => r.pillars.includes('day'))
  const palaceEl = BRANCH_INFO[dayP.branch].element
  const palaceTone = s.favourable.includes(palaceEl) ? 'good' : s.unfavourable.includes(palaceEl) ? 'bad' : 'none'
  const dayTension = dayRels.some((r) => r.tone === 'tension')
  sections.push({
    id: 'love',
    title: w.love.title,
    native: '婚姻 · 感情',
    paragraphs: [
      w.love.spouse(spouseGods, spousePct),
      w.love.palace({ branch: dayP.branch, animal: w.animal[dayP.branch], element: w.element[palaceEl], tone: palaceTone }),
      dayRels.length ? w.love.dayRels(dayRels.map((r) => `${w.relName(r.zh, r.en)} ${r.zh} (${w.relDetail(relFacts(r))})`), dayTension) : '',
    ].filter(Boolean),
    bullets: loveStars.map((x) => w.love.star({ zh: x.zh, pillar: x.pillar })),
    plainTitle: w.love.plainTitle,
    plain: [
      w.love.plainSpouse(spousePct),
      [w.love.plainPalace(palaceTone), dayRels.length ? w.love.plainHome(dayTension) : ''].filter(Boolean).join(' '),
      [
        loveStars.some((x) => ['桃花', '紅艷', '紅鸞', '天喜', '金輿'].includes(x.zh)) ? w.love.plainCharm : '',
        loveStars.some((x) => ['孤辰', '寡宿', '孤鸞', '陰差陽錯'].includes(x.zh)) ? w.love.plainSpace : '',
      ].filter(Boolean).join(' '),
    ].filter(Boolean),
  })

  // 7. Health
  const weakEl = a.elements.filter((e) => e.percent < 8).map((e) => e.key)
  const strongEl = a.elements.filter((e) => e.percent >= 30).map((e) => e.key)
  sections.push({
    id: 'health',
    title: w.health.title,
    native: '健康',
    paragraphs: [w.health.intro, ...strongEl.map((e) => w.health.strong(e, CONTROLS[e])), ...weakEl.map((e) => w.health.weak(e))],
    plainTitle: w.health.plainTitle,
    plain: [
      ...(strongEl.length ? [w.health.plainStrong(strongEl)] : []),
      ...(weakEl.length ? [w.health.plainWeak(weakEl)] : []),
      ...(strongEl.length || weakEl.length ? [] : [w.health.plainEven]),
      w.health.plainNote,
    ],
  })

  // 8. Family and life stages
  const supportive = chart.pillars.filter((p) => s.favourable.includes(p.stemElement)).map((p) => p.key)
  const demanding = chart.pillars.filter((p) => s.unfavourable.includes(p.stemElement)).map((p) => p.key)
  sections.push({
    id: 'family',
    title: w.family.title,
    native: '六親 · 宮位',
    paragraphs: [w.family.intro],
    bullets: chart.pillars.map((p) =>
      w.family.bullet({
        key: p.key,
        stem: p.stem,
        branch: p.branch,
        god: p.stemTenGod ?? p.hidden[0].tenGod,
        fromBranch: !p.stemTenGod,
        tone: s.favourable.includes(p.stemElement) ? 'supportive' : s.unfavourable.includes(p.stemElement) ? 'demanding' : 'neutral',
      }),
    ),
    plainTitle: w.family.plainTitle,
    plain: [w.family.plainSplit(chart.pillars.map((p) => p.key)), w.family.plainSupportive(supportive), w.family.plainDemanding(demanding)],
  })

  // 9. Stars
  const caution = new Set(['羊刃', '劫煞', '亡神', '災煞', '天羅地網', '十惡大敗', '孤辰', '寡宿', '孤鸞', '陰差陽錯'])
  const good = a.stars.filter((x) => !caution.has(x.zh))
  const bad = a.stars.filter((x) => caution.has(x.zh))
  const starPhrase = (x: { zh: string; meaning: string }) => w.starPhrase(x.zh, x.meaning)
  const goodPhrases = [...new Set(good.map(starPhrase))].slice(0, 2)
  const badPhrases = [...new Set(bad.map(starPhrase))].slice(0, 2)
  const voidAreas = [...new Set(a.kongWang.hits.map((h) => w.areaShort[h.pillar]))]
  sections.push({
    id: 'stars',
    title: w.stars.title,
    native: '神煞',
    paragraphs: [w.stars.count(good.length, bad.length), a.kongWang.hits.length ? w.stars.void(a.kongWang.hits) : w.stars.noVoid(a.kongWang.byDay.join(''))],
    bullets: [...good, ...bad].map((x) => w.stars.bullet({ zh: x.zh, pillar: x.pillar, branch: x.branch })),
    plainTitle: w.stars.plainTitle,
    plain: [
      w.stars.plainCount(good.length, bad.length, goodPhrases),
      ...(badPhrases.length ? [w.stars.plainWatch(badPhrases)] : []),
      ...(voidAreas.length ? [w.stars.plainVoid(voidAreas)] : []),
    ],
  })

  // 10. Interactions
  const areasOf = (r: (typeof a.interactions)[number]) => {
    const order: PillarKey[] = ['year', 'month', 'day', 'hour']
    return w.interactions.areas(order.filter((k) => r.pillars.includes(k)))
  }
  const harmonyAreas = [...new Set(a.interactions.filter((r) => r.tone === 'harmony').map(areasOf))].slice(0, 2)
  const tensionAreas = [...new Set(a.interactions.filter((r) => r.tone === 'tension').map(areasOf))].slice(0, 2)
  if (a.interactions.length)
    sections.push({
      id: 'interactions',
      title: w.interactions.title,
      native: '刑沖合害',
      paragraphs: [w.interactions.intro],
      bullets: a.interactions.map((r) => w.interactions.bullet({ zh: r.zh, en: w.relName(r.zh, r.en), pillars: r.pillars, rel: relFacts(r), tone: r.tone })),
      plainTitle: w.interactions.plainTitle,
      plain: [
        ...(harmonyAreas.length ? [w.interactions.plainHarmony(harmonyAreas[0], harmonyAreas[1])] : []),
        ...(tensionAreas.length ? [w.interactions.plainTension(tensionAreas[0], tensionAreas[1])] : []),
        harmonyAreas.length && tensionAreas.length ? w.interactions.plainBoth : tensionAreas.length ? w.interactions.plainTensionOnly : w.interactions.plainHarmonyOnly,
      ],
    })

  // 11. Luck pillars
  const cur = chart.luck.pillars.find((l) => year >= l.startYear && year <= l.endYear)
  const next = cur ? chart.luck.pillars.find((l) => l.index === cur.index + 1) : chart.luck.pillars[0]
  const lines: string[] = [w.luck.run(chart.luck.forward, chart.luck.startDate.year)]
  if (cur) lines.push(flowLine(w, w.luck.now(cur.startYear, cur.endYear), assessPillar(cur.stem, cur.branch, simple, s), female))
  if (next) lines.push(flowLine(w, w.luck.next(next.startYear, next.endYear), assessPillar(next.stem, next.branch, simple, s), female))
  const all = chart.luck.pillars.map((l) => ({ l, f: assessPillar(l.stem, l.branch, simple, s) }))
  const best = all.filter((x) => x.f.verdict === 'favourable').map((x) => w.luck.range(x.l.startYear, x.l.endYear, `${x.l.stem}${x.l.branch}`))
  const bestPlain = all.filter((x) => x.f.verdict === 'favourable').slice(0, 4).map((x) => w.luck.range(x.l.startYear, x.l.endYear))
  sections.push({
    id: 'luck',
    title: w.luck.title,
    native: '大運',
    tone: cur ? assessPillar(cur.stem, cur.branch, simple, s).verdict : undefined,
    paragraphs: lines,
    bullets: best.length ? [w.luck.best(best)] : undefined,
    plainTitle: w.luck.plainTitle,
    plain: [
      ...(cur
        ? (() => {
            const f = assessPillar(cur.stem, cur.branch, simple, s)
            return [w.luck.plainNow({ start: cur.startYear, end: cur.endYear, verdict: f.verdict, themes: plainThemes(w, f, female).themes })]
          })()
        : []),
      ...(next
        ? (() => {
            const f = assessPillar(next.stem, next.branch, simple, s)
            return [w.luck.plainNext({ first: !cur, start: next.startYear, verdict: f.verdict, themes: plainThemes(w, f, female).themes })]
          })()
        : []),
      bestPlain.length ? w.luck.plainBest(bestPlain) : w.luck.plainNone,
    ],
  })

  // 12. Years ahead
  const yrs = [year, year + 1, year + 2].map((y) => ({ y, ...yearGanZhi(y) }))
  sections.push({
    id: 'years',
    title: w.years.title,
    native: '流年',
    paragraphs: yrs.map((x) => flowLine(w, w.years.label(x.y), assessPillar(x.stem, x.branch, simple, s), female)),
    plainTitle: w.years.plainTitle,
    plain: yrs.map((x) => {
      const f = assessPillar(x.stem, x.branch, simple, s)
      const t = plainThemes(w, f, female)
      return w.years.plain({ y: x.y, verdict: f.verdict, themes: t.themes, tip: t.tip })
    }),
  })

  // 13. Practical advice
  const fav = s.favourable
  const g = a.mingGua
  sections.push({
    id: 'advice',
    title: w.advice.title,
    native: '開運',
    paragraphs: [w.advice.intro],
    bullets: [
      w.advice.colours(fav),
      w.advice.directions(fav, g ? { number: g.number, trigram: g.trigram, group: g.group, best: g.bestDirection } : undefined),
      w.advice.numbers(fav),
      w.advice.habits(fav),
      w.advice.avoid(s.unfavourable),
      w.advice.people(fav),
    ],
    plainTitle: w.advice.plainTitle,
    plain: [w.advice.plainColours(fav.slice(0, 2), s.unfavourable[0]), w.advice.plainHabits(fav), w.advice.plainLucky(fav.slice(0, 2))],
  })

  if (chart.palaces.length)
    sections.push({
      id: 'palaces',
      title: w.palaces.title,
      native: '胎元 · 命宮',
      paragraphs: [w.palaces.intro],
      bullets: chart.palaces.map((p) => w.palaces.bullet({ zh: p.zh, en: w.palaceName(p.zh, p.en), pillar: p.pillar, naYin: p.naYin, meaning: w.palaceMeaning(p.zh, p.meaning) })),
      plainTitle: w.palaces.plainTitle,
      plain: (() => {
        const elOf = (p: (typeof chart.palaces)[number]) => STEM_INFO[p.pillar[0] as keyof typeof STEM_INFO]?.element
        const good = chart.palaces.filter((p) => s.favourable.includes(elOf(p))).map((p) => w.palacePhrase(p.zh, p.meaning))
        const care = chart.palaces.filter((p) => s.unfavourable.includes(elOf(p))).map((p) => w.palacePhrase(p.zh, p.meaning))
        return [
          w.palaces.plainIntro(chart.palaces.slice(0, 2).map((p) => w.palacePhrase(p.zh, p.en))),
          ...(good.length ? [w.palaces.plainGood(good)] : []),
          ...(care.length ? [w.palaces.plainCare(care)] : []),
        ]
      })(),
    })

  const headline = w.headline({ stem: dm.stem, element: dm.element, label: s.label, pattern: w.patternName(a.pattern.tenGod, a.pattern.en), fav })
  const plainHeadline = w.plainHeadline(nature, fav.slice(0, 2))
  return { system: 'bazi', headline, plainHeadline, sections }
}

export const STRUCTURE_OF_GOD = STRUCTURE_OF
export type { Element }
