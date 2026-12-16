// Every word of the Korean Saju reading, kept apart from the rules in reading.ts.
// English is here; Thai is in words.th.ts with the same shape. The reading code
// picks one set with pick(SAJU_WORDS, lang). Korean terms stay in Hangul and
// Hanja in the detailed reading in both languages; plain mode has none.
import type { Lang } from '../../i18n/lang.ts'
import { DAY_MASTER } from '../bazi/texts.ts'
import type { PillarKey } from '../bazi/pillars.ts'
import type { Structure } from '../bazi/strength.ts'
import { BRANCH_INFO, type Branch, type TenGod } from '../../core/ganzhi/index.ts'
import { BRANCH_TTI, GROUP_KO, STAGE_KO, elKo, godKo, gzKo, stageKo } from './korean.ts'
import {
  AREA_PLAIN,
  BODY_PLAIN,
  CHAPTER_TIP,
  ELEMENT_PLAIN,
  GOD_PLAIN,
  GROUP_PLAIN,
  PARTNER_PLAIN,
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
} from './plainTexts.ts'
import { PILLAR_KO } from './chart.ts'
import {
  ELEMENT_FIELDS,
  ELEMENT_HEALTH,
  ELEMENT_LUCK,
  GROUP_TEXT,
  ILGAN,
  MONTH_NAMES,
  NUMBER_WORDS,
  RELATION_TEXT,
  SHINSAL12_TEXT,
  SHINSAL_TEXT,
  SPOUSE_PALACE,
  STAGE_TEXT,
  VERDICT_KO,
  godText,
} from './texts.ts'
import { TH } from './words.th.ts'
import { andList as list } from '../../core/text/index.ts'
import type { SajuWords } from './words.types.ts'

export type { StrengthFacts, Season, YongsinFacts, PatternFacts, LuckLine, SajuWords } from './words.types.ts'

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const pk = (k: PillarKey) => `${PILLAR_KO[k].ko} (${PILLAR_KO[k].en.toLowerCase()} pillar)`
const GROUP_EN: Record<Structure, string> = { Companion: 'peers', Output: 'output', Wealth: 'wealth', Influence: 'authority', Resource: 'resource' }
const groupName = (g: Structure) => `${GROUP_KO[g]} (${GROUP_EN[g]})`
const animal = Object.fromEntries(Object.entries(BRANCH_INFO).map(([b, i]) => [b, i.animal])) as Record<Branch, string>
const GOD_EN: Record<TenGod, string> = {
  比肩: 'companion', 劫财: 'rival', 食神: 'eating god (talent)', 伤官: 'hurting officer (expression)', 偏财: 'indirect wealth',
  正财: 'direct wealth', 七杀: 'seven killings (pressure)', 正官: 'direct officer', 偏印: 'indirect resource', 正印: 'direct resource',
}
const plural = (n: number, one: string, more: string) => (n > 1 ? more : one)

export const EN: SajuWords = {
  list,
  sentence: (x) => `${cap(x)}.`,
  cap,
  ilgan: ILGAN,
  dayMaster: DAY_MASTER,
  stemPlain: STEM_PLAIN,
  animal,
  groupText: GROUP_TEXT,
  groupPlain: GROUP_PLAIN,
  godText,
  godName: GOD_EN,
  stageName: Object.fromEntries(Object.entries(STAGE_KO).map(([k, v]) => [k, v.en])),
  pillarName: { year: PILLAR_KO.year.en, month: PILLAR_KO.month.en, day: PILLAR_KO.day.en, hour: PILLAR_KO.hour.en },
  stageText: STAGE_TEXT,
  stagePlain: STAGE_PLAIN,
  shinsal12Text: SHINSAL12_TEXT,
  shinsalText: SHINSAL_TEXT,
  relationText: RELATION_TEXT,
  spousePalace: SPOUSE_PALACE,
  elementHealth: ELEMENT_HEALTH,
  elementLuck: ELEMENT_LUCK,
  elementPlain: ELEMENT_PLAIN,
  bodyPlain: BODY_PLAIN,
  godPlain: GOD_PLAIN,
  partnerPlain: PARTNER_PLAIN,
  areaPlain: AREA_PLAIN,
  specialPlain: SPECIAL_PLAIN,
  twelvePlain: TWELVE_PLAIN,
  tensionPlain: TENSION_PLAIN,
  verdictPlain: VERDICT_PLAIN,
  yearTip: YEAR_TIP,
  chapterTip: CHAPTER_TIP,
  verdictKo: VERDICT_KO,
  pillar: pk,
  groupName,
  energy,
  colourPlain: unbracket,

  shinsalLine: (h, pillars) => `${h.ko} (${h.hanja}) in your ${pillars}, from ${h.base}: ${SHINSAL_TEXT[h.ko]}.${h.note ? ` ${h.note}` : ''}`,
  seunLine: (y, gender) => {
    const sj = y.samjae ? ` It is your ${y.samjae} (三災) year.` : ''
    return `${y.year} ${gzKo(y.stem, y.branch)}, ${BRANCH_TTI[y.branch]} year (세는나이 ${y.ageKorean}): ${godKo(y.stemGod)} over ${godKo(y.branchGod)}, so ${godText(y.stemGod, gender)}; and ${godText(y.branchGod, gender)}. 12운성 ${stageKo(y.stage)}; 12신살 ${y.byYear} (by year branch). Overall ${VERDICT_KO[y.verdict]}.${sj}${y.relations.length ? ` ${y.relations.join('; ')}.` : ''}`
  },
  relDetail: (r) => r.detail,
  flowRels: (relations) => relations,

  pillars: {
    title: 'Your eight characters',
    plainTitle: 'Your core nature',
    p1: (pillars) =>
      `Saju (사주, "four pillars") is the Korean name for the Four Pillars of Destiny. Your pillars are ${pillars}. Korean readers call the day stem the 일간 (日干, "day master"): it stands for you, and every other character is read against it as one of the 십성 (十星, ten gods).`,
    p2: (o) => `Your 일간 is ${o.char}, ${o.ko}: ${o.yang ? 'yang' : 'yin'} ${elKo(o.el)}, the image of ${o.image}. ${o.nature}`,
    p3: (o) => `You were born in a ${animal[o.branch]} year (${o.tti}띠, ${o.branch}) by the saju calendar, which starts each year at 입춘 (立春, Start of Spring, about 4 February), not at 설날.`,
    plain1: (image, nature) => `At heart you're like ${image}: ${lowerFirst(nature)}`,
    plain2: (b) => `By birth year you are a ${animal[b].toLowerCase()} in the zodiac. This tradition starts each year in early February, not on 1 January.`,
    noTime: 'Your birth time is not known, so the parts that speak of children and later life are left out.',
  },
  character: {
    title: 'Character',
    plainTitle: 'Your personality',
    strengths: (st, c) => `Strengths: ${st} Watch for: ${c}`,
    stage: (o) => `Your day pillar ${o.gz} sits in the 12운성 (十二運星, twelve life stages) stage of ${STAGE_KO[o.stage].ko} (${STAGE_KO[o.stage].hanja}, ${STAGE_KO[o.stage].en.toLowerCase()}): ${o.text}.`,
    groups: (o) => `Of the five 십성 groups, ${groupName(o.first)} leads with ${o.firstPct}% and ${groupName(o.second)} follows with ${o.secondPct}%. ${cap(GROUP_TEXT[o.first].heavy)}.`,
    pattern: (p) => `The month branch decides your 격국 (格局, chart structure): ${p.en} (${p.zh}). ${p.detail}`,
    plainBest: (st, watch) => `Your best qualities: ${lowerFirst(st)} ${watch}`,
  },
  balance: {
    title: 'Five elements and strength',
    plainTitle: 'Your energy balance',
    elements: (es) =>
      `오행 (五行, five elements) by weighted points: ${es.map((e) => `${elKo(e.element)} ${e.percent}%`).join(', ')}. Counting only the eight visible characters: ${es.map((e) => `${elKo(e.element).slice(0, 1)} ${e.count}`).join(', ')}.`,
    testsIntro: `Korean readers judge strength with three tests before counting points:`,
    tests: (reasoning) => reasoning,
    saryeong: (o) => `사령 (司令, the ruling stem): you were born on day ${o.day} after ${o.term}, when the ${o.role} stem ${o.stem} of ${o.branch} rules the month (월률분야). It is your ${o.god}, which colours the whole month's energy.`,
    plainStrong: (very) => `Your core is strong and self-reliant${very ? ', very much so' : ''}. You stand on your own feet and need outlets for your energy more than extra support.`,
    plainWeak: (very) => `Your core is on the gentle side${very ? ', very much so' : ''}. You do best with good backing, rest and allies rather than going it alone.`,
    plainBalanced: 'Your core is well balanced, so you can lead when needed and lean on others when it helps.',
    plainMix: (rich, light) =>
      `Your make-up is rich in ${ELEMENT_PLAIN[rich].word} energy (${ELEMENT_PLAIN[rich].gist}) and light on ${ELEMENT_PLAIN[light].word} energy (${ELEMENT_PLAIN[light].gist}).`,
  },
  yongsin: {
    title: 'Useful element',
    plainTitle: 'What brings out your best',
    intro: `용신 (用神, "the god to use") is the element that best balances your chart. Korean practice weighs two methods.`,
    eokbu: (y) => `억부 (抑扶) method: ${y.eokbuWhy} Result: ${elKo(y.eokbu)}.`,
    johu: (y) => `조후 (調候, climate) method: ${y.johuWhy}`,
    reasoning: (y) => y.reasoning,
    summary: (y) =>
      `Your 용신 is ${elKo(y.yongsin)}, 희신 ${elKo(y.huisin)}, 기신 ${elKo(y.gisin)}, 구신 ${elKo(y.gusin)} and 한신 ${elKo(y.hansin)}. Times, places and people that bring the 용신 and 희신 tend to go well for you; those that bring the 기신 and 구신 ask for more care.`,
    plain1: (yong, hui) => `What balances you most is ${energy(yong)}. Its helper is ${energy(hui)}.`,
    plain2: (habit) => `Easy ways to bring it in: ${habit}.`,
    plain3: (gi) => `Go a little more carefully at times heavy in ${ELEMENT_PLAIN[gi].word} energy (${ELEMENT_PLAIN[gi].gist}).`,
  },
  relations: {
    title: 'Combinations and clashes',
    plainTitle: 'Where life pulls and where it flows',
    intro:
      '합 (合) joins, 충 (沖) clashes, 형 (刑) punishes, 파 (破) breaks, 해 (害) harms and 원진 (怨嗔) resents. Each pillar stands for a part of life: year for ancestors and the wider world, month for parents and work, day for you and your spouse, hour for children and later life.',
    bullet: (r, pillars) => `${r.ko} (${r.hanja}) between your ${pillars}: ${r.detail}. ${cap(RELATION_TEXT[r.ko] ?? '')}.`,
    hub: (hub, others) => `Most of the friction in your life runs through ${AREA_PLAIN[hub]}. It rubs against ${list(others.map((k) => AREA_PLAIN[k]))}.`,
    some: (all) => `There is some friction between ${list(all.map((k) => AREA_PLAIN[k]))}.`,
    effects: (effects) => `In practice that can mean ${list(effects)}. Give these things time and space; forcing them rarely helps.`,
    warmAll: 'On the bright side, the different parts of your life also pull together, so support is never far away.',
    warmSome: (ks) => `On the bright side, ${list(ks.map((k) => AREA_PLAIN[k]))} work well together, so support tends to come from there.`,
    warmOne: (k) => `On the bright side, ${AREA_PLAIN[k]} brings you support.`,
  },
  shinsal: {
    title: 'Symbolic stars',
    plainTitle: 'Special gifts and quirks',
    intro: (yc, dc) =>
      `신살 (神殺) are symbolic stars. Korean teachers today treat them as seasoning, not the main dish: they colour a chart but never override the elements. The 12신살 (twelve stars) are counted from the 삼합 group of a base branch. The old method uses your year branch ${yc}; many modern Korean readers also use the day branch ${dc}. Both are shown.`,
    carries: (pillar, names, texts) => `${cap(pillar)} carries ${list(names)}: ${texts.join('; ')}.`,
    gongmang: (o) =>
      `공망 (空亡, empty branches) by the day pillar: ${o.byDay[0]} and ${o.byDay[1]}; by the year pillar: ${o.byYear[0]} and ${o.byYear[1]}. ${o.hits.length ? `${cap(list(o.hits.map((h) => `your ${h.pillar} ${h.char} is empty by the ${h.by} pillar`)))}. What an empty pillar stands for feels hollow or delayed, though a clash or combination in a later year can "fill" it.` : 'No pillar falls empty, so no area of life is hollowed out.'}`,
    twelve: (o) => `${o.pillar} ${o.char}: ${o.byYear} by year branch, ${o.byDay} by day branch`,
    plainEmpty: (ks) => `${cap(list(ks.map((k) => AREA_PLAIN[k])))} can feel slow or empty at first, though this tends to ease with time.`,
    plainNone: 'No special signs stand out, so your story is told mainly by your core nature and balance.',
  },
  work: {
    title: 'Work and calling',
    plainTitle: 'Work and career',
    lead: (a, b) => `Your leading group, ${groupName(a)}, points to ${GROUP_TEXT[a].work}. The second, ${groupName(b)}, adds ${GROUP_TEXT[b].work}.`,
    fields: (yong, hui) => `Fields of your 용신 ${elKo(yong)} help most: ${ELEMENT_FIELDS[yong]}. Fields of your 희신 ${elKo(hui)} help too: ${ELEMENT_FIELDS[hui]}.`,
    gwanin: 'With 관성 and 인성 together strong, Korean readers call this a 관인상생 (官印相生) tendency: a recognised post, qualifications and a clear ladder suit you better than gambling on your own.',
    siksang: 'With 식상 and 재성 together strong, Korean readers call this 식상생재 (食傷生財): skill turns into money, so freelance work, business or a craft with clients suits you.',
    noPath: 'No single path dominates, so build a career that combines your top two groups rather than following one track.',
    plain1: (g) => `You do well in ${GROUP_PLAIN[g].work}.`,
    plainFields: (e) => `Fields that bring in your balancing energy help most, such as ${list(ELEMENT_FIELDS[e].split(', ').slice(0, 3).map((x) => x.replace(/^and /, '')))}.`,
    plainGwanin: 'A recognised role, qualifications and a clear ladder suit you better than gambling on your own.',
    plainSiksang: 'Your skills turn into money, so freelance work, a business or a craft with clients suits you.',
    plainNoPath: (a, b) => `No single path dominates, so build a career that blends your two strongest sides: ${GROUP_PLAIN[a].name}, and ${GROUP_PLAIN[b].name}.`,
  },
  money: {
    title: 'Money',
    plainTitle: 'Money',
    p1: (o) =>
      `재성 (財星, the wealth star) is the element your 일간 controls: for you that is ${elKo(o.el)}, at ${o.pct}% of the chart${o.at.length ? `, shown in your ${list(o.at)}` : ', with no wealth character in plain sight'}.`,
    jaeda: 'Korean readers call a weak day master with heavy wealth 재다신약 (財多身弱): money is around you, but holding it takes strength. Partnerships, a team or qualifications let you carry more.',
    thin: (lead, el) => `Wealth is thin in the chart, so money comes best through your ${groupName(lead)} strengths rather than by chasing it. Years and luck pillars that bring ${elKo(el)} are your money windows.`,
    saving: 'Keep a steady saving habit; your chart rewards patience more than speculation.',
    plainJaeda: 'Money chances are all around you, but holding on to them takes energy. Teaming up, or building qualifications, lets you carry more.',
    plainThin: (lead) => `Money is not the loudest theme in your life. It tends to come through your strength in ${GROUP_PLAIN[lead].name}, not by chasing it.`,
    plainSaving: 'A steady saving habit suits you better than quick bets.',
  },
  love: {
    title: 'Love and marriage',
    plainTitle: 'Love and partnership',
    p1: (o) => `The day branch ${o.char} is your 배우자궁 (配偶者宮, spouse palace). Its main stem is your ${godKo(o.god)}, which suggests ${SPOUSE_PALACE[o.god]}.`,
    p2: (o) =>
      `Your spouse star (배우자성) as a ${o.male ? 'man is 재성, above all 정재 (正財)' : 'woman is 관성, above all 정관 (正官)'}. It appears in ${o.at.length ? list(o.at) : 'no pillar, so partners come through luck pillars and years that bring it'}.${o.close ? ' Close to the day pillar, so partnership is central to your life.' : ''}`,
    dayRel: (rels, tension) =>
      `Your spouse palace is touched by ${list(rels)}. ${tension ? 'Expect some friction or change at home; space, patience and clear roles help the bond last.' : 'This supports harmony at home.'}`,
    noDayRel: 'Nothing clashes or combines with your spouse palace, so home life is fairly settled.',
    peach: 'Peach blossom stars (도화, 홍염) in the chart add charm and attention from others.',
    noPeach: 'No peach blossom star: love grows from trust and shared life rather than instant attraction.',
    plain1: (o) =>
      `In love you tend to find ${PARTNER_PLAIN[o.god]}.${o.close ? ' Partnership is a central theme in your life.' : o.none ? ' Love often arrives with good timing in particular years rather than being there all along.' : ''}`,
    plainFriction: 'Home life can bring some friction or change. Give each other space and agree clear roles, and the bond lasts.',
    plainHarmony: 'Your home life has a natural harmony.',
    plainSettled: 'Home life tends to be fairly settled.',
    plainCharm: 'You also have a natural charm that draws attention.',
    plainTrust: 'Love grows best from trust and shared everyday life rather than instant sparks.',
  },
  health: {
    title: 'Health tendencies',
    plainTitle: 'Health and energy',
    intro: `Saju links each element to parts of the body. This is a traditional reflection, not medical advice.`,
    excess: (els) => `Strong ${list(els.map(elKo))} links to the ${list(els.map((e) => ELEMENT_HEALTH[e]))}: an area to keep in good balance rather than overwork.`,
    lack: (els) => `Light ${list(els.map(elKo))} links to the ${list(els.map((e) => ELEMENT_HEALTH[e]))}: give these gentle, regular care.`,
    gisin: (el) => `Your 기신 ${elKo(el)} links to the ${ELEMENT_HEALTH[el]}; in years heavy with it, rest more and keep routines steady.`,
    plain1: (ex) =>
      `This is a traditional reflection, not medical advice.${ex.length ? ` Your strong ${list(ex.map((e) => ELEMENT_PLAIN[e].word))} side${plural(ex.length, ' is', 's are')} linked with the ${list(ex.map((e) => BODY_PLAIN[e]))}, so keep ${plural(ex.length, 'it', 'them')} in balance rather than overworking ${plural(ex.length, 'it', 'them')}.` : ''}`,
    plain2: (lack) =>
      `Your lighter ${list(lack.map((e) => ELEMENT_PLAIN[e].word))} side${plural(lack.length, ' is', 's are')} linked with the ${list(lack.map((e) => BODY_PLAIN[e]))}, so give ${plural(lack.length, 'it', 'them')} gentle, regular care.`,
    plain3: `In busy, stressful years, rest more and keep your routines steady.`,
  },
  daeun: {
    title: 'Ten-year luck',
    plainTitle: 'Your ten-year chapters',
    p1: (o) =>
      `대운 (大運, great luck) changes every ten years. Your 대운 run ${o.forward ? 'forwards (순행)' : 'backwards (역행)'}, because ${o.gender === 'male' ? 'a man' : 'a woman'} born in a ${o.yang ? 'yang' : 'yin'} year (${o.yearStem}) runs ${o.forward ? 'forwards' : 'backwards'}. Your 대운수 (大運數, start number) is ${o.daeunsu}: the first 대운 began on ${o.start.day} ${MONTH_NAMES[o.start.month - 1]} ${o.start.year}.`,
    ages: `Ages: Korea moved to 만 나이 (international age, counted from birth) for law and official use in June 2023. Older books and many 만세력 apps still label 대운 with 세는나이 (Korean age, one at birth and one more each new year), which is one or two years higher. Both are given below.`,
    current: (o) => `You are now in the ${o.gz} 대운 (${o.start} to ${o.end}): ${VERDICT_KO[o.verdict]}.`,
    bullet: (p, gender) =>
      `${p.startYear} to ${p.endYear}, 만 ${p.ageMan} / 세는나이 ${p.ageKorean}: ${gzKo(p.stem, p.branch)}, ${godKo(p.stemGod)} over ${godKo(p.branchGod)}, ${stageKo(p.stage)}. ${cap(godText(p.stemGod, gender))}; ${godText(p.branchGod, gender)}. ${VERDICT_KO[p.verdict]}.${p.relations.length ? ` ${p.relations.join('; ')}.` : ''}`,
    plainIntro: 'Life moves in ten-year chapters, each with its own mood.',
    plainCurrent: (p) => `From ${p.startYear} to ${p.endYear} you are in a ${VERDICT_PLAIN[p.verdict]} chapter, with themes of ${GOD_PLAIN[p.stemGod]}. ${CHAPTER_TIP[p.verdict]}`,
    plainNext: (p, cur) => `The ${cur ? 'next' : 'first'} chapter, from ${p.startYear}, looks ${VERDICT_PLAIN[p.verdict]} and brings ${GOD_PLAIN[p.stemGod]}.`,
  },
  year: {
    title: (t, y) => `${t ? 'This year' : 'Next year'}: ${y}`,
    plainTitle: (t, y) => `${t ? 'This year' : 'Next year'} for you (${y})`,
    p1: (s, g) =>
      `${s.year} is a ${gzKo(s.stem, s.branch)} (${BRANCH_TTI[s.branch]}) year, counted from 입춘. Its stem is your ${godKo(s.stemGod)} (${godText(s.stemGod, g)}) and its branch your ${godKo(s.branchGod)} (${godText(s.branchGod, g)}).`,
    p2: (s) => `Your 일간 is at the ${stageKo(s.stage)} stage this year: ${STAGE_TEXT[s.stage]}. By 12신살 the year is your ${s.byYear} (${SHINSAL12_TEXT[s.byYear]}).`,
    p3: (rels) => (rels.length ? `With your chart: ${rels.join('; ')}.` : 'It forms no strong combination or clash with your pillars.'),
    p4: (o) =>
      `${o.brings === 'yong' ? `It brings your 용신 ${elKo(o.y.yongsin)}, a real plus.` : o.brings === 'gi' ? `It brings your 기신 ${elKo(o.y.gisin)}, so pace yourself.` : 'It is neither your 용신 nor your 기신.'} Overall: ${VERDICT_KO[o.verdict]}.`,
    samjae: (kind) => `It is your ${kind} (三災, the three-year misfortune cycle). Be careful with risk, contracts and travel that year, but it is nothing to fear.`,
    plain1: (s) => `${s.year} brings ${GOD_PLAIN[s.stemGod]}, with ${GOD_PLAIN[s.branchGod]} underneath.`,
    plain2: (v, b) =>
      `Overall it looks ${VERDICT_PLAIN[v]}, ${YEAR_TIP[v]}${b === 'yong' ? ' It also brings the energy that balances you, a real plus.' : b === 'gi' ? ' It also brings the energy you handle least well, so pace yourself.' : ''}`,
    plainSamjae: `It is also one of your three careful years in Korean folk belief. Take extra care with risky deals, contracts and travel, but there is no need to fear it.`,
  },
  years: {
    title: 'The next few years',
    plainTitle: 'The years ahead',
    p1: (o) =>
      `삼재 (三災, "three disasters") is a folk belief, still widely checked in Korea, that every twelve years each zodiac group has three careful years. For your ${o.tti} year (${o.branch}) they are the ${list(o.sam.map((b) => `${b.tti} (${b.branch})`))} years: 들삼재 (entering), 눌삼재 (staying) and 날삼재 (leaving). Most Korean almanacs count them from 입춘; some count from 설날.`,
    p2: (next) => `Your next 삼재 years: ${list(next.map((x) => `${x.year} ${x.kind}`))}.`,
    plainGood: (ys) => `Your brighter years ahead are ${list(ys)}, so save big plans for then.`,
    plainNone: (n) => `None of the next ${NUMBER_WORDS[n] ?? n} years stands out as easy, so steady effort pays more than big gambles.`,
    plainHard: (ys) => `Take more care in ${list(ys)}: rest well and check the details before you commit.`,
    plainCareful: (ys) => `Korean folk belief also marks ${list(ys)} as your three careful years. Treat them as a nudge to avoid big risks, not as a reason to worry.`,
  },
  advice: {
    title: 'Practical advice',
    plainTitle: 'Everyday tips',
    elements: (yong, hui) => `Lucky elements: ${elKo(yong)} first, then ${elKo(hui)}.`,
    colours: (yl, hl, gl) => `Lucky colours: ${yl.colour}, and ${hl.colour}. Go easy on ${gl.colour}.`,
    directions: (yl, hl) => `Lucky directions: ${yl.direction}, then ${hl.direction}. Lucky numbers: ${yl.numbers}, and ${hl.numbers}. Your best season: ${yl.season}.`,
    habits: (habit) => `Habits that bring in your 용신: ${habit}.`,
    gwimun: 'With 귀문관살 in the chart, guard your sleep and avoid overstimulation late at night.',
    yeokma: 'With 역마살, travel and change of scene recharge you; a job with movement suits you.',
    moving: `For moving house, Korean custom picks a 손 없는 날 (a lunar day ending in 9 or 0); the Korean calendar tab marks them.`,
    plainColours: (yl, hl, gl) => `Colours that suit you are ${unbracket(yl.colour)}, then ${unbracket(hl.colour)}. Go easy on ${unbracket(gl.colour)}.`,
    plainSeason: (yl) => `Your best season is ${yl.season}, so plan big pushes then. Helpful habits: ${yl.habit}.`,
    plainGwimun: 'Guard your sleep and avoid too much stimulation late at night.',
    plainYeokma: 'Travel and a change of scene recharge you, so build them into your year.',
  },
  headline: (o) => `${o.dayGz} 일주, ${o.strength}; 용신 ${elKo(o.yong)}${o.current ? `; now in ${o.current} 대운` : ''}; ${o.year} ${VERDICT_KO[o.verdict]}`,
  plainHeadline: (o) =>
    `You're like ${o.image}: ${o.trait}, with ${o.core === 'strong' ? 'a strong core' : o.core === 'weak' ? 'a gentle core that does best with support' : 'a well-balanced core'}, and you shine most with ${o.gist}.`,
}

export const SAJU_WORDS: Record<Lang, SajuWords> = { en: EN, th: TH }
