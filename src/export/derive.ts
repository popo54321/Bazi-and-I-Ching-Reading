// Standard Bazi lookup tables and derived facts.
import type { Element, Stem, Branch, PillarInput, BaziChartInput, LuckPillarInput } from "./types";
import { STEM_INFO, BRANCH_INFO, splitGanZhi } from "../shared/ganzhi";
import { LunarUtil, Solar } from "lunar-typescript";
import { analyseChart, palaces } from "../shared/analysis";
import { assessPillar } from "../shared/flow";
import { dateAtOffset } from "../core/time";

// Tables are shared with the chart generator so both use the same hidden stems.
export const STEMS = STEM_INFO;
export const BRANCHES = BRANCH_INFO;

const STEM_ORDER = Object.keys(STEMS) as Stem[];
const BRANCH_ORDER = Object.keys(BRANCHES) as Branch[];
const ELEMENTS: Element[] = ["Wood", "Fire", "Earth", "Metal", "Water"];
const produces = (e: Element): Element => ELEMENTS[(ELEMENTS.indexOf(e) + 1) % 5];
const controls = (e: Element): Element => ELEMENTS[(ELEMENTS.indexOf(e) + 2) % 5];

export type TenGod =
  | "Friend 比肩" | "Rob Wealth 劫財"
  | "Eating God 食神" | "Hurting Officer 傷官"
  | "Indirect Wealth 偏財" | "Direct Wealth 正財"
  | "Seven Killings 七殺" | "Direct Officer 正官"
  | "Indirect Resource 偏印" | "Direct Resource 正印";

/** Ten God of `other` relative to the Day Master `dm`. */
export function tenGod(dm: Stem, other: Stem): TenGod {
  const a = STEMS[dm], b = STEMS[other];
  const same = a.polarity === b.polarity;
  if (b.element === a.element) return same ? "Friend 比肩" : "Rob Wealth 劫財";
  if (b.element === produces(a.element)) return same ? "Eating God 食神" : "Hurting Officer 傷官";
  if (b.element === controls(a.element)) return same ? "Indirect Wealth 偏財" : "Direct Wealth 正財";
  if (a.element === controls(b.element)) return same ? "Seven Killings 七殺" : "Direct Officer 正官";
  return same ? "Indirect Resource 偏印" : "Direct Resource 正印";
}

export interface DerivedPillar {
  stem: Stem;
  branch: Branch;
  stemPinyin: string;
  branchPinyin: string;
  stemElement: string; // e.g. "Yang Wood"
  branchElement: string;
  animal: string;
  /** Ten God of the stem; null for the Day pillar stem (it is the Day Master). */
  stemTenGod: TenGod | null;
  hiddenStems: { stem: Stem; element: string; tenGod: TenGod }[];
}

export function derivePillar(p: PillarInput, dm: Stem, isDay = false): DerivedPillar {
  const s = STEMS[p.stem], b = BRANCHES[p.branch];
  return {
    stem: p.stem,
    branch: p.branch,
    stemPinyin: s.pinyin,
    branchPinyin: b.pinyin,
    stemElement: `${s.polarity} ${s.element}`,
    branchElement: `${b.polarity} ${b.element}`,
    animal: b.animal,
    stemTenGod: isDay ? null : tenGod(dm, p.stem),
    hiddenStems: b.hidden.map((h) => ({
      stem: h,
      element: `${STEMS[h].polarity} ${STEMS[h].element}`,
      tenGod: tenGod(dm, h),
    })),
  };
}

/**
 * Two simple element tallies:
 * - visible: the stems plus each branch's own element (8 characters, 6 if no hour)
 * - withHidden: stems count 1, hidden stems weighted main 1 / middle 0.5 / residual 0.3
 *   (a common weighting; schools differ, so treat as a rough guide).
 */
export function elementCounts(pillars: PillarInput[]) {
  const visible: Record<Element, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  const withHidden: Record<Element, number> = { Wood: 0, Fire: 0, Earth: 0, Metal: 0, Water: 0 };
  const weights = [1, 0.5, 0.3];
  for (const p of pillars) {
    visible[STEMS[p.stem].element]++;
    visible[BRANCHES[p.branch].element]++;
    withHidden[STEMS[p.stem].element]++;
    BRANCHES[p.branch].hidden.forEach((h, i) => {
      withHidden[STEMS[h].element] = Math.round((withHidden[STEMS[h].element] + weights[i]) * 10) / 10;
    });
  }
  return { visible, withHidden };
}

/**
 * Year pillar in force at an instant. The Bazi year starts at the exact moment of
 * 立春 (Start of Spring, 3–5 February). lunar-typescript reckons solar terms in
 * Beijing time, so the instant is read there.
 */
export function yearPillarFor(date: Date): PillarInput {
  const bj = dateAtOffset(date.getTime(), 8);
  const lunar = Solar.fromYmdHms(
    bj.getUTCFullYear(), bj.getUTCMonth() + 1, bj.getUTCDate(),
    bj.getUTCHours(), bj.getUTCMinutes(), bj.getUTCSeconds(),
  ).getLunar();
  return splitGanZhi(lunar.getYearInGanZhiExact());
}

/** The Gregorian year whose Start of Spring began the Bazi year in force at `date`. */
export function baziYearFor(date: Date): number {
  const y = date.getUTCFullYear();
  const p = yearPillarFor(date);
  const sameAsCalendar = STEM_ORDER[(((y - 4) % 10) + 10) % 10] === p.stem && BRANCH_ORDER[(((y - 4) % 12) + 12) % 12] === p.branch;
  return sameAsCalendar ? y : y - 1;
}

/**
 * Current 10-year luck pillar. Uses exact start dates when every pillar has one,
 * otherwise the start year.
 */
export function currentLuckPillar(luck: LuckPillarInput[] | undefined, asOf: Date): LuckPillarInput | null {
  if (!luck?.length) return null;
  const sorted = [...luck].sort((a, b) => a.startYear - b.startYear);
  const byDate = sorted.every((l) => l.startDate);
  const today = asOf.toISOString().slice(0, 10);
  const year = asOf.getUTCFullYear();
  let current: LuckPillarInput | null = null;
  for (const l of sorted) if (byDate ? l.startDate! <= today : l.startYear <= year) current = l;
  return current;
}

export function deriveChart(chart: BaziChartInput, asOf: Date) {
  const dm = chart.pillars.day.stem;
  const present = [chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour].filter(
    (p): p is PillarInput => p !== null,
  );
  const thisYear = yearPillarFor(asOf);
  const luck = currentLuckPillar(chart.luckPillars, asOf);
  const simple = (["year", "month", "day", "hour"] as const)
    .filter((k) => chart.pillars[k])
    .map((k) => ({ key: k, stem: chart.pillars[k]!.stem, branch: chart.pillars[k]!.branch }));
  const birthYear = Number(chart.subject.birth.localDateTime.slice(0, 4)) || undefined;
  const lifeStageOf = (stem: Stem, branch: Branch) => {
    const order = BRANCH_ORDER;
    const start: Record<Stem, Branch> = { 甲: "亥", 乙: "午", 丙: "寅", 丁: "酉", 戊: "寅", 己: "酉", 庚: "巳", 辛: "子", 壬: "申", 癸: "卯" };
    const names = ["长生", "沐浴", "冠带", "临官", "帝旺", "衰", "病", "死", "墓", "绝", "胎", "养"];
    const s0 = order.indexOf(start[stem]);
    const at = order.indexOf(branch);
    return names[STEMS[stem].polarity === "Yang" ? (at - s0 + 12) % 12 : (s0 - at + 12) % 12];
  };
  const analysis = analyseChart(simple, { gender: chart.subject.gender, birthYear, lifeStage: lifeStageOf });
  const naYin = (gz: string) => (LunarUtil.NAYIN as Record<string, string>)[gz] ?? "";
  return {
    dayMaster: { stem: dm, pinyin: STEMS[dm].pinyin, element: `${STEMS[dm].polarity} ${STEMS[dm].element}` },
    pillars: {
      year: derivePillar(chart.pillars.year, dm),
      month: derivePillar(chart.pillars.month, dm),
      day: derivePillar(chart.pillars.day, dm, true),
      hour: chart.pillars.hour ? derivePillar(chart.pillars.hour, dm) : null,
    },
    elementCounts: elementCounts(present),
    luckPillars: (chart.luckPillars ?? []).map((l) => ({
      startAge: l.startAge,
      startYear: l.startYear,
      ...derivePillar(l, dm),
    })),
    currentLuckPillar: luck ? { startAge: luck.startAge, startYear: luck.startYear, ...derivePillar(luck, dm) } : null,
    currentYear: { gregorianYear: baziYearFor(asOf), ...derivePillar(thisYear, dm) },
    /** Added in v1 as an optional extra: strength, useful elements, pattern, stars, interactions. */
    analysis,
    palaces: palaces(simple, naYin),
    outlook: {
      currentLuck: luck ? assessPillar(luck.stem, luck.branch, simple, analysis.strength) : null,
      currentYear: assessPillar(thisYear.stem, thisYear.branch, simple, analysis.strength),
    },
  };
}
