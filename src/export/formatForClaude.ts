// Builds the text a user pastes into a Claude chat: a reading prompt, a
// human-readable chart, and a machine-readable JSON block.
// The JSON block (`buildClaudePayload`) is the stable contract a future Claude
// connector can return as-is, so keep `schema` versioned and only add fields.
import type { BaziChartInput, ExportOptions } from "./types";
import { deriveChart, type DerivedPillar } from "./derive";

export const SCHEMA_VERSION = "bazi-chart/v1" as const;

export interface ClaudePayload {
  schema: typeof SCHEMA_VERSION;
  generatedAt: string;
  subject: BaziChartInput["subject"];
  input: { pillars: BaziChartInput["pillars"]; luckPillars: NonNullable<BaziChartInput["luckPillars"]> };
  /** Optional: always present from buildClaudePayload, left out of the pasted text. */
  derived?: ReturnType<typeof deriveChart>;
  notes: string[];
}

export function buildClaudePayload(chart: BaziChartInput, asOf: Date = new Date()): ClaudePayload & { derived: ReturnType<typeof deriveChart> } {
  return {
    schema: SCHEMA_VERSION,
    generatedAt: asOf.toISOString(),
    subject: chart.subject,
    input: { pillars: chart.pillars, luckPillars: chart.luckPillars ?? [] },
    derived: deriveChart(chart, asOf),
    notes: chart.notes ?? [],
  };
}

const LANG_NAME = { en: "British English", th: "Thai" } as const;

function pillarCell(p: DerivedPillar | null): string[] {
  if (!p) return ["unknown", "unknown", "unknown", "unknown"];
  return [
    `${p.stem} ${p.stemPinyin} (${p.stemElement})`,
    `${p.branch} ${p.branchPinyin} (${p.branchElement}, ${p.animal})`,
    p.stemTenGod ?? "Day Master",
    p.hiddenStems.map((h) => `${h.stem} ${h.tenGod}`).join(", "),
  ];
}

export function readingPrompt(opts: ExportOptions = {}): string {
  const lang = LANG_NAME[opts.replyLanguage ?? "en"];
  const lines = [
    "You are an experienced Bazi (Four Pillars of Destiny) reader. Below is my chart, calculated by my Bazi app.",
    "",
    "How to read it:",
    "- Treat the pillars as correct. Do not recalculate them from the birth date. If something looks inconsistent, point it out instead.",
    "- If the hour pillar is unknown, say which conclusions depend on it.",
    "- Start with the Day Master and judge its strength (season, roots, support), then name the useful and unfavourable elements and why.",
    "- Explain the main Ten Gods patterns and any notable clashes, combinations or punishments between branches.",
    "- Cover character, career and money, relationships, and health tendencies in practical terms.",
    "- Then read the current 10-year luck pillar and the current year against the natal chart.",
    "- Be clear about what is traditional interpretation and what is your judgement. Avoid fatalistic statements.",
    "- Keep this chart in mind for the rest of our conversation; I will ask follow-up questions and use it for planning.",
    `- Reply in ${lang}, in plain language, explaining any Bazi term the first time you use it.`,
  ];
  if (opts.question?.trim()) lines.push("", "My question or current situation:", opts.question.trim());
  return lines.join("\n");
}

export function formatChartForClaude(chart: BaziChartInput, opts: ExportOptions = {}): string {
  const asOf = opts.asOf ?? new Date();
  const payload = buildClaudePayload(chart, asOf);
  const d = payload.derived;
  const b = chart.subject.birth;

  const cols = [d.pillars.hour, d.pillars.day, d.pillars.month, d.pillars.year].map(pillarCell);
  const rowNames = ["Stem", "Branch", "Stem Ten God", "Hidden stems"];
  const table = [
    "| | Hour | Day | Month | Year |",
    "|---|---|---|---|---|",
    ...rowNames.map((r, i) => `| ${r} | ${cols.map((c) => c[i]).join(" | ")} |`),
  ].join("\n");

  const fmtCounts = (c: Record<string, number>) => Object.entries(c).map(([k, v]) => `${k} ${v}`).join(", ");

  const luck = d.luckPillars.length
    ? d.luckPillars
        .map((l) => {
          const mark = d.currentLuckPillar?.startYear === l.startYear ? " ← current" : "";
          return `- Age ${l.startAge} (${l.startYear}): ${l.stem}${l.branch} ${l.stemPinyin} ${l.branchPinyin}, stem ${l.stemTenGod}${mark}`;
        })
        .join("\n")
    : "- Not provided";

  const birthLine = [
    `${b.localDateTime} (${b.timezone})`,
    b.location?.name,
    b.hourKnown ? null : "birth hour unknown",
    b.solarTimeCorrected ? "true solar time applied" : null,
  ]
    .filter(Boolean)
    .join(", ");

  const sections = [
    readingPrompt(opts),
    "",
    "## My Bazi chart",
    "",
    chart.subject.name ? `Name: ${chart.subject.name}` : null,
    chart.subject.gender && chart.subject.gender !== "unspecified" ? `Gender: ${chart.subject.gender}` : null,
    `Birth: ${birthLine}`,
    `Day Master: ${d.dayMaster.stem} ${d.dayMaster.pinyin} (${d.dayMaster.element})`,
    "",
    table,
    "",
    `Element count (visible stems and branches): ${fmtCounts(d.elementCounts.visible)}`,
    `Element count (including hidden stems, weighted 1 / 0.5 / 0.3): ${fmtCounts(d.elementCounts.withHidden)}`,
    `Element share (10-point scheme, month branch doubled): ${d.analysis.elements.map((e) => `${e.key} ${e.percent}%`).join(", ")}`,
    `Ten Gods share: ${d.analysis.tenGods.filter((g) => g.points).map((g) => `${g.en} ${g.percent}%`).join(", ")}`,
    "",
    "### The app's own analysis (check it, do not just repeat it)",
    `Day Master strength: ${d.analysis.strength.label} (${d.analysis.strength.supportPercent}% support; month ${d.analysis.strength.season.branch} ${d.analysis.strength.season.element}, ${d.analysis.strength.season.state})`,
    `Favourable elements: ${d.analysis.strength.favourable.join(", ")}. Unfavourable: ${d.analysis.strength.unfavourable.join(", ")}`,
    `Pattern: ${d.analysis.pattern.zh} ${d.analysis.pattern.en}`,
    `Symbolic stars: ${d.analysis.stars.map((s) => `${s.zh} ${s.en} in ${s.pillar}`).join("; ") || "none"}`,
    `Void branches (空亡): by day ${d.analysis.kongWang.byDay.join("")}, by year ${d.analysis.kongWang.byYear.join("")}`,
    `Interactions inside the chart: ${d.analysis.interactions.map((r) => `${r.zh} ${r.detail} (${r.pillars.join("+")})`).join("; ") || "none"}`,
    `Palaces: ${d.palaces.map((p) => `${p.zh} ${p.pillar} ${p.naYin}`).join("; ")}`,
    d.analysis.mingGua ? `Ming Gua: ${d.analysis.mingGua.number} ${d.analysis.mingGua.trigram}, ${d.analysis.mingGua.group} group, best direction ${d.analysis.mingGua.bestDirection}` : null,
    "",
    "### Luck pillars",
    luck,
    "",
    `Current year ${d.currentYear.gregorianYear} (Bazi year from 立春 Start of Spring): ${d.currentYear.stem}${d.currentYear.branch} ${d.currentYear.stemPinyin} ${d.currentYear.branchPinyin}, stem ${d.currentYear.stemTenGod}`,
    `App's outlook: current luck pillar ${d.outlook.currentLuck?.verdict ?? "n/a"}, current year ${d.outlook.currentYear.verdict}`,
    payload.notes.length ? `\nCalculation notes:\n${payload.notes.map((n) => `- ${n}`).join("\n")}` : null,
    "",
    "### Machine-readable data",
    "```json",
    // Derived facts are already in the table above, so the pasted JSON carries
    // only the inputs to keep it short. Connectors get the full payload.
    JSON.stringify({ ...payload, derived: undefined }, null, 2),
    "```",
  ];
  return sections.filter((s) => s !== null).join("\n");
}
