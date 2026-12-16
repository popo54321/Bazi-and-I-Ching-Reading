// How a calendar day's pillar interacts with the user's own natal chart.
// Tables follow common Bazi teaching; schools differ on a few details (marked).

import { type Branch, type Pillar, type Stem, type TenGod, hiddenStems, parsePillar, tenGod } from './ganzhi.ts';

export const pairKey = (a: string, b: string) => [a, b].sort().join('');
const pairs = (list: [string, string, string?][]) => new Map(list.map(([a, b, note]) => [pairKey(a, b), note ?? '']));

export const STEM_COMBINE = pairs([['甲', '己', 'Earth'], ['乙', '庚', 'Metal'], ['丙', '辛', 'Water'], ['丁', '壬', 'Wood'], ['戊', '癸', 'Fire']]);
export const STEM_CLASH = pairs([['甲', '庚'], ['乙', '辛'], ['丙', '壬'], ['丁', '癸']]);

export const SIX_COMBINE = pairs([['子', '丑', 'Earth'], ['寅', '亥', 'Wood'], ['卯', '戌', 'Fire'], ['辰', '酉', 'Metal'], ['巳', '申', 'Water'], ['午', '未', 'Fire/Earth']]);
export const SIX_CLASH = pairs([['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']]);
export const SIX_HARM = pairs([['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']]);
export const DESTRUCTION = pairs([['子', '酉'], ['卯', '午'], ['辰', '丑'], ['未', '戌'], ['寅', '亥'], ['巳', '申']]);
export const PUNISHMENT = pairs([
  ['寅', '巳', 'ungrateful'], ['巳', '申', 'ungrateful'], ['寅', '申', 'ungrateful'],
  ['丑', '戌', 'bullying'], ['戌', '未', 'bullying'], ['丑', '未', 'bullying'],
  ['子', '卯', 'rude'],
]);
export const SELF_PUNISH = new Set(['辰', '午', '酉', '亥']);

export const THREE_HARMONY: [Branch[], string][] = [
  [['申', '子', '辰'], 'Water'], [['亥', '卯', '未'], 'Wood'], [['寅', '午', '戌'], 'Fire'], [['巳', '酉', '丑'], 'Metal'],
];
export const DIRECTIONAL: [Branch[], string][] = [
  [['寅', '卯', '辰'], 'Wood'], [['巳', '午', '未'], 'Fire'], [['申', '酉', '戌'], 'Metal'], [['亥', '子', '丑'], 'Water'],
];

export type PillarName = 'year' | 'month' | 'day' | 'hour';
export type NatalChart = Partial<Record<PillarName, Pillar>> & { day: Pillar };

/** Accepts e.g. { year: '庚午', month: '戊寅', day: '甲子', hour: '丙寅' }; hour optional. */
export function parseChart(input: Partial<Record<PillarName, string>>): NatalChart {
  if (!input.day) throw new Error('The chart needs at least the day pillar');
  const out: Partial<Record<PillarName, Pillar>> = {};
  for (const k of ['year', 'month', 'day', 'hour'] as PillarName[]) {
    const v = input[k];
    if (v) out[k] = parsePillar(v);
  }
  return out as NatalChart;
}

export interface Relation {
  /** e.g. 'stem-combine', 'clash', 'three-harmony'. */
  type: string;
  /** Chinese term. */
  zh: string;
  /** Which natal pillar(s) it touches. */
  with: PillarName[];
  detail: string;
  /** The characters involved, e.g. '甲–己' or '申子辰', so a view can word the relation in another language. */
  chars?: string;
  /** The element formed, or the kind of punishment, as an English key ('Earth', 'bullying'). */
  note?: string;
  /** Rough tone for display only: not a verdict. */
  tone: 'harmony' | 'tension' | 'mixed';
}

export interface DayInteraction {
  dayMaster: Stem;
  stemTenGod: TenGod;
  /** Ten Gods of the day branch's hidden stems, main qi first. */
  branchTenGods: { stem: Stem; tenGod: TenGod }[];
  relations: Relation[];
}

export function interact(day: Pillar, chart: NatalChart): DayInteraction {
  const dm = chart.day.stem;
  const relations: Relation[] = [];
  const natal = (['year', 'month', 'day', 'hour'] as PillarName[]).filter((k) => chart[k]).map((k) => [k, chart[k]!] as const);

  for (const [name, p] of natal) {
    const sk = pairKey(day.stem, p.stem);
    if (STEM_COMBINE.has(sk)) relations.push({ type: 'stem-combine', zh: '天干合', with: [name], detail: `${day.stem}–${p.stem} combine (${STEM_COMBINE.get(sk)})`, chars: `${day.stem}–${p.stem}`, note: STEM_COMBINE.get(sk), tone: 'harmony' });
    if (STEM_CLASH.has(sk)) relations.push({ type: 'stem-clash', zh: '天干冲', with: [name], detail: `${day.stem}–${p.stem} clash`, chars: `${day.stem}–${p.stem}`, tone: 'tension' });

    const bk = pairKey(day.branch, p.branch);
    if (SIX_COMBINE.has(bk)) relations.push({ type: 'six-combine', zh: '六合', with: [name], detail: `${day.branch}–${p.branch} combine (${SIX_COMBINE.get(bk)})`, chars: `${day.branch}–${p.branch}`, note: SIX_COMBINE.get(bk), tone: 'harmony' });
    if (SIX_CLASH.has(bk)) relations.push({ type: 'clash', zh: '六冲', with: [name], detail: `${day.branch}–${p.branch} clash`, chars: `${day.branch}–${p.branch}`, tone: 'tension' });
    if (SIX_HARM.has(bk)) relations.push({ type: 'harm', zh: '六害', with: [name], detail: `${day.branch}–${p.branch} harm`, chars: `${day.branch}–${p.branch}`, tone: 'tension' });
    if (DESTRUCTION.has(bk)) relations.push({ type: 'destruction', zh: '六破', with: [name], detail: `${day.branch}–${p.branch} destruction`, chars: `${day.branch}–${p.branch}`, tone: 'tension' });
    if (PUNISHMENT.has(bk)) relations.push({ type: 'punishment', zh: '刑', with: [name], detail: `${day.branch}–${p.branch} punishment (${PUNISHMENT.get(bk)})`, chars: `${day.branch}–${p.branch}`, note: PUNISHMENT.get(bk), tone: 'tension' });
    if (day.branch === p.branch && SELF_PUNISH.has(day.branch)) relations.push({ type: 'self-punishment', zh: '自刑', with: [name], detail: `${day.branch}–${p.branch} self-punishment`, chars: `${day.branch}–${p.branch}`, tone: 'tension' });

    if (day.stem === p.stem && day.branch === p.branch) relations.push({ type: 'fu-yin', zh: '伏吟', with: [name], detail: `Same pillar as your ${name} pillar (${p.stem}${p.branch})`, chars: `${p.stem}${p.branch}`, tone: 'mixed' });
    if (STEM_CLASH.has(sk) && SIX_CLASH.has(bk)) relations.push({ type: 'fan-yin', zh: '反吟/天克地冲', with: [name], detail: `Stem and branch both clash your ${name} pillar`, chars: `${p.stem}${p.branch}`, tone: 'tension' });
  }

  for (const [groups, type, zh] of [[THREE_HARMONY, 'three-harmony', '三合'], [DIRECTIONAL, 'directional', '三会']] as const) {
    for (const [trio, element] of groups) {
      if (!trio.includes(day.branch)) continue;
      const others = trio.filter((b) => b !== day.branch);
      const hits = others.map((b) => natal.filter(([, p]) => p.branch === b).map(([n]) => n));
      if (hits.every((h) => h.length)) {
        relations.push({ type, zh, with: [...new Set(hits.flat())], detail: `Completes ${trio.join('')} ${element} frame`, chars: trio.join(''), note: element, tone: 'harmony' });
      } else if (type === 'three-harmony' && hits.some((h) => h.length)) {
        // Half frames count only when the cardinal branch (子午卯酉) is involved, in most schools.
        const present = others.filter((_, i) => hits[i].length);
        const cardinal = trio[1];
        if (day.branch === cardinal || present.includes(cardinal)) {
          relations.push({ type: 'half-three-harmony', zh: '半合', with: hits.flat(), detail: `${day.branch}${present.join('')} half ${element} frame`, chars: `${day.branch}${present.join('')}`, note: element, tone: 'harmony' });
        }
      }
    }
  }

  return {
    dayMaster: dm,
    stemTenGod: tenGod(dm, day.stem),
    branchTenGods: hiddenStems(day.branch).map((s) => ({ stem: s, tenGod: tenGod(dm, s) })),
    relations,
  };
}

/** Short one-line summary, e.g. "Direct Wealth · clashes day (子–午)". */
export function summarise(i: DayInteraction): string {
  const parts = [`${i.stemTenGod}/${i.branchTenGods[0].tenGod}`];
  for (const r of i.relations) parts.push(`${r.zh} ${r.with.join('+')}`);
  return parts.join(' · ');
}

