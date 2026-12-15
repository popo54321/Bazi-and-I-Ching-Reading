// Rule-based Korean Saju reading in plain English, with Korean terms glossed.
import type { Reading, ReadingSection } from '../../reading/types'
import { DAY_MASTER } from '../../reading/texts'
import type { PillarKey, Structure } from '../../shared/analysis'
import { BRANCH_INFO, STEM_INFO, type Element, type TenGod } from '../../shared/ganzhi'
import { dayNumber, termsAround } from './almanac'
import { BRANCH_TTI, GROUP_KO, STAGE_KO, TEN_GOD_KO, charKo, elKo, godKo, gzKo, stageKo } from './korean'
import { PILLAR_KO, SHINSAL12_HANJA, seun, type SajuChart, type SeunYear, type ShinsalHit } from './saju'
import { ELEMENT_HEALTH, ELEMENT_LUCK, GROUP_TEXT, godText, ILGAN, RELATION_TEXT, SHINSAL12_TEXT, SHINSAL_TEXT, SPOUSE_PALACE, STAGE_TEXT, VERDICT_KO } from './texts'
import {
  AREA_PLAIN,
  BODY_PLAIN,
  CHAPTER_TIP,
  ELEMENT_PLAIN,
  GOD_PLAIN,
  GROUP_PLAIN,
  PARTNER_PLAIN,
  SPECIAL_ORDER,
  SPECIAL_PLAIN,
  STAGE_PLAIN,
  STEM_PLAIN,
  TENSION_PLAIN,
  TWELVE_PLAIN,
  VERDICT_PLAIN,
  YEAR_TIP,
  energy,
  lowerFirst,
  unbracket,
} from './plainTexts'

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const pk = (k: PillarKey) => `${PILLAR_KO[k].ko} (${PILLAR_KO[k].en.toLowerCase()} pillar)`
const STRUCTURES: Structure[] = ['Companion', 'Output', 'Wealth', 'Influence', 'Resource']
const GROUP_EN: Record<Structure, string> = { Companion: 'peers', Output: 'output', Wealth: 'wealth', Influence: 'authority', Resource: 'resource' }
const groupName = (g: Structure) => `${GROUP_KO[g]} (${GROUP_EN[g]})`
/** The saju year (from 입춘 in Korean time) that a moment falls in. */
export function sajuYearOf(d: Date): number {
  const y = d.getUTCFullYear()
  const ipchun = termsAround(y).find((t) => t.hanja === '立春' && t.day >= dayNumber(y, 1, 1))
  return ipchun && d.getTime() < ipchun.utcMs ? y - 1 : y
}

export function shinsalLine(h: ShinsalHit): string {
  return `${h.ko} (${h.hanja}) in your ${list(h.pillars.map(pk))}, from ${h.base}: ${SHINSAL_TEXT[h.ko]}.${h.note ? ` ${h.note}` : ''}`
}

export function seunLine(y: SeunYear, gender: string): string {
  const sj = y.samjae ? ` It is your ${y.samjae} (三災) year.` : ''
  return `${y.year} ${gzKo(y.stem, y.branch)}, ${BRANCH_TTI[y.branch]} year (세는나이 ${y.ageKorean}): ${godKo(y.stemGod)} over ${godKo(y.branchGod)}, so ${godText(y.stemGod, gender)}; and ${godText(y.branchGod, gender)}. 12운성 ${stageKo(y.stage)}; 12신살 ${y.byYear} (by year branch). Overall ${VERDICT_KO[y.verdict]}.${sj}${y.relations.length ? ` ${y.relations.join('; ')}.` : ''}`
}

export function sajuReading(c: SajuChart, today: Date = new Date()): Reading {
  const sections: ReadingSection[] = []
  const dm = c.dm
  const dmInfo = STEM_INFO[dm]
  const il = ILGAN[dm]
  const dmText = DAY_MASTER[dm]
  const day = c.pillars.find((p) => p.key === 'day')!
  const month = c.pillars.find((p) => p.key === 'month')!
  const year = c.pillars.find((p) => p.key === 'year')!
  const y = c.yongsin
  const groups = Object.fromEntries(c.groups.map((g) => [g.key, g.percent])) as Record<Structure, number>
  const sorted = [...STRUCTURES].sort((a, b) => groups[b] - groups[a])
  const heavy = sorted.filter((g) => groups[g] >= 30)
  const absent = STRUCTURES.filter((g) => groups[g] === 0)
  const male = c.gender === 'male'
  const sp = STEM_PLAIN[dm]
  const strong = c.strength.ko === '신강' || c.strength.ko === '극신강'
  const weak = c.strength.ko === '신약' || c.strength.ko === '극신약'

  // 1. The eight characters
  sections.push({
    id: 'pillars',
    title: 'Your eight characters',
    native: '사주팔자 四柱八字',
    paragraphs: [
      `Saju (사주, "four pillars") is the Korean name for the Four Pillars of Destiny. Your pillars are ${list(c.pillars.map((p) => `${PILLAR_KO[p.key].ko} ${gzKo(p.stem, p.branch)}`))}. Korean readers call the day stem the 일간 (日干, "day master"): it stands for you, and every other character is read against it as one of the 십성 (十星, ten gods).`,
      `Your 일간 is ${charKo(dm)}, ${il.ko}: ${dmInfo.polarity === 'Yang' ? 'yang' : 'yin'} ${elKo(dmInfo.element)}, the image of ${il.image}. ${dmText.nature}`,
      `You were born in a ${BRANCH_INFO[year.branch].animal} year (${BRANCH_TTI[year.branch]}띠, ${year.branch}) by the saju calendar, which starts each year at 입춘 (立春, Start of Spring, about 4 February), not at 설날.`,
    ],
    plainTitle: 'Your core nature',
    plain: [
      `At heart you're like ${sp.image}: ${lowerFirst(dmText.nature)}`,
      `By birth year you are a ${BRANCH_INFO[year.branch].animal.toLowerCase()} in the zodiac. This tradition starts each year in early February, not on 1 January.`,
      ...(c.pillars.some((p) => p.key === 'hour') ? [] : ['Your birth time is not known, so the parts that speak of children and later life are left out.']),
    ],
  })

  // 2. Character
  const dayStage = STAGE_KO[day.stage]
  sections.push({
    id: 'character',
    title: 'Character',
    native: '성격 性格',
    paragraphs: [
      `Strengths: ${dmText.strengths} Watch for: ${dmText.cautions}`,
      `Your day pillar ${gzKo(day.stem, day.branch)} sits in the 12운성 (十二運星, twelve life stages) stage of ${dayStage.ko} (${dayStage.hanja}, ${dayStage.en.toLowerCase()}): ${STAGE_TEXT[day.stage]}.`,
      `Of the five 십성 groups, ${groupName(sorted[0])} leads with ${groups[sorted[0]]}% and ${groupName(sorted[1])} follows with ${groups[sorted[1]]}%. ${cap(GROUP_TEXT[sorted[0]].heavy)}.`,
      ...heavy.slice(1).map((g) => `${cap(GROUP_TEXT[g].heavy)}.`),
      ...(absent.length ? [`${cap(list(absent.map((g) => GROUP_TEXT[g].none)))}.`] : []),
      `The month branch decides your 격국 (格局, chart structure): ${c.base.analysis.pattern.en} (${c.base.analysis.pattern.zh}). ${c.base.analysis.pattern.detail}`,
    ],
    tone: 'favourable',
    plainTitle: 'Your personality',
    plain: [
      `Your best qualities: ${lowerFirst(dmText.strengths)} ${sp.watch}`,
      `${GROUP_PLAIN[sorted[0]].heavy}${absent.length ? ` ${GROUP_PLAIN[absent[0]].none}` : ''}`,
      STAGE_PLAIN[day.stage],
    ],
  })

  // 3. Balance
  const byPercent = [...c.elements].sort((a, b) => b.percent - a.percent)
  sections.push({
    id: 'balance',
    title: 'Five elements and strength',
    native: '오행 · 신강신약',
    paragraphs: [
      `오행 (五行, five elements) by weighted points: ${c.elements.map((e) => `${elKo(e.element)} ${e.percent}%`).join(', ')}. Counting only the eight visible characters: ${c.elements.map((e) => `${elKo(e.element).slice(0, 1)} ${e.count}`).join(', ')}.`,
      `Korean readers judge strength with three tests before counting points:`,
      ...c.strength.reasoning,
      ...(c.saryeong
        ? [`사령 (司令, the ruling stem): you were born on day ${c.saryeong.day} after ${c.saryeong.term}, when the ${c.saryeong.role} stem ${charKo(c.saryeong.stem)} of ${charKo(month.branch)} rules the month (월률분야). It is your ${godKo(month.hidden.find((h) => h.stem === c.saryeong!.stem)!.god)}, which colours the whole month's energy.`]
        : []),
    ],
    plainTitle: 'Your energy balance',
    plain: [
      strong
        ? `Your core is strong and self-reliant${c.strength.ko === '극신강' ? ', very much so' : ''}. You stand on your own feet and need outlets for your energy more than extra support.`
        : weak
          ? `Your core is on the gentle side${c.strength.ko === '극신약' ? ', very much so' : ''}. You do best with good backing, rest and allies rather than going it alone.`
          : 'Your core is well balanced, so you can lead when needed and lean on others when it helps.',
      `Your make-up is rich in ${ELEMENT_PLAIN[byPercent[0].element].word} energy (${ELEMENT_PLAIN[byPercent[0].element].gist}) and light on ${ELEMENT_PLAIN[byPercent[4].element].word} energy (${ELEMENT_PLAIN[byPercent[4].element].gist}).`,
    ],
  })

  // 4. Yongsin
  sections.push({
    id: 'yongsin',
    title: 'Useful element',
    native: '용신 用神',
    paragraphs: [
      `용신 (用神, "the god to use") is the element that best balances your chart. Korean practice weighs two methods.`,
      `억부 (抑扶) method: ${y.eokbuWhy} Result: ${elKo(y.eokbu)}.`,
      `조후 (調候, climate) method: ${y.johuWhy}`,
      ...y.reasoning,
      `Your 용신 is ${elKo(y.yongsin)}, 희신 ${elKo(y.huisin)}, 기신 ${elKo(y.gisin)}, 구신 ${elKo(y.gusin)} and 한신 ${elKo(y.hansin)}. Times, places and people that bring the 용신 and 희신 tend to go well for you; those that bring the 기신 and 구신 ask for more care.`,
    ],
    tone: 'favourable',
    plainTitle: 'What brings out your best',
    plain: [
      `What balances you most is ${energy(y.yongsin)}. Its helper is ${energy(y.huisin)}.`,
      `Easy ways to bring it in: ${ELEMENT_LUCK[y.yongsin].habit}.`,
      `Go a little more carefully at times heavy in ${ELEMENT_PLAIN[y.gisin].word} energy (${ELEMENT_PLAIN[y.gisin].gist}).`,
    ],
  })

  // 5. Relations
  if (c.relations.length) {
    sections.push({
      id: 'relations',
      title: 'Combinations and clashes',
      native: '합충형파해',
      paragraphs: [
        '합 (合) joins, 충 (沖) clashes, 형 (刑) punishes, 파 (破) breaks, 해 (害) harms and 원진 (怨嗔) resents. Each pillar stands for a part of life: year for ancestors and the wider world, month for parents and work, day for you and your spouse, hour for children and later life.',
      ],
      bullets: c.relations.map((r) => `${r.ko} (${r.hanja}) between your ${list(r.pillars.map(pk))}: ${r.detail}. ${cap(RELATION_TEXT[r.ko] ?? '')}.`),
      tone: c.relations.some((r) => r.tone === 'tension') ? 'mixed' : 'favourable',
      plainTitle: 'Where life pulls and where it flows',
      plain: relationsPlain(c.relations),
    })
  }

  // 6. Shinsal
  const s12 = c.pillars.map((p) => `${pk(p.key)} ${charKo(p.branch)}: ${p.byYear} by year branch, ${p.byDay} by day branch`)
  const gm = c.gongmang
  sections.push({
    id: 'shinsal',
    title: 'Symbolic stars',
    native: '신살 神殺',
    paragraphs: [
      `신살 (神殺) are symbolic stars. Korean teachers today treat them as seasoning, not the main dish: they colour a chart but never override the elements. The 12신살 (twelve stars) are counted from the 삼합 group of a base branch. The old method uses your year branch ${charKo(year.branch)}; many modern Korean readers also use the day branch ${charKo(day.branch)}. Both are shown.`,
      ...c.pillars
        .filter((p) => ['연살', '역마살', '화개살', '장성살', '반안살', '겁살', '망신살'].includes(p.byYear) || ['연살', '역마살', '화개살'].includes(p.byDay))
        .map((p) => {
          const names = [...new Set([p.byYear, p.byDay])]
          return `${cap(pk(p.key))} carries ${list(names.map((n) => `${n} (${SHINSAL12_HANJA[n]})`))}: ${names.map((n) => SHINSAL12_TEXT[n]).join('; ')}.`
        }),
      `공망 (空亡, empty branches) by the day pillar: ${charKo(gm.byDay[0])} and ${charKo(gm.byDay[1])}; by the year pillar: ${charKo(gm.byYear[0])} and ${charKo(gm.byYear[1])}. ${gm.hits.length ? `${cap(list(gm.hits.map((h) => `your ${pk(h.pillar)} ${charKo(h.branch)} is empty by the ${h.by} pillar`)))}. What an empty pillar stands for feels hollow or delayed, though a clash or combination in a later year can "fill" it.` : 'No pillar falls empty, so no area of life is hollowed out.'}`,
    ],
    bullets: [...c.shinsal.map(shinsalLine), ...s12],
    plainTitle: 'Special gifts and quirks',
    plain: signsPlain(c),
  })

  // 7. Work
  const officerish = groups.Influence + groups.Resource
  sections.push({
    id: 'work',
    title: 'Work and calling',
    native: '직업 · 적성',
    paragraphs: [
      `Your leading group, ${groupName(sorted[0])}, points to ${GROUP_TEXT[sorted[0]].work}. The second, ${groupName(sorted[1])}, adds ${GROUP_TEXT[sorted[1]].work}.`,
      `Fields of your 용신 ${elKo(y.yongsin)} help most: ${ELEMENT_FIELDS[y.yongsin]}. Fields of your 희신 ${elKo(y.huisin)} help too: ${ELEMENT_FIELDS[y.huisin]}.`,
      officerish >= 45 && groups.Influence >= 10 && groups.Resource >= 10
        ? 'With 관성 and 인성 together strong, Korean readers call this a 관인상생 (官印相生) tendency: a recognised post, qualifications and a clear ladder suit you better than gambling on your own.'
        : groups.Output + groups.Wealth >= 45
          ? 'With 식상 and 재성 together strong, Korean readers call this 식상생재 (食傷生財): skill turns into money, so freelance work, business or a craft with clients suits you.'
          : 'No single path dominates, so build a career that combines your top two groups rather than following one track.',
    ],
    plainTitle: 'Work and career',
    plain: [
      `You do well in ${GROUP_PLAIN[sorted[0]].work}.`,
      `Fields that bring in your balancing energy help most, such as ${list(ELEMENT_FIELDS[y.yongsin].split(', ').slice(0, 3).map((x) => x.replace(/^and /, '')))}.`,
      officerish >= 45 && groups.Influence >= 10 && groups.Resource >= 10
        ? 'A recognised role, qualifications and a clear ladder suit you better than gambling on your own.'
        : groups.Output + groups.Wealth >= 45
          ? 'Your skills turn into money, so freelance work, a business or a craft with clients suits you.'
          : `No single path dominates, so build a career that blends your two strongest sides: ${GROUP_PLAIN[sorted[0]].name}, and ${GROUP_PLAIN[sorted[1]].name}.`,
    ],
  })

  // 8. Money
  const wealthGod: TenGod[] = ['偏财', '正财']
  const wealthAt = c.pillars.filter((p) => (p.stemGod && wealthGod.includes(p.stemGod)) || wealthGod.includes(p.branchGod)).map((p) => pk(p.key))
  sections.push({
    id: 'money',
    title: 'Money',
    native: '재물운 財物運',
    paragraphs: [
      `재성 (財星, the wealth star) is the element your 일간 controls: for you that is ${elKo(STEM_INFO_CONTROLS[dmInfo.element])}, at ${groups.Wealth}% of the chart${wealthAt.length ? `, shown in your ${list(wealthAt)}` : ', with no wealth character in plain sight'}.`,
      groups.Wealth >= 25 && (c.strength.ko === '신약' || c.strength.ko === '극신약')
        ? 'Korean readers call a weak day master with heavy wealth 재다신약 (財多身弱): money is around you, but holding it takes strength. Partnerships, a team or qualifications let you carry more.'
        : groups.Wealth < 10
          ? `Wealth is thin in the chart, so money comes best through your ${groupName(sorted[0])} strengths rather than by chasing it. Years and luck pillars that bring ${elKo(STEM_INFO_CONTROLS[dmInfo.element])} are your money windows.`
          : `${cap(GROUP_TEXT[sorted[0]].money)}.`,
      groups.Companion >= 30 ? `${cap(GROUP_TEXT.Companion.money)}.` : 'Keep a steady saving habit; your chart rewards patience more than speculation.',
    ],
    plainTitle: 'Money',
    plain: [
      groups.Wealth >= 25 && weak
        ? 'Money chances are all around you, but holding on to them takes energy. Teaming up, or building qualifications, lets you carry more.'
        : groups.Wealth < 10
          ? `Money is not the loudest theme in your life. It tends to come through your strength in ${GROUP_PLAIN[sorted[0]].name}, not by chasing it.`
          : GROUP_PLAIN[sorted[0]].money,
      groups.Companion >= 30 ? GROUP_PLAIN.Companion.money : 'A steady saving habit suits you better than quick bets.',
    ],
  })

  // 9. Love and marriage
  const spouseStarGods: TenGod[] = male ? ['正财', '偏财'] : ['正官', '七杀']
  const spouseStarAt = c.pillars.filter((p) => (p.stemGod && spouseStarGods.includes(p.stemGod)) || p.hidden.some((h) => spouseStarGods.includes(h.god)))
  const dayRel = c.relations.filter((r) => r.pillars.includes('day'))
  sections.push({
    id: 'love',
    title: 'Love and marriage',
    native: '연애 · 결혼 · 배우자궁',
    paragraphs: [
      `The day branch ${charKo(day.branch)} is your 배우자궁 (配偶者宮, spouse palace). Its main stem is your ${godKo(day.branchGod)}, which suggests ${SPOUSE_PALACE[day.branchGod]}.`,
      `Your spouse star (배우자성) as a ${male ? 'man is 재성, above all 정재 (正財)' : 'woman is 관성, above all 정관 (正官)'}. It appears in ${spouseStarAt.length ? list(spouseStarAt.map((p) => pk(p.key))) : 'no pillar, so partners come through luck pillars and years that bring it'}.${spouseStarAt.some((p) => p.key === 'day' || p.key === 'month') ? ' Close to the day pillar, so partnership is central to your life.' : ''}`,
      dayRel.length ? `Your spouse palace is touched by ${list(dayRel.map((r) => `${r.ko} (${r.detail})`))}. ${dayRel.some((r) => r.tone === 'tension') ? 'Expect some friction or change at home; space, patience and clear roles help the bond last.' : 'This supports harmony at home.'}` : 'Nothing clashes or combines with your spouse palace, so home life is fairly settled.',
      c.pillars.some((p) => p.byYear === '연살' || p.byDay === '연살') || c.shinsal.some((s) => s.ko === '홍염살')
        ? 'Peach blossom stars (도화, 홍염) in the chart add charm and attention from others.'
        : 'No peach blossom star: love grows from trust and shared life rather than instant attraction.',
    ],
    plainTitle: 'Love and partnership',
    plain: [
      `In love you tend to find ${PARTNER_PLAIN[day.branchGod]}.${spouseStarAt.some((p) => p.key === 'day' || p.key === 'month') ? ' Partnership is a central theme in your life.' : spouseStarAt.length ? '' : ' Love often arrives with good timing in particular years rather than being there all along.'}`,
      dayRel.length
        ? dayRel.some((r) => r.tone === 'tension')
          ? 'Home life can bring some friction or change. Give each other space and agree clear roles, and the bond lasts.'
          : 'Your home life has a natural harmony.'
        : 'Home life tends to be fairly settled.',
      c.pillars.some((p) => p.byYear === '연살' || p.byDay === '연살') || c.shinsal.some((s) => s.ko === '홍염살')
        ? 'You also have a natural charm that draws attention.'
        : 'Love grows best from trust and shared everyday life rather than instant sparks.',
    ],
  })

  // 10. Health
  const excess = c.elements.filter((e) => e.percent >= 30).map((e) => e.element)
  const lack = c.elements.filter((e) => e.percent < 8).map((e) => e.element)
  sections.push({
    id: 'health',
    title: 'Health tendencies',
    native: '건강 健康',
    paragraphs: [
      `Saju links each element to parts of the body. This is a traditional reflection, not medical advice.`,
      ...(excess.length ? [`Strong ${list(excess.map(elKo))} links to the ${list(excess.map((e) => ELEMENT_HEALTH[e]))}: an area to keep in good balance rather than overwork.`] : []),
      ...(lack.length ? [`Light ${list(lack.map(elKo))} links to the ${list(lack.map((e) => ELEMENT_HEALTH[e]))}: give these gentle, regular care.`] : []),
      `Your 기신 ${elKo(y.gisin)} links to the ${ELEMENT_HEALTH[y.gisin]}; in years heavy with it, rest more and keep routines steady.`,
    ],
    plainTitle: 'Health and energy',
    plain: [
      `This is a traditional reflection, not medical advice.${excess.length ? ` Your strong ${list(excess.map((e) => ELEMENT_PLAIN[e].word))} side${excess.length > 1 ? 's are' : ' is'} linked with the ${list(excess.map((e) => BODY_PLAIN[e]))}, so keep ${excess.length > 1 ? 'them' : 'it'} in balance rather than overworking ${excess.length > 1 ? 'them' : 'it'}.` : ''}`,
      ...(lack.length ? [`Your lighter ${list(lack.map((e) => ELEMENT_PLAIN[e].word))} side${lack.length > 1 ? 's are' : ' is'} linked with the ${list(lack.map((e) => BODY_PLAIN[e]))}, so give ${lack.length > 1 ? 'them' : 'it'} gentle, regular care.`] : []),
      `In busy, stressful years, rest more and keep your routines steady.`,
    ],
  })

  // 11. Daeun
  const yNow = sajuYearOf(today)
  const d = c.daeun
  const current = d.pillars.find((p) => p.startYear <= yNow && yNow <= p.endYear)
  sections.push({
    id: 'daeun',
    title: 'Ten-year luck',
    native: '대운 大運',
    paragraphs: [
      `대운 (大運, great luck) changes every ten years. Your 대운 run ${d.forward ? 'forwards (순행)' : 'backwards (역행)'}, because ${c.gender === 'male' ? 'a man' : 'a woman'} born in a ${STEM_INFO[year.stem].polarity.toLowerCase()} year (${charKo(year.stem)}) runs ${d.forward ? 'forwards' : 'backwards'}. Your 대운수 (大運數, start number) is ${d.daeunsu}: the first 대운 began on ${d.startDate.day} ${MONTH_NAMES[d.startDate.month - 1]} ${d.startDate.year}.`,
      `Ages: Korea moved to 만 나이 (international age, counted from birth) for law and official use in June 2023. Older books and many 만세력 apps still label 대운 with 세는나이 (Korean age, one at birth and one more each new year), which is one or two years higher. Both are given below.`,
      ...(current ? [`You are now in the ${gzKo(current.stem, current.branch)} 대운 (${current.startYear} to ${current.endYear}): ${VERDICT_KO[current.verdict]}.`] : []),
    ],
    bullets: d.pillars.map(
      (p) =>
        `${p.startYear} to ${p.endYear}, 만 ${p.ageMan} / 세는나이 ${p.ageKorean}: ${gzKo(p.stem, p.branch)}, ${godKo(p.stemGod)} over ${godKo(p.branchGod)}, ${stageKo(p.stage)}. ${cap(godText(p.stemGod, c.gender))}; ${godText(p.branchGod, c.gender)}. ${VERDICT_KO[p.verdict]}.${p.relations.length ? ` ${p.relations.join('; ')}.` : ''}`,
    ),
    tone: current?.verdict,
    plainTitle: 'Your ten-year chapters',
    plain: chaptersPlain(d.pillars, yNow),
  })

  // 12. This year and next
  const years = seun(c, yNow, 6)
  const sam = c.samjaeBranches
  for (const [i, label] of [[0, 'This year'], [1, 'Next year']] as const) {
    const s = years[i]
    sections.push({
      id: i === 0 ? 'year' : 'nextyear',
      title: `${label}: ${s.year}`,
      native: `${s.year} 세운 ${gzKo(s.stem, s.branch)}`,
      tone: s.verdict,
      paragraphs: [
        `${s.year} is a ${gzKo(s.stem, s.branch)} (${BRANCH_TTI[s.branch]}) year, counted from 입춘. Its stem is your ${godKo(s.stemGod)} (${godText(s.stemGod, c.gender)}) and its branch your ${godKo(s.branchGod)} (${godText(s.branchGod, c.gender)}).`,
        `Your 일간 is at the ${stageKo(s.stage)} stage this year: ${STAGE_TEXT[s.stage]}. By 12신살 the year is your ${s.byYear} (${SHINSAL12_TEXT[s.byYear]}).`,
        s.relations.length ? `With your chart: ${s.relations.join('; ')}.` : 'It forms no strong combination or clash with your pillars.',
        `${STEM_INFO[s.stem].element === y.yongsin || BRANCH_INFO[s.branch].element === y.yongsin ? `It brings your 용신 ${elKo(y.yongsin)}, a real plus.` : STEM_INFO[s.stem].element === y.gisin || BRANCH_INFO[s.branch].element === y.gisin ? `It brings your 기신 ${elKo(y.gisin)}, so pace yourself.` : 'It is neither your 용신 nor your 기신.'} Overall: ${VERDICT_KO[s.verdict]}.`,
        ...(s.samjae ? [`It is your ${s.samjae} (三災, the three-year misfortune cycle). Treat it as a reason to be careful with risk, contracts and travel, not as a reason to fear.`] : []),
      ],
      plainTitle: `${label} for you (${s.year})`,
      plain: [
        `${s.year} brings ${GOD_PLAIN[s.stemGod]}, with ${GOD_PLAIN[s.branchGod]} underneath.`,
        `Overall it looks ${VERDICT_PLAIN[s.verdict]}, ${YEAR_TIP[s.verdict]}${STEM_INFO[s.stem].element === y.yongsin || BRANCH_INFO[s.branch].element === y.yongsin ? ' It also brings the energy that balances you, a real plus.' : STEM_INFO[s.stem].element === y.gisin || BRANCH_INFO[s.branch].element === y.gisin ? ' It also brings the energy you handle least well, so pace yourself.' : ''}`,
        ...(s.samjae ? [`It is also one of your three careful years in Korean folk belief. Take extra care with risky deals, contracts and travel, but there is no need to fear it.`] : []),
      ],
    })
  }
  sections.push({
    id: 'years',
    title: 'The next few years',
    native: '세운 歲運 · 삼재 三災',
    paragraphs: [
      `삼재 (三災, "three disasters") is a folk belief, still widely checked in Korea, that every twelve years each zodiac group has three careful years. For your ${BRANCH_TTI[year.branch]} year (${year.branch}) they are the ${list(sam.map((b) => `${BRANCH_TTI[b]} (${b})`))} years: 들삼재 (entering), 눌삼재 (staying) and 날삼재 (leaving). Most Korean almanacs count them from 입춘; some count from 설날.`,
      `Your next 삼재 years: ${list(nextSamjae(c, yNow).map((x) => `${x.year} ${x.kind}`))}.`,
    ],
    bullets: years.map((x) => seunLine(x, c.gender)),
    plainTitle: 'The years ahead',
    plain: yearsPlain(years, nextSamjae(c, yNow)),
  })

  // 13. Advice
  const yl = ELEMENT_LUCK[y.yongsin]
  const hl = ELEMENT_LUCK[y.huisin]
  const gl = ELEMENT_LUCK[y.gisin]
  sections.push({
    id: 'advice',
    title: 'Practical advice',
    native: '개운법 開運法',
    paragraphs: [
      `Lucky elements: ${elKo(y.yongsin)} first, then ${elKo(y.huisin)}.`,
      `Lucky colours: ${yl.colour}, and ${hl.colour}. Go easy on ${gl.colour}.`,
      `Lucky directions: ${yl.direction}, then ${hl.direction}. Lucky numbers: ${yl.numbers}, and ${hl.numbers}. Your best season: ${yl.season}.`,
      `Habits that bring in your 용신: ${yl.habit}.`,
      ...(c.shinsal.some((s) => s.ko === '귀문관살') ? ['With 귀문관살 in the chart, guard your sleep and avoid overstimulation late at night.'] : []),
      ...(c.pillars.some((p) => p.byYear === '역마살' || p.byDay === '역마살') ? ['With 역마살, travel and change of scene recharge you; a job with movement suits you.'] : []),
      `For moving house, Korean custom picks a 손 없는 날 (a lunar day ending in 9 or 0); the Korean calendar tab marks them.`,
    ],
    plainTitle: 'Everyday tips',
    plain: [
      `Colours that suit you are ${unbracket(yl.colour)}, then ${unbracket(hl.colour)}. Go easy on ${unbracket(gl.colour)}.`,
      `Your best season is ${yl.season}, so plan big pushes then. Helpful habits: ${yl.habit}.`,
      ...(c.shinsal.some((s) => s.ko === '귀문관살')
        ? ['Guard your sleep and avoid too much stimulation late at night.']
        : c.pillars.some((p) => p.byYear === '역마살' || p.byDay === '역마살')
          ? ['Travel and a change of scene recharge you, so build them into your year.']
          : []),
    ],
  })

  const cur = c.daeun.pillars.find((p) => p.startYear <= yNow && yNow <= p.endYear)
  const headline = `${gzKo(dm, day.branch)} 일주, ${c.strength.ko}; 용신 ${elKo(y.yongsin)}${cur ? `; now in ${gzKo(cur.stem, cur.branch)} 대운` : ''}; ${years[0].year} ${VERDICT_KO[years[0].verdict]}`
  const plainHeadline = `You're like ${sp.image}: ${sp.trait}, with ${strong ? 'a strong core' : weak ? 'a gentle core that thrives with support' : 'a well-balanced core'}, and you shine most with ${ELEMENT_PLAIN[y.yongsin].gist}.`
  return { system: 'saju', headline, plainHeadline, sections }
}

/** Plain words for the bonds and tensions between parts of life. */
function relationsPlain(rels: SajuChart['relations']): string[] {
  const out: string[] = []
  const tense = rels.filter((r) => r.tone === 'tension')
  const kind = (ko: string) => (TENSION_PLAIN[ko] ? ko : '')
  if (tense.length) {
    const count = new Map<PillarKey, number>()
    for (const r of tense) for (const k of new Set(r.pillars)) count.set(k, (count.get(k) ?? 0) + 1)
    const [hub, n] = [...count.entries()].sort((a, b) => b[1] - a[1])[0]
    const others = [...new Set(tense.flatMap((r) => r.pillars))].filter((k) => k !== hub)
    const effects = [...new Set(tense.map((r) => kind(r.ko)).filter(Boolean).map((k) => TENSION_PLAIN[k]))].slice(0, 3)
    const pairs = [...new Set(tense.map((r) => [...new Set(r.pillars)].sort().join('|')))]
    out.push(
      n >= 2 && pairs.length >= 2
        ? `Most of the friction in your life runs through ${AREA_PLAIN[hub]}. It rubs against ${list(others.map((k) => AREA_PLAIN[k]))}.`
        : `There is some friction between ${list([hub, ...others].map((k) => AREA_PLAIN[k]))}.`,
    )
    if (effects.length) out.push(`In practice that can mean ${list(effects)}. Give these things time and space rather than forcing them.`)
  }
  const warm = rels.filter((r) => r.tone !== 'tension')
  if (warm.length) {
    const ks = [...new Set(warm.flatMap((r) => r.pillars))]
    out.push(
      ks.length >= 4
        ? 'On the bright side, the different parts of your life also pull together, so support is never far away.'
        : ks.length >= 2
        ? `On the bright side, ${list(ks.map((k) => AREA_PLAIN[k]))} work well together, so support tends to come from there.`
        : `On the bright side, ${AREA_PLAIN[ks[0]]} brings you support.`,
    )
  }
  return out
}

/** Plain words for the special signs and empty spots in a chart. */
function signsPlain(c: SajuChart): string[] {
  const found = SPECIAL_ORDER.filter((ko) => c.shinsal.some((s) => s.ko === ko))
  const twelve = Object.keys(TWELVE_PLAIN).filter((n) => c.pillars.some((p) => p.byYear === n || p.byDay === n))
  const out: string[] = []
  if (found.length) out.push(found.slice(0, 2).map((k) => SPECIAL_PLAIN[k]).join(' '))
  if (found.length > 2) out.push(found.slice(2, 4).map((k) => SPECIAL_PLAIN[k]).join(' '))
  const extra = twelve.slice(0, 2).map((n) => TWELVE_PLAIN[n])
  const hits = [...new Set(c.gongmang.hits.map((h) => h.pillar))]
  if (hits.length) extra.push(`${cap(list(hits.map((k) => AREA_PLAIN[k])))} can feel slow or empty at first, though this tends to ease with time.`)
  if (extra.length) out.push(extra.slice(0, 3).join(' '))
  if (!out.length) out.push('No special signs stand out, so your story is told mainly by your core nature and balance.')
  return out.slice(0, 3)
}

/** Plain words for the current and next ten-year chapters. */
function chaptersPlain(ps: SajuChart['daeun']['pillars'], yNow: number): string[] {
  const i = ps.findIndex((p) => p.startYear <= yNow && yNow <= p.endYear)
  const cur = i >= 0 ? ps[i] : undefined
  const next = cur ? ps[i + 1] : ps.find((p) => p.startYear > yNow)
  const out: string[] = ['Life moves in ten-year chapters, each with its own mood.']
  if (cur) out.push(`From ${cur.startYear} to ${cur.endYear} you are in a ${VERDICT_PLAIN[cur.verdict]} chapter, with themes of ${GOD_PLAIN[cur.stemGod]}. ${CHAPTER_TIP[cur.verdict]}`)
  if (next) out.push(`The ${cur ? 'next' : 'first'} chapter, from ${next.startYear}, looks ${VERDICT_PLAIN[next.verdict]} and brings ${GOD_PLAIN[next.stemGod]}.`)
  return out
}

/** Plain words for the next few years. */
function yearsPlain(years: SeunYear[], careful: { year: number }[]): string[] {
  const good = years.filter((x) => x.verdict === 'favourable').map((x) => String(x.year))
  const hard = years.filter((x) => x.verdict === 'challenging').map((x) => String(x.year))
  const out = [
    good.length
      ? `Your brighter years ahead are ${list(good)}, so save big plans for then.`
      : `None of the next ${NUMBER_WORDS[years.length] ?? years.length} years stands out as easy, so steady effort pays more than big gambles.`,
  ]
  if (hard.length) out.push(`Take more care in ${list(hard)}: rest well and check the details before you commit.`)
  if (careful.length)
    out.push(`Korean folk belief also marks ${list(careful.map((x) => String(x.year)))} as your three careful years. Treat them as a nudge to avoid big risks, not as a reason to worry.`)
  return out
}

const NUMBER_WORDS: Record<number, string> = { 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven' }
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const STEM_INFO_CONTROLS: Record<Element, Element> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' }
const ELEMENT_FIELDS: Record<Element, string> = {
  Wood: 'education, publishing, design, fashion, plants, wellness and social work',
  Fire: 'media, marketing, IT and electronics, energy, food, beauty and entertainment',
  Earth: 'property, construction, agriculture, HR, consulting, insurance and administration',
  Metal: 'finance, law, engineering, machinery, cars, jewellery and management',
  Water: 'trade, logistics, travel, communication, research and drinks',
}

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
