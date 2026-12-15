import { describe, expect, it } from 'vitest';
import { getCalendar, getSolarTerms, hourPillars, interact, parseChart, parsePillar, pillarText, tenGod, toCsv, toMarkdown, formatDateTime } from '../index.ts';

const dayOf = (y: number, m: number, d: number) => pillarText(getCalendar(y, { month: m }).find((x) => x.date.endsWith(`-${String(d).padStart(2, '0')}`))!.day);

describe('day pillars', () => {
  it('matches well-known reference days', () => {
    expect(dayOf(1949, 10, 1)).toBe('甲子');
    expect(dayOf(2000, 1, 1)).toBe('戊午');
    expect(dayOf(2024, 2, 4)).toBe('戊戌');
  });

  it('runs the 60-day cycle without gaps across a year boundary', () => {
    const days = [...getCalendar(2026, { month: 12 }), ...getCalendar(2027, { month: 1 })];
    const STEMS = '甲乙丙丁戊己庚辛壬癸';
    const BR = '子丑寅卯辰巳午未申酉戌亥';
    for (let i = 1; i < days.length; i++) {
      expect(STEMS.indexOf(days[i].day.stem)).toBe((STEMS.indexOf(days[i - 1].day.stem) + 1) % 10);
      expect(BR.indexOf(days[i].day.branch)).toBe((BR.indexOf(days[i - 1].day.branch) + 1) % 12);
    }
  });
});

describe('solar terms', () => {
  it('finds 24 terms for a wide range of years', () => {
    for (const y of [1583, 1700, 1900, 1950, 2000, 2026, 2027, 2100, 2500, 3000, 5000]) {
      expect(getSolarTerms(y, 7)).toHaveLength(24);
    }
  });

  it('gives Start of Spring at the published Beijing time (UTC+8)', () => {
    const lichun = (y: number) => formatDateTime(getSolarTerms(y, 8).find((t) => t.zh === '立春')!.at);
    expect(lichun(2024)).toBe('2024-02-04 16:27');
    expect(lichun(2025)).toBe('2025-02-03 22:10');
    expect(lichun(2026)).toBe('2026-02-04 04:02');
  });

  it('shifts to the user time zone', () => {
    const at = getSolarTerms(2025, 7).find((t) => t.zh === '立春')!.at;
    expect(formatDateTime(at)).toBe('2025-02-03 21:10');
  });
});

describe('month and year pillars', () => {
  it('changes month and year at Start of Spring 2027, local time', () => {
    const feb = getCalendar(2027, { month: 2, utcOffset: 7 });
    const d4 = feb[3];
    expect(pillarText(d4.month)).toBe('辛丑');
    expect(pillarText(d4.year)).toBe('丙午');
    expect(d4.monthChange?.at).toBe('08:46');
    expect(pillarText(d4.monthChange!.month)).toBe('壬寅');
    expect(pillarText(d4.monthChange!.year)).toBe('丁未');
    expect(pillarText(feb[4].month)).toBe('壬寅');
  });

  it('can move the change to another date when the term is near midnight', () => {
    // 2025 Start of Spring is 22:10 Beijing time: 3 Feb in UTC+7, but 4 Feb (00:10) in UTC+10.
    const at10 = getCalendar(2025, { month: 2, utcOffset: 10 });
    expect(at10[3].monthChange?.at).toBe('00:10');
    const at7 = getCalendar(2025, { month: 2, utcOffset: 7 });
    expect(at7[2].monthChange?.at).toBe('21:10');
  });

  it('has exactly 12 month changes in a year', () => {
    expect(getCalendar(2030).filter((d) => d.monthChange)).toHaveLength(12);
  });
});

describe('hour pillars', () => {
  it('follows the Five Rats rule', () => {
    const h = hourPillars('甲');
    expect(pillarText(h[0].pillar)).toBe('甲子');
    expect(pillarText(h[1].pillar)).toBe('乙丑');
    expect(pillarText(h[12].pillar)).toBe('丙子');
    expect(pillarText(hourPillars('戊')[0].pillar)).toBe('壬子');
  });
});

describe('interactions', () => {
  it('computes Ten Gods for a Jia Day Master', () => {
    expect(tenGod('甲', '甲')).toBe('比肩');
    expect(tenGod('甲', '乙')).toBe('劫财');
    expect(tenGod('甲', '丙')).toBe('食神');
    expect(tenGod('甲', '丁')).toBe('伤官');
    expect(tenGod('甲', '戊')).toBe('偏财');
    expect(tenGod('甲', '己')).toBe('正财');
    expect(tenGod('甲', '庚')).toBe('七杀');
    expect(tenGod('甲', '辛')).toBe('正官');
    expect(tenGod('甲', '壬')).toBe('偏印');
    expect(tenGod('甲', '癸')).toBe('正印');
    expect(tenGod('癸', '戊')).toBe('正官');
  });

  const chart = parseChart({ year: '庚午', month: '戊寅', day: '甲子', hour: '丙寅' });
  const types = (p: string) => interact(parsePillar(p), chart).relations.map((r) => `${r.type}:${r.with.join('+')}`);

  it('spots clashes, combinations and fan-yin', () => {
    expect(types('庚午')).toEqual(expect.arrayContaining(['stem-clash:day', 'clash:day', 'fan-yin:day', 'fu-yin:year']));
    expect(types('己丑')).toEqual(expect.arrayContaining(['stem-combine:day', 'six-combine:day']));
  });

  it('spots a full three-harmony frame across natal pillars', () => {
    expect(types('壬戌')).toContain('three-harmony:month+hour+year');
  });

  it('does not count a half frame without its cardinal branch', () => {
    // 寅 + 戌 lacks 午 in the day branch, but 午 is the cardinal and present in the year: full frame instead.
    const noYear = parseChart({ month: '戊寅', day: '甲子' });
    const r = interact(parsePillar('壬戌'), noYear).relations.map((x) => x.type);
    expect(r).not.toContain('half-three-harmony');
  });
});

describe('export', () => {
  it('produces Markdown and CSV with a row per day', () => {
    const days = getCalendar(2027, { month: 3 });
    const terms = getSolarTerms(2027, 7).filter((t) => t.at.month === 3);
    const chart = parseChart({ day: '甲子' });
    const md = toMarkdown({ year: 2027, utcOffset: 7, days, terms, chart });
    expect(md).toContain('| 2027-03-31 |');
    expect(md).toContain('惊蛰');
    expect(toCsv({ year: 2027, utcOffset: 7, days, terms }).trim().split('\n')).toHaveLength(32);
  });

  it('rejects years outside the supported range', () => {
    expect(() => getCalendar(1500)).toThrow(/1583/);
  });
});

describe('shared 23:00 rule', () => {
  it('marks 23:00–24:00 as the next day only under the next-day rule', () => {
    expect(hourPillars('甲', 'next-day')[12].nextDay).toBe(true);
    expect(hourPillars('甲', 'same-day')[12].nextDay).toBeUndefined();
  });
});
