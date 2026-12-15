// Rule-based Bazi reading built from a computed chart. No network, no AI.
import type { ChartResult } from '../chart/engine/chart'
import { LIFE_STAGE_EN } from '../chart/engine/chart'
import { BRANCH_INFO, CONTROLS, ELEMENT_CN, STEM_INFO, TEN_GOD_EN, type Element, type TenGod } from '../shared/ganzhi'
import { STRUCTURE_OF, type PillarKey, type SimplePillar } from '../shared/analysis'
import { assessPillar, yearGanZhi, type FlowAssessment } from '../shared/flow'
import { DAY_MASTER, ELEMENT_LIFE, PATTERN_TEXT, TEN_GOD_THEME, VERDICT_TEXT } from './texts'
import type { Reading, ReadingSection } from './types'

const PILLAR_EN: Record<PillarKey, string> = { year: 'year', month: 'month', day: 'day', hour: 'hour' }
const PILLAR_LIFE: Record<PillarKey, string> = {
  year: 'ancestors, early childhood and how the wider world sees you',
  month: 'parents, siblings, career setting and your twenties to thirties',
  day: 'yourself and your spouse',
  hour: 'children, students, your ideas and later life',
}
const god = (g: TenGod) => `${TEN_GOD_EN[g]} (${g})`
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

const semi = (xs: string[]) => xs.join('; ')

function forGender(text: string, gender: string): string {
  if (gender === 'male') return text.replace(/ For women,[^.]*\./g, '')
  if (gender === 'female') return text.replace(/ For men,[^.]*\./g, '')
  return text
}

function flowLine(label: string, a: FlowAssessment, gender: string): string {
  const themes = [...new Set([a.stemTenGod, a.branchTenGod])].map((g) => `${god(g)}: ${forGender(TEN_GOD_THEME[g].period, gender)}`)
  const rel = a.relations.length ? ` Interactions: ${semi(a.relations.map((r) => `${r.detail} (your ${r.with.join(' and ')} pillar)`))}.` : ''
  return `${label} ${a.stem}${a.branch} (${STEM_INFO[a.stem].element} over ${BRANCH_INFO[a.branch].element}) ${VERDICT_TEXT[a.verdict]}${rel} Themes: ${themes.join(' ')}`
}

export function baziReading(chart: ChartResult, today = new Date()): Reading {
  const a = chart.analysis
  const dm = chart.dayMaster
  const info = DAY_MASTER[dm.stem]
  const s = a.strength
  const simple: SimplePillar[] = chart.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
  const gender = chart.input.gender
  const sections: ReadingSection[] = []
  const year = today.getFullYear()

  // 1. Day Master
  const dayP = chart.pillars.find((p) => p.key === 'day')!
  sections.push({
    id: 'self',
    title: 'Who you are',
    native: '日主',
    paragraphs: [
      `Your Day Master is ${dm.stem} ${STEM_INFO[dm.stem].pinyin}, ${dm.polarity} ${dm.element} (${ELEMENT_CN[dm.element]}), the image of ${info.image}. ${info.nature}`,
      `Strengths: ${info.strengths} Watch for: ${info.cautions}`,
      `You sit on ${dayP.branch} (${BRANCH_INFO[dayP.branch].animal}), in the "${LIFE_STAGE_EN[dayP.lifeStage] ?? dayP.lifeStage}" stage (${dayP.lifeStage}). The day branch is your spouse palace and your inner self; its hidden stems, ${list(dayP.hidden.map((h) => `${h.stem} ${god(h.tenGod)}`))}, show what you keep close.`,
    ],
  })

  // 2. Strength and useful elements
  const excess = a.elements.filter((e) => e.percent >= 30).map((e) => e.key)
  const missing = a.elements.filter((e) => e.points === 0).map((e) => e.key)
  sections.push({
    id: 'balance',
    title: 'Balance and useful elements',
    native: '旺衰 · 用神',
    paragraphs: [
      `Your Day Master is ${s.label.toLowerCase()}: ${s.supportPercent}% of the chart supports it. Born in ${s.season.branch} month, ${dm.element} is ${({ 旺: 'in command', 相: 'being fed', 休: 'resting', 囚: 'held back', 死: 'at its weakest' } as const)[s.season.state]} (${s.season.state}).`,
      ...s.reasoning,
      `Useful elements: ${list(s.favourable.map((e) => `${e} ${ELEMENT_CN[e]}`))}. Elements to go easy on: ${list(s.unfavourable.map((e) => `${e} ${ELEMENT_CN[e]}`))}.`,
      `Element mix: ${a.elements.map((e) => `${e.key} ${e.percent}%`).join(', ')}.${excess.length ? ` ${list(excess)} dominates.` : ''}${missing.length ? ` ${list(missing)} is absent, so it arrives only through luck pillars and years, and those times bring its themes in strongly.` : ''}`,
    ],
  })

  // 3. Pattern
  sections.push({
    id: 'pattern',
    title: 'Chart structure',
    native: a.pattern.zh,
    paragraphs: [`${a.pattern.en}. ${a.pattern.detail}`, a.pattern.tenGod ? PATTERN_TEXT[a.pattern.tenGod] : ''].filter(Boolean),
  })

  // 4. Ten Gods profile
  const ranked = [...a.tenGods].sort((x, y) => y.percent - x.percent)
  const top = ranked.filter((g) => g.percent >= 10).slice(0, 4)
  const absentStructures = a.structures.filter((x) => x.points === 0).map((x) => x.key)
  sections.push({
    id: 'tengods',
    title: 'Your Ten Gods profile',
    native: '十神',
    paragraphs: [
      'The Ten Gods describe the roles in your life: friends, output, money, authority and support. The strongest ones shape your character most.',
      ...(absentStructures.length
        ? [`Absent in your chart: ${list(absentStructures)}. ${absentStructures.includes('Wealth') ? 'Wealth that is not in the chart is earned through effort and timing rather than coming easily. ' : ''}${absentStructures.includes('Influence') ? 'Without Influence, you prefer freedom to hierarchy and must build your own discipline. ' : ''}${absentStructures.includes('Output') ? 'Without Output, put ideas into concrete form on purpose. ' : ''}${absentStructures.includes('Resource') ? 'Without Resource, you learn by doing and rely on yourself more than on mentors. ' : ''}${absentStructures.includes('Companion') ? 'Without Companions, you work best with a few trusted partners. ' : ''}`.trim()]
        : []),
    ],
    bullets: top.map((g) => `${god(g.key)}, ${g.percent}%: ${TEN_GOD_THEME[g.key].natal}`),
  })

  // 5. Career and wealth
  const struct = (k: string) => a.structures.find((x) => x.key === k)?.percent ?? 0
  const workEls = s.favourable.slice(0, 2)
  const careerLines: string[] = []
  if (struct('Influence') >= 20) careerLines.push('Strong Influence: structured organisations, management, public service and roles with clear rank suit you.')
  if (struct('Output') >= 20) careerLines.push('Strong Output: creative, technical, teaching or performing work where your skills are visible.')
  if (struct('Wealth') >= 20) careerLines.push('Strong Wealth: business, sales, finance and anything with clear targets and rewards.')
  if (struct('Resource') >= 25) careerLines.push('Strong Resource: education, advisory, research, health care and work backed by credentials.')
  if (struct('Companion') >= 30) careerLines.push('Strong Companion: partnerships, self-employment and peer networks, though shared money needs clear rules.')
  sections.push({
    id: 'career',
    title: 'Career and wealth',
    native: '事業 · 財運',
    paragraphs: [
      ...careerLines,
      `Industries that carry your useful elements: ${workEls.map((e) => `${e}: ${ELEMENT_LIFE[e].work}`).join('. ')}.`,
      gender === 'male' || gender === 'female'
        ? `Money is ${dm.element} controlling ${CONTROLS[dm.element]}. ${s.favourable.includes(CONTROLS[dm.element]) ? 'Wealth is a useful element for you, so chasing money and responsibility tends to go well.' : 'Wealth is not your useful element, so build skills and support first and let money follow rather than over-reaching.'}`
        : '',
    ].filter(Boolean),
  })

  // 6. Relationships
  const spouseGods: TenGod[] = gender === 'female' ? ['正官', '七杀'] : ['正财', '偏财']
  const spousePct = a.tenGods.filter((g) => spouseGods.includes(g.key)).reduce((t, g) => t + g.percent, 0)
  const loveStars = a.stars.filter((x) => ['桃花', '紅艷', '紅鸞', '天喜', '孤鸞', '孤辰', '寡宿', '陰差陽錯', '金輿'].includes(x.zh))
  const dayRels = a.interactions.filter((r) => r.pillars.includes('day'))
  sections.push({
    id: 'love',
    title: 'Love and relationships',
    native: '婚姻 · 感情',
    paragraphs: [
      gender === 'unspecified'
        ? 'Set your gender in the form for the spouse star reading.'
        : `Your spouse star is ${list(spouseGods.map(god))}, which makes up ${Math.round(spousePct)}% of the chart. ${spousePct === 0 ? 'It is hidden from view, so relationships often come through timing: watch the years and luck pillars that bring it.' : spousePct >= 20 ? 'It is prominent, so partners play a big part in your life and you may meet several strong candidates.' : 'It is present in moderate amounts, which suits a steady partnership.'}`,
      `Your spouse palace is ${dayP.branch} ${BRANCH_INFO[dayP.branch].animal}, ${BRANCH_INFO[dayP.branch].element}. ${s.favourable.includes(BRANCH_INFO[dayP.branch].element) ? 'Its element is useful to you, a sign of a supportive partner.' : s.unfavourable.includes(BRANCH_INFO[dayP.branch].element) ? 'Its element is not one of your useful elements, so give and take in the relationship matters.' : ''}`,
      dayRels.length ? `Your day branch is involved in: ${list(dayRels.map((r) => `${r.en} ${r.zh} (${r.detail})`))}. ${dayRels.some((r) => r.tone === 'tension') ? 'Tension on the spouse palace asks for patience and clear communication at home.' : 'Harmony on the spouse palace is a good sign for partnership.'}` : '',
    ].filter(Boolean),
    bullets: loveStars.map((x) => `${x.en} ${x.zh} in the ${PILLAR_EN[x.pillar]} pillar: ${x.meaning}`),
  })

  // 7. Health
  const weakEl = a.elements.filter((e) => e.percent < 8).map((e) => e.key)
  const strongEl = a.elements.filter((e) => e.percent >= 30).map((e) => e.key)
  sections.push({
    id: 'health',
    title: 'Health tendencies',
    native: '健康',
    paragraphs: [
      'Traditional Chinese medicine links each element to organs. Elements that are very strong or very weak in the chart point to systems to look after. This is tradition, not medical advice.',
      ...strongEl.map((e) => `${e} is very strong: look after the ${ELEMENT_LIFE[e].organs}, and also the organs of ${CONTROLS[e]}, which ${e} presses on (${ELEMENT_LIFE[CONTROLS[e]].organs}).`),
      ...weakEl.map((e) => `${e} is weak: support the ${ELEMENT_LIFE[e].organs}.`),
    ],
  })

  // 8. Family and life stages
  sections.push({
    id: 'family',
    title: 'Family and the stages of life',
    native: '六親 · 宮位',
    paragraphs: ['Each pillar stands for a part of life. The Ten God on each pillar colours that area.'],
    bullets: chart.pillars.map((p) => {
      const g = p.stemTenGod ?? p.hidden[0].tenGod
      const tone = s.favourable.includes(p.stemElement) ? 'supportive' : s.unfavourable.includes(p.stemElement) ? 'demanding' : 'neutral'
      return `${p.key[0].toUpperCase() + p.key.slice(1)} pillar ${p.stem}${p.branch}, ${PILLAR_LIFE[p.key]}: ${god(g)}${p.stemTenGod ? '' : ' (from the branch)'}, ${tone}. ${TEN_GOD_THEME[g].short[0].toUpperCase() + TEN_GOD_THEME[g].short.slice(1)} mark this area.`
    }),
  })

  // 9. Stars
  const caution = new Set(['羊刃', '劫煞', '亡神', '災煞', '天羅地網', '十惡大敗', '孤辰', '寡宿', '孤鸞', '陰差陽錯'])
  const good = a.stars.filter((x) => !caution.has(x.zh))
  const bad = a.stars.filter((x) => caution.has(x.zh))
  sections.push({
    id: 'stars',
    title: 'Symbolic stars',
    native: '神煞',
    paragraphs: [
      `You have ${good.length} helpful stars and ${bad.length} to handle with care. Stars add detail; they never outweigh the balance of elements.`,
      a.kongWang.hits.length
        ? `Void (空亡) falls on your ${list(a.kongWang.hits.map((h) => `${h.pillar} pillar (${h.branch})`))}. What that pillar stands for can feel empty or delayed until a year or luck pillar fills it.`
        : `No natal pillar falls in the Void (空亡 ${a.kongWang.byDay.join('')}).`,
    ],
    bullets: [...good, ...bad].map((x) => `${x.en} ${x.zh}, ${x.pillar} pillar (${x.branch}): ${x.meaning}`),
  })

  // 10. Interactions
  if (a.interactions.length)
    sections.push({
      id: 'interactions',
      title: 'Combinations and clashes in your chart',
      native: '刑沖合害',
      paragraphs: ['These show built-in harmony and friction between areas of life.'],
      bullets: a.interactions.map((r) => `${r.en} ${r.zh}, ${list(r.pillars.map((k) => `${k}`))} pillars: ${r.detail}. ${r.tone === 'harmony' ? 'Cooperation between these areas.' : r.tone === 'tension' ? 'Friction or change between these areas.' : 'Mixed effects.'}`),
    })

  // 11. Luck pillars
  if (chart.luck) {
    const cur = chart.luck.pillars.find((l) => year >= l.startYear && year <= l.endYear)
    const next = cur ? chart.luck.pillars.find((l) => l.index === cur.index + 1) : chart.luck.pillars[0]
    const lines: string[] = [
      `Your luck pillars run ${chart.luck.forward ? 'forwards' : 'backwards'} in ten-year steps from ${chart.luck.startDate.year}.`,
    ]
    if (cur) lines.push(flowLine(`Now, ${cur.startYear} to ${cur.endYear}, the luck pillar`, assessPillar(cur.stem, cur.branch, simple, s), gender))
    if (next) lines.push(flowLine(`Next, ${next.startYear} to ${next.endYear},`, assessPillar(next.stem, next.branch, simple, s), gender))
    const all = chart.luck.pillars.map((l) => ({ l, f: assessPillar(l.stem, l.branch, simple, s) }))
    const best = all.filter((x) => x.f.verdict === 'favourable').map((x) => `${x.l.startYear} to ${x.l.endYear} (${x.l.stem}${x.l.branch})`)
    sections.push({
      id: 'luck',
      title: 'Ten-year luck',
      native: '大運',
      tone: cur ? assessPillar(cur.stem, cur.branch, simple, s).verdict : undefined,
      paragraphs: lines,
      bullets: best.length ? [`Your strongest decades: ${list(best)}.`] : undefined,
    })
  }

  // 12. Years ahead
  const yrs = [year, year + 1, year + 2].map((y) => ({ y, ...yearGanZhi(y) }))
  sections.push({
    id: 'years',
    title: 'The years ahead',
    native: '流年',
    paragraphs: yrs.map((x) => flowLine(`${x.y}, the year`, assessPillar(x.stem, x.branch, simple, s), gender)),
  })

  // 13. Practical advice
  const fav = s.favourable
  sections.push({
    id: 'advice',
    title: 'Practical advice',
    native: '開運',
    paragraphs: ['Bring more of your useful elements into daily life, and less of the others.'],
    bullets: [
      `Colours: ${semi(fav.map((e) => ELEMENT_LIFE[e].colours))}.`,
      `Directions to face or travel: ${list(fav.map((e) => ELEMENT_LIFE[e].direction))}${a.mingGua ? `. Your Ming Gua is ${a.mingGua.number} ${a.mingGua.trigram} (${a.mingGua.group} group): your best direction is ${a.mingGua.bestDirection}` : ''}.`,
      `Numbers: ${semi(fav.map((e) => ELEMENT_LIFE[e].numbers))}.`,
      `Habits: ${semi(fav.map((e) => ELEMENT_LIFE[e].habits))}.`,
      `Go easy on these as main colours: ${semi(s.unfavourable.map((e) => ELEMENT_LIFE[e].colours))}.`,
      `Helpful people: those whose Day Master or birth year element is ${list(fav)}.`,
    ],
  })

  if (chart.palaces.length)
    sections.push({
      id: 'palaces',
      title: 'Hidden palaces',
      native: '胎元 · 命宮',
      paragraphs: ['These secondary pillars add depth to the main chart.'],
      bullets: chart.palaces.map((p) => `${p.en} ${p.zh} ${p.pillar} (${p.naYin}): ${p.meaning}`),
    })

  const headline = `${dm.stem} ${dm.element} Day Master, ${s.label.toLowerCase()}, ${a.pattern.en}. Useful elements: ${list(fav)}.`
  return { system: 'bazi', headline, sections }
}

export const STRUCTURE_OF_GOD = STRUCTURE_OF
export type { Element }
