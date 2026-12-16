// Rule-based Korean Saju reading, with Korean terms glossed. The rules live here;
// every word comes from the word set in words.ts (English) or words.th.ts (Thai).
import { pick, type Lang } from '../../i18n/lang.ts'
import type { Reading, ReadingSection } from '../../reading/types.ts'
import { STRUCTURE_OF, type Structure } from '../bazi/strength.ts'
import type { PillarKey } from '../bazi/pillars.ts'
import { BRANCH_INFO, STEM_INFO, tenGod, type Branch, type Element, type Stem, type TenGod } from '../../core/ganzhi/index.ts'
import { dayNumber, termsAround } from './almanac.ts'
import { BRANCH_TTI, JIJANGGAN, TEN_GOD_KO, STAGE_KO, charKo, elKo, godKo, gzKo } from './korean.ts'
import { PILLAR_KO, type SajuChart } from './chart.ts'
import { seun, type SeunYear } from './daeun.ts'
import { SHINSAL12_HANJA, type ShinsalHit } from './sinsal.ts'
import { SPECIAL_ORDER } from './plainTexts.ts'
import { VERDICT_KO } from './texts.ts'
import { SAJU_WORDS, type PatternFacts, type Season, type StrengthFacts, type SajuWords, type YongsinFacts } from './words.ts'

const STRUCTURES: Structure[] = ['Companion', 'Output', 'Wealth', 'Influence', 'Resource']
const mainQi = (b: Branch): Stem => JIJANGGAN[b][JIJANGGAN[b].length - 1].stem
/** The saju year (from 입춘 in Korean time) that a moment falls in. */
export function sajuYearOf(d: Date): number {
  const y = d.getUTCFullYear()
  const ipchun = termsAround(y).find((t) => t.hanja === '立春' && t.day >= dayNumber(y, 1, 1))
  return ipchun && d.getTime() < ipchun.utcMs ? y - 1 : y
}

export function shinsalLine(h: ShinsalHit, lang: Lang = 'en'): string {
  const w = pick(SAJU_WORDS, lang)
  return w.shinsalLine(h, w.list(h.pillars.map(w.pillar)))
}

export function seunLine(y: SeunYear, gender: string, lang: Lang = 'en'): string {
  return pick(SAJU_WORDS, lang).seunLine(y, gender)
}

const seasonOf = (month: Branch): Season =>
  ['巳', '午', '未'].includes(month) ? 'hot' : ['亥', '子', '丑'].includes(month) ? 'cold' : ['寅', '卯', '辰'].includes(month) ? 'spring' : 'autumn'

export function sajuReading(c: SajuChart, today: Date = new Date(), lang: Lang = 'en'): Reading {
  const w = pick(SAJU_WORDS, lang)
  const list = w.list
  const pk = w.pillar
  const sections: ReadingSection[] = []
  const dm = c.dm
  const dmInfo = STEM_INFO[dm]
  const il = w.ilgan[dm]
  const dmText = w.dayMaster[dm]
  const day = c.pillars.find((p) => p.key === 'day')!
  const month = c.pillars.find((p) => p.key === 'month')!
  const year = c.pillars.find((p) => p.key === 'year')!
  const y = c.yongsin
  const groups = Object.fromEntries(c.groups.map((g) => [g.key, g.percent])) as Record<Structure, number>
  const sorted = [...STRUCTURES].sort((a, b) => groups[b] - groups[a])
  const heavy = sorted.filter((g) => groups[g] >= 30)
  const absent = STRUCTURES.filter((g) => groups[g] === 0)
  const male = c.gender === 'male'
  const sp = w.stemPlain[dm]
  const strong = c.strength.ko === '신강' || c.strength.ko === '극신강'
  const weak = c.strength.ko === '신약' || c.strength.ko === '극신약'

  // 1. The eight characters
  sections.push({
    id: 'pillars',
    title: w.pillars.title,
    native: '사주팔자 四柱八字',
    paragraphs: [
      w.pillars.p1(list(c.pillars.map((p) => `${PILLAR_KO[p.key].ko} ${gzKo(p.stem, p.branch)}`))),
      w.pillars.p2({ char: charKo(dm), ko: il.ko, yang: dmInfo.polarity === 'Yang', el: dmInfo.element, image: il.image, nature: dmText.nature }),
      w.pillars.p3({ branch: year.branch, tti: BRANCH_TTI[year.branch] }),
    ],
    plainTitle: w.pillars.plainTitle,
    plain: [
      w.pillars.plain1(sp.image, dmText.nature),
      w.pillars.plain2(year.branch),
      ...(c.pillars.some((p) => p.key === 'hour') ? [] : [w.pillars.noTime]),
    ],
  })

  // 2. Character
  const pat = c.base.analysis.pattern
  const patStem = pat.revealed
    ? BRANCH_INFO[month.branch].hidden.find((h) => tenGod(dm, h) === pat.tenGod) ?? BRANCH_INFO[month.branch].hidden[0]
    : BRANCH_INFO[month.branch].hidden[0]
  const patFacts: PatternFacts = { god: pat.tenGod, own: pat.tenGod === '比肩' || pat.tenGod === '劫财', revealed: pat.revealed, stem: patStem, monthBranch: month.branch }
  sections.push({
    id: 'character',
    title: w.character.title,
    native: '성격 性格',
    paragraphs: [
      w.character.strengths(dmText.strengths, dmText.cautions),
      w.character.stage({ gz: gzKo(day.stem, day.branch), stage: day.stage, text: w.stageText[day.stage] }),
      w.character.groups({ first: sorted[0], firstPct: groups[sorted[0]], second: sorted[1], secondPct: groups[sorted[1]] }),
      ...heavy.slice(1).map((g) => w.sentence(w.groupText[g].heavy)),
      ...(absent.length ? [w.sentence(list(absent.map((g) => w.groupText[g].none)))] : []),
      w.character.pattern(pat, patFacts),
    ],
    tone: 'favourable',
    plainTitle: w.character.plainTitle,
    plain: [
      w.character.plainBest(dmText.strengths, sp.watch),
      `${w.groupPlain[sorted[0]].heavy}${absent.length ? ` ${w.groupPlain[absent[0]].none}` : ''}`,
      w.stagePlain[day.stage],
    ],
  })

  // 3. Balance
  const byPercent = [...c.elements].sort((a, b) => b.percent - a.percent)
  const monthMain = mainQi(month.branch)
  const dayMain = mainQi(day.branch)
  const strengthFacts: StrengthFacts = {
    monthBranch: month.branch,
    monthMain,
    monthGroup: STRUCTURE_OF[tenGod(dm, monthMain)],
    dayBranch: day.branch,
    dayMain,
    dayGroup: STRUCTURE_OF[tenGod(dm, dayMain)],
    deukryeong: c.strength.deukryeong,
    deukji: c.strength.deukji,
    deuksi: c.strength.deuksi,
    deukse: c.strength.deukse,
    yes: [c.strength.deukryeong, c.strength.deukji, c.strength.deukse.yes].filter(Boolean).length,
    percent: c.strength.supportPercent,
    ko: c.strength.ko,
    hanja: c.strength.hanja,
  }
  sections.push({
    id: 'balance',
    title: w.balance.title,
    native: '오행 · 신강신약',
    paragraphs: [
      w.balance.elements(c.elements),
      w.balance.testsIntro,
      ...w.balance.tests(c.strength.reasoning, strengthFacts),
      ...(c.saryeong
        ? [
            w.balance.saryeong({
              day: c.saryeong.day,
              term: c.saryeong.term,
              role: c.saryeong.role,
              stem: charKo(c.saryeong.stem),
              branch: charKo(month.branch),
              god: godKo(month.hidden.find((h) => h.stem === c.saryeong!.stem)!.god),
            }),
          ]
        : []),
    ],
    plainTitle: w.balance.plainTitle,
    plain: [
      strong ? w.balance.plainStrong(c.strength.ko === '극신강') : weak ? w.balance.plainWeak(c.strength.ko === '극신약') : w.balance.plainBalanced,
      w.balance.plainMix(byPercent[0].element, byPercent[4].element),
    ],
  })

  // 4. Yongsin
  const johuEl = STEM_INFO[y.johu[0]].element
  const ast = c.base.analysis.strength
  const yStrong = ast.label === 'Strong' || ast.label === 'Very strong'
  const dmEl = dmInfo.element
  const yFacts: YongsinFacts = {
    strong: yStrong,
    favourable: ast.favourable,
    unfavourable: ast.unfavourable,
    eokbuCase: yStrong ? (ast.favourable[0] === STEM_INFO_CONTROLS[dmEl] ? 'resource' : 'companion') : ast.favourable[0] === dmEl ? 'wealth' : 'drain',
    extreme: ast.label === 'Very strong' || ast.label === 'Very weak',
    season: seasonOf(month.branch),
    dm,
    month: month.branch,
    johuEl,
    agree: y.eokbu === johuEl ? 'same' : y.johu.some((x) => STEM_INFO[x].element === y.eokbu) ? 'list' : 'differ',
    percent: c.strength.supportPercent,
  }
  sections.push({
    id: 'yongsin',
    title: w.yongsin.title,
    native: '용신 用神',
    paragraphs: [w.yongsin.intro, w.yongsin.eokbu(y, yFacts), w.yongsin.johu(y, yFacts), ...w.yongsin.reasoning(y, yFacts), w.yongsin.summary(y)],
    tone: 'favourable',
    plainTitle: w.yongsin.plainTitle,
    plain: [w.yongsin.plain1(y.yongsin, y.huisin), w.yongsin.plain2(w.elementLuck[y.yongsin].habit), w.yongsin.plain3(y.gisin)],
  })

  // 5. Relations
  if (c.relations.length) {
    sections.push({
      id: 'relations',
      title: w.relations.title,
      native: '합충형파해',
      paragraphs: [w.relations.intro],
      bullets: c.relations.map((r) => w.relations.bullet(r, list(r.pillars.map(pk)))),
      tone: c.relations.some((r) => r.tone === 'tension') ? 'mixed' : 'favourable',
      plainTitle: w.relations.plainTitle,
      plain: relationsPlain(c.relations, w),
    })
  }

  // 6. Shinsal
  const s12 = c.pillars.map((p) => w.shinsal.twelve({ pillar: pk(p.key), char: charKo(p.branch), byYear: p.byYear, byDay: p.byDay }))
  const gm = c.gongmang
  sections.push({
    id: 'shinsal',
    title: w.shinsal.title,
    native: '신살 神殺',
    paragraphs: [
      w.shinsal.intro(charKo(year.branch), charKo(day.branch)),
      ...c.pillars
        .filter((p) => ['연살', '역마살', '화개살', '장성살', '반안살', '겁살', '망신살'].includes(p.byYear) || ['연살', '역마살', '화개살'].includes(p.byDay))
        .map((p) => {
          const names = [...new Set([p.byYear, p.byDay])]
          return w.shinsal.carries(pk(p.key), names.map((n) => `${n} (${SHINSAL12_HANJA[n]})`), names.map((n) => w.shinsal12Text[n]))
        }),
      w.shinsal.gongmang({
        byDay: [charKo(gm.byDay[0]), charKo(gm.byDay[1])],
        byYear: [charKo(gm.byYear[0]), charKo(gm.byYear[1])],
        hits: gm.hits.map((h) => ({ pillar: pk(h.pillar), char: charKo(h.branch), by: h.by })),
      }),
    ],
    bullets: [...c.shinsal.map((h) => shinsalLine(h, lang)), ...s12],
    plainTitle: w.shinsal.plainTitle,
    plain: signsPlain(c, w),
  })

  // 7. Work
  const officerish = groups.Influence + groups.Resource
  const gwanin = officerish >= 45 && groups.Influence >= 10 && groups.Resource >= 10
  const siksang = groups.Output + groups.Wealth >= 45
  sections.push({
    id: 'work',
    title: w.work.title,
    native: '직업 · 적성',
    paragraphs: [w.work.lead(sorted[0], sorted[1]), w.work.fields(y.yongsin, y.huisin), gwanin ? w.work.gwanin : siksang ? w.work.siksang : w.work.noPath],
    plainTitle: w.work.plainTitle,
    plain: [w.work.plain1(sorted[0]), w.work.plainFields(y.yongsin), gwanin ? w.work.plainGwanin : siksang ? w.work.plainSiksang : w.work.plainNoPath(sorted[0], sorted[1])],
  })

  // 8. Money
  const wealthGod: TenGod[] = ['偏财', '正财']
  const wealthAt = c.pillars.filter((p) => (p.stemGod && wealthGod.includes(p.stemGod)) || wealthGod.includes(p.branchGod)).map((p) => pk(p.key))
  const wealthEl = STEM_INFO_CONTROLS[dmInfo.element]
  sections.push({
    id: 'money',
    title: w.money.title,
    native: '재물운 財物運',
    paragraphs: [
      w.money.p1({ el: wealthEl, pct: groups.Wealth, at: wealthAt }),
      groups.Wealth >= 25 && weak ? w.money.jaeda : groups.Wealth < 10 ? w.money.thin(sorted[0], wealthEl) : w.sentence(w.groupText[sorted[0]].money),
      groups.Companion >= 30 ? w.sentence(w.groupText.Companion.money) : w.money.saving,
    ],
    plainTitle: w.money.plainTitle,
    plain: [
      groups.Wealth >= 25 && weak ? w.money.plainJaeda : groups.Wealth < 10 ? w.money.plainThin(sorted[0]) : w.groupPlain[sorted[0]].money,
      groups.Companion >= 30 ? w.groupPlain.Companion.money : w.money.plainSaving,
    ],
  })

  // 9. Love and marriage
  const spouseStarGods: TenGod[] = male ? ['正财', '偏财'] : ['正官', '七杀']
  const spouseStarAt = c.pillars.filter((p) => (p.stemGod && spouseStarGods.includes(p.stemGod)) || p.hidden.some((h) => spouseStarGods.includes(h.god)))
  const close = spouseStarAt.some((p) => p.key === 'day' || p.key === 'month')
  const dayRel = c.relations.filter((r) => r.pillars.includes('day'))
  const dayTension = dayRel.some((r) => r.tone === 'tension')
  const peach = c.pillars.some((p) => p.byYear === '연살' || p.byDay === '연살') || c.shinsal.some((s) => s.ko === '홍염살')
  sections.push({
    id: 'love',
    title: w.love.title,
    native: '연애 · 결혼 · 배우자궁',
    paragraphs: [
      w.love.p1({ char: charKo(day.branch), god: day.branchGod }),
      w.love.p2({ male, at: spouseStarAt.map((p) => pk(p.key)), close }),
      dayRel.length ? w.love.dayRel(dayRel.map((r) => `${r.ko} (${w.relDetail(r)})`), dayTension) : w.love.noDayRel,
      peach ? w.love.peach : w.love.noPeach,
    ],
    plainTitle: w.love.plainTitle,
    plain: [
      w.love.plain1({ god: day.branchGod, close, none: !spouseStarAt.length }),
      dayRel.length ? (dayTension ? w.love.plainFriction : w.love.plainHarmony) : w.love.plainSettled,
      peach ? w.love.plainCharm : w.love.plainTrust,
    ],
  })

  // 10. Health
  const excess = c.elements.filter((e) => e.percent >= 30).map((e) => e.element)
  const lack = c.elements.filter((e) => e.percent < 8).map((e) => e.element)
  sections.push({
    id: 'health',
    title: w.health.title,
    native: '건강 健康',
    paragraphs: [
      w.health.intro,
      ...(excess.length ? [w.health.excess(excess)] : []),
      ...(lack.length ? [w.health.lack(lack)] : []),
      w.health.gisin(y.gisin),
    ],
    plainTitle: w.health.plainTitle,
    plain: [w.health.plain1(excess), ...(lack.length ? [w.health.plain2(lack)] : []), w.health.plain3],
  })

  // 11. Daeun
  const yNow = sajuYearOf(today)
  const d = c.daeun
  const current = d.pillars.find((p) => p.startYear <= yNow && yNow <= p.endYear)
  sections.push({
    id: 'daeun',
    title: w.daeun.title,
    native: '대운 大運',
    paragraphs: [
      w.daeun.p1({ forward: d.forward, gender: c.gender, yang: STEM_INFO[year.stem].polarity === 'Yang', yearStem: charKo(year.stem), daeunsu: d.daeunsu, start: d.startDate }),
      w.daeun.ages,
      ...(current ? [w.daeun.current({ gz: gzKo(current.stem, current.branch), start: current.startYear, end: current.endYear, verdict: current.verdict })] : []),
    ],
    bullets: d.pillars.map((p) => w.daeun.bullet(p, c.gender)),
    tone: current?.verdict,
    plainTitle: w.daeun.plainTitle,
    plain: chaptersPlain(d.pillars, yNow, w),
  })

  // 12. This year and next
  const years = seun(c, yNow, 6)
  const sam = c.samjaeBranches
  for (const i of [0, 1] as const) {
    const s = years[i]
    const brings = STEM_INFO[s.stem].element === y.yongsin || BRANCH_INFO[s.branch].element === y.yongsin ? 'yong' : STEM_INFO[s.stem].element === y.gisin || BRANCH_INFO[s.branch].element === y.gisin ? 'gi' : null
    sections.push({
      id: i === 0 ? 'year' : 'nextyear',
      title: w.year.title(i === 0, s.year),
      native: `${s.year} 세운 ${gzKo(s.stem, s.branch)}`,
      tone: s.verdict,
      paragraphs: [
        w.year.p1(s, c.gender),
        w.year.p2(s),
        w.year.p3(w.flowRels(s.relations, s.links)),
        w.year.p4({ brings, y, verdict: s.verdict }),
        ...(s.samjae ? [w.year.samjae(s.samjae)] : []),
      ],
      plainTitle: w.year.plainTitle(i === 0, s.year),
      plain: [w.year.plain1(s), w.year.plain2(s.verdict, brings), ...(s.samjae ? [w.year.plainSamjae] : [])],
    })
  }
  sections.push({
    id: 'years',
    title: w.years.title,
    native: '세운 歲運 · 삼재 三災',
    paragraphs: [
      w.years.p1({ tti: BRANCH_TTI[year.branch], branch: year.branch, sam: sam.map((b) => ({ tti: BRANCH_TTI[b], branch: b })) }),
      w.years.p2(nextSamjae(c, yNow)),
    ],
    bullets: years.map((x) => seunLine(x, c.gender, lang)),
    plainTitle: w.years.plainTitle,
    plain: yearsPlain(years, nextSamjae(c, yNow), w),
  })

  // 13. Advice
  const yl = w.elementLuck[y.yongsin]
  const hl = w.elementLuck[y.huisin]
  const gl = w.elementLuck[y.gisin]
  const gwimun = c.shinsal.some((s) => s.ko === '귀문관살')
  const yeokma = c.pillars.some((p) => p.byYear === '역마살' || p.byDay === '역마살')
  sections.push({
    id: 'advice',
    title: w.advice.title,
    native: '개운법 開運法',
    paragraphs: [
      w.advice.elements(y.yongsin, y.huisin),
      w.advice.colours(yl, hl, gl),
      w.advice.directions(yl, hl),
      w.advice.habits(yl.habit),
      ...(gwimun ? [w.advice.gwimun] : []),
      ...(yeokma ? [w.advice.yeokma] : []),
      w.advice.moving,
    ],
    plainTitle: w.advice.plainTitle,
    plain: [w.advice.plainColours(yl, hl, gl), w.advice.plainSeason(yl), ...(gwimun ? [w.advice.plainGwimun] : yeokma ? [w.advice.plainYeokma] : [])],
  })

  const headline = w.headline({
    dayGz: gzKo(dm, day.branch),
    strength: c.strength.ko,
    yong: y.yongsin,
    current: current ? gzKo(current.stem, current.branch) : null,
    year: years[0].year,
    verdict: years[0].verdict,
  })
  const plainHeadline = w.plainHeadline({ image: sp.image, trait: sp.trait, core: strong ? 'strong' : weak ? 'weak' : 'balanced', gist: w.elementPlain[y.yongsin].gist })
  return { system: 'saju', headline, plainHeadline, sections }
}

/** Plain words for the bonds and tensions between parts of life. */
function relationsPlain(rels: SajuChart['relations'], w: SajuWords): string[] {
  const out: string[] = []
  const tense = rels.filter((r) => r.tone === 'tension')
  const kind = (ko: string) => (w.tensionPlain[ko] ? ko : '')
  if (tense.length) {
    const count = new Map<PillarKey, number>()
    for (const r of tense) for (const k of new Set(r.pillars)) count.set(k, (count.get(k) ?? 0) + 1)
    const [hub, n] = [...count.entries()].sort((a, b) => b[1] - a[1])[0]
    const others = [...new Set(tense.flatMap((r) => r.pillars))].filter((k) => k !== hub)
    const effects = [...new Set(tense.map((r) => kind(r.ko)).filter(Boolean).map((k) => w.tensionPlain[k]))].slice(0, 3)
    const pairs = [...new Set(tense.map((r) => [...new Set(r.pillars)].sort().join('|')))]
    out.push(n >= 2 && pairs.length >= 2 ? w.relations.hub(hub, others) : w.relations.some([hub, ...others]))
    if (effects.length) out.push(w.relations.effects(effects))
  }
  const warm = rels.filter((r) => r.tone !== 'tension')
  if (warm.length) {
    const ks = [...new Set(warm.flatMap((r) => r.pillars))]
    out.push(ks.length >= 4 ? w.relations.warmAll : ks.length >= 2 ? w.relations.warmSome(ks) : w.relations.warmOne(ks[0]))
  }
  return out
}

/** Plain words for the special signs and empty spots in a chart. */
function signsPlain(c: SajuChart, w: SajuWords): string[] {
  const found = SPECIAL_ORDER.filter((ko) => c.shinsal.some((s) => s.ko === ko))
  const twelve = Object.keys(w.twelvePlain).filter((n) => c.pillars.some((p) => p.byYear === n || p.byDay === n))
  const out: string[] = []
  if (found.length) out.push(found.slice(0, 2).map((k) => w.specialPlain[k]).join(' '))
  if (found.length > 2) out.push(found.slice(2, 4).map((k) => w.specialPlain[k]).join(' '))
  const extra = twelve.slice(0, 2).map((n) => w.twelvePlain[n])
  const hits = [...new Set(c.gongmang.hits.map((h) => h.pillar))]
  if (hits.length) extra.push(w.shinsal.plainEmpty(hits))
  if (extra.length) out.push(extra.slice(0, 3).join(' '))
  if (!out.length) out.push(w.shinsal.plainNone)
  return out.slice(0, 3)
}

/** Plain words for the current and next ten-year chapters. */
function chaptersPlain(ps: SajuChart['daeun']['pillars'], yNow: number, w: SajuWords): string[] {
  const i = ps.findIndex((p) => p.startYear <= yNow && yNow <= p.endYear)
  const cur = i >= 0 ? ps[i] : undefined
  const next = cur ? ps[i + 1] : ps.find((p) => p.startYear > yNow)
  const out: string[] = [w.daeun.plainIntro]
  if (cur) out.push(w.daeun.plainCurrent(cur))
  if (next) out.push(w.daeun.plainNext(next, !!cur))
  return out
}

/** Plain words for the next few years. */
function yearsPlain(years: SeunYear[], careful: { year: number }[], w: SajuWords): string[] {
  const good = years.filter((x) => x.verdict === 'favourable').map((x) => String(x.year))
  const hard = years.filter((x) => x.verdict === 'challenging').map((x) => String(x.year))
  const out = [good.length ? w.years.plainGood(good) : w.years.plainNone(years.length)]
  if (hard.length) out.push(w.years.plainHard(hard))
  if (careful.length) out.push(w.years.plainCareful(careful.map((x) => String(x.year))))
  return out
}

const STEM_INFO_CONTROLS: Record<Element, Element> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' }

export function nextSamjae(c: SajuChart, from: number): { year: number; kind: string }[] {
  const ys = seun(c, from - 2, 16).filter((s) => s.samjae)
  const i = ys.findIndex((s) => s.samjae === '들삼재' && s.year + 2 >= from)
  return ys.slice(i, i + 3).map((s) => ({ year: s.year, kind: s.samjae! }))
}

/** Plain-text summary for the Copy button. */
export function sajuText(c: SajuChart, name?: string, today: Date = new Date()): string {
  const L: string[] = [`Korean Saju (사주팔자) chart${name ? ` for ${name}` : ''}`]
  const i = c.base.input
  L.push(`Birth: ${i.date.year}-${String(i.date.month).padStart(2, '0')}-${String(i.date.day).padStart(2, '0')}${i.time ? ` ${String(i.time.hour).padStart(2, '0')}:${String(i.time.minute).padStart(2, '0')}` : ' (time unknown)'} ${i.placeName ?? i.timeZone}, ${c.gender}${i.useTrueSolarTime ? `, true solar time (${c.base.solarCorrectionMinutes} min)` : ', clock time'}`)
  for (const p of [...c.pillars].reverse()) {
    L.push(
      `${PILLAR_KO[p.key].ko} ${gzKo(p.stem, p.branch)}: 천간 ${p.stemGod ? TEN_GOD_KO[p.stemGod].ko : '일간'}, 지지 ${TEN_GOD_KO[p.branchGod].ko}; 지장간 ${p.hidden.map((h) => `${h.role} ${charKo(h.stem)} ${h.days}일 ${TEN_GOD_KO[h.god].ko}`).join(', ')}; 12운성 ${STAGE_KO[p.stage].ko} (자좌 ${STAGE_KO[p.selfStage].ko}); 12신살 ${p.byYear} (년지) / ${p.byDay} (일지); 납음 ${p.naYin}`,
    )
  }
  if (c.saryeong) L.push(`사령: ${charKo(c.saryeong.stem)} ${c.saryeong.role} (${c.saryeong.term} 후 ${c.saryeong.day}일째)`)
  L.push(`오행: ${c.elements.map((e) => `${elKo(e.element)} ${e.count}개 ${e.percent}%`).join(', ')}`)
  L.push(`신강신약: ${c.strength.ko} (${c.strength.supportPercent}%); 득령 ${c.strength.deukryeong ? 'O' : 'X'}, 득지 ${c.strength.deukji ? 'O' : 'X'}, 득세 ${c.strength.deukse.yes ? 'O' : 'X'} (${c.strength.deukse.support}/${c.strength.deukse.of})`)
  const y = c.yongsin
  L.push(`용신 (${y.method}): ${elKo(y.yongsin)}; 희신 ${elKo(y.huisin)}, 기신 ${elKo(y.gisin)}, 구신 ${elKo(y.gusin)}, 한신 ${elKo(y.hansin)}; 억부 ${elKo(y.eokbu)}; 조후 ${y.johu.join(' ')}`)
  L.push(`합충형파해: ${c.relations.map((r) => `${r.ko} ${r.detail} (${r.pillars.map((k) => PILLAR_KO[k].ko).join('-')})`).join('; ') || 'none'}`)
  L.push(`신살: ${c.shinsal.map((s) => `${s.ko} (${s.pillars.map((k) => PILLAR_KO[k].ko).join(', ')})`).join('; ') || 'none'}`)
  L.push(`공망: 일주 ${c.gongmang.byDay.join('')}, 년주 ${c.gongmang.byYear.join('')}`)
  L.push(`대운 ${c.daeun.forward ? '순행' : '역행'}, 대운수 ${c.daeun.daeunsu}:`)
  for (const p of c.daeun.pillars) L.push(`  ${p.startYear}-${p.endYear} 만${p.ageMan}/세는${p.ageKorean} ${gzKo(p.stem, p.branch)} ${TEN_GOD_KO[p.stemGod].ko}/${TEN_GOD_KO[p.branchGod].ko} ${STAGE_KO[p.stage].ko} ${VERDICT_KO[p.verdict]}`)
  const yNow = sajuYearOf(today)
  L.push('세운:')
  for (const s of seun(c, yNow, 5)) L.push(`  ${s.year} ${gzKo(s.stem, s.branch)} ${TEN_GOD_KO[s.stemGod].ko}/${TEN_GOD_KO[s.branchGod].ko} ${STAGE_KO[s.stage].ko} ${s.byYear}${s.samjae ? ` ${s.samjae}` : ''} ${VERDICT_KO[s.verdict]}`)
  return L.join('\n')
}
