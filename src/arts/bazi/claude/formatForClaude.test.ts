import { describe, expect, it } from "vitest";
import { formatChartForClaude, buildClaudePayload, tenGod, SCHEMA_VERSION } from "./index.ts";
import { yearPillarFor, elementCounts } from "./derive.ts";
import type { BaziChartInput } from "./types.ts";

// Synthetic chart: pillars are chosen to exercise the tables, not taken from a real birth date.
const chart: BaziChartInput = {
  subject: {
    name: "Test",
    gender: "male",
    birth: { localDateTime: "1990-05-17T14:30", timezone: "Asia/Bangkok", location: { name: "Bangkok" }, hourKnown: true },
  },
  pillars: {
    year: { stem: "庚", branch: "午" },
    month: { stem: "辛", branch: "巳" },
    day: { stem: "甲", branch: "寅" },
    hour: { stem: "辛", branch: "未" },
  },
  luckPillars: [
    { startAge: 4, startYear: 1994, stem: "壬", branch: "午" },
    { startAge: 34, startYear: 2024, stem: "乙", branch: "酉" },
    { startAge: 44, startYear: 2034, stem: "丙", branch: "戌" },
  ],
  notes: ["Synthetic test chart"],
};
const asOf = new Date("2026-12-15T00:00:00Z");

describe("tenGod", () => {
  it("matches the standard relations for a 甲 Day Master", () => {
    expect(tenGod("甲", "甲")).toBe("Friend 比肩");
    expect(tenGod("甲", "乙")).toBe("Rob Wealth 劫財");
    expect(tenGod("甲", "丙")).toBe("Eating God 食神");
    expect(tenGod("甲", "丁")).toBe("Hurting Officer 傷官");
    expect(tenGod("甲", "戊")).toBe("Indirect Wealth 偏財");
    expect(tenGod("甲", "己")).toBe("Direct Wealth 正財");
    expect(tenGod("甲", "庚")).toBe("Seven Killings 七殺");
    expect(tenGod("甲", "辛")).toBe("Direct Officer 正官");
    expect(tenGod("甲", "壬")).toBe("Indirect Resource 偏印");
    expect(tenGod("甲", "癸")).toBe("Direct Resource 正印");
  });
  it("works for a Yin Day Master", () => {
    expect(tenGod("癸", "戊")).toBe("Direct Officer 正官");
    expect(tenGod("癸", "丁")).toBe("Indirect Wealth 偏財");
  });
});

describe("yearPillarFor", () => {
  it("gives known years", () => {
    expect(yearPillarFor(new Date("2026-06-01Z"))).toEqual({ stem: "丙", branch: "午" });
    expect(yearPillarFor(new Date("2024-06-01Z"))).toEqual({ stem: "甲", branch: "辰" });
    expect(yearPillarFor(new Date("1984-06-01Z"))).toEqual({ stem: "甲", branch: "子" });
  });
  it("uses the previous year before Li Chun", () => {
    expect(yearPillarFor(new Date("2026-01-20Z"))).toEqual({ stem: "乙", branch: "巳" });
  });
  it("turns at the exact Start of Spring, not a fixed 4 February", () => {
    // 立春 2027 is on 4 February at 09:46 Beijing time (01:46 UTC).
    expect(yearPillarFor(new Date("2027-02-04T01:30Z"))).toEqual({ stem: "丙", branch: "午" });
    expect(yearPillarFor(new Date("2027-02-04T02:00Z"))).toEqual({ stem: "丁", branch: "未" });
  });
});

describe("elementCounts", () => {
  it("counts stems and branches", () => {
    const { visible } = elementCounts([chart.pillars.year, chart.pillars.month, chart.pillars.day, chart.pillars.hour!]);
    expect(visible).toEqual({ Wood: 2, Fire: 2, Earth: 1, Metal: 3, Water: 0 });
  });
});

describe("buildClaudePayload", () => {
  it("is versioned and picks the current luck pillar", () => {
    const p = buildClaudePayload(chart, asOf);
    expect(p.schema).toBe(SCHEMA_VERSION);
    expect(p.derived.currentLuckPillar?.startYear).toBe(2024);
    expect(p.derived.pillars.day.stemTenGod).toBeNull();
    expect(p.derived.pillars.day.hiddenStems.map((h) => h.stem)).toEqual(["甲", "丙", "戊"]);
  });
  it("round-trips through JSON", () => {
    const p = buildClaudePayload(chart, asOf);
    expect(JSON.parse(JSON.stringify(p))).toEqual(p);
  });
});

describe("formatChartForClaude", () => {
  it("includes prompt, table, and a parseable JSON block", () => {
    const text = formatChartForClaude(chart, { asOf, question: "Should I change jobs next year?" });
    expect(text).toContain("You are an experienced Bazi");
    expect(text).toContain("Should I change jobs next year?");
    expect(text).toContain("| | Hour | Day | Month | Year |");
    expect(text).toContain("← current");
    const json = text.split("```json\n")[1].split("\n```")[0];
    const parsed = JSON.parse(json);
    expect(parsed.schema).toBe("bazi-chart/v1");
    expect(parsed.derived).toBeUndefined();
    expect(parsed.input.pillars.day).toEqual({ stem: "甲", branch: "寅" });
  });
  it("handles an unknown hour", () => {
    const noHour: BaziChartInput = {
      ...chart,
      subject: { ...chart.subject, birth: { ...chart.subject.birth, hourKnown: false } },
      pillars: { ...chart.pillars, hour: null },
    };
    const text = formatChartForClaude(noHour, { asOf, replyLanguage: "th" });
    expect(text).toContain("birth hour unknown");
    expect(text).toContain("Reply in Thai");
    expect(text).toContain("| Stem | unknown |");
  });
});
