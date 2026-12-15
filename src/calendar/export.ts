import { TEN_GOD_EN, describePillar, pillarText } from './ganzhi.ts';
import type { CalendarDay } from './days.ts';
import { type NatalChart, interact } from './interactions.ts';
import type { SolarTermMoment } from './solarTerms.ts';
import { formatDateTime, formatOffset } from './time.ts';

export interface ExportInput {
  year: number;
  utcOffset: number;
  days: CalendarDay[];
  terms: SolarTermMoment[];
  chart?: NatalChart;
  /** Shared 23:00 rule. Default 'next-day'. */
  ziHourRule?: 'next-day' | 'same-day';
}

function dayRow(d: CalendarDay, chart?: NatalChart): string[] {
  const termText = d.terms.map((t) => `${t.zh} ${t.en} ${t.time}`).join('; ');
  const monthText = d.monthChange
    ? `${pillarText(d.month)}→${pillarText(d.monthChange.month)} @${d.monthChange.at}`
    : pillarText(d.month);
  const yearText = d.monthChange && pillarText(d.monthChange.year) !== pillarText(d.year)
    ? `${pillarText(d.year)}→${pillarText(d.monthChange.year)}`
    : pillarText(d.year);
  const row = [d.date, d.weekday, pillarText(d.day), monthText, yearText, `${d.lunar.leap ? '闰' : ''}${d.lunar.month}月${d.lunar.day}`, d.officer, d.clash, termText];
  if (chart) {
    const i = interact(d.day, chart);
    row.push(`${i.stemTenGod} ${TEN_GOD_EN[i.stemTenGod]}`, `${i.branchTenGods[0].tenGod} ${TEN_GOD_EN[i.branchTenGods[0].tenGod]}`);
    row.push(i.relations.map((r) => `${r.zh} ${r.with.join('+')} (${r.detail})`).join('; '));
  }
  return row;
}

const HEAD = ['Date', 'Wkday', 'Day', 'Month', 'Year', 'Lunar', 'Officer', 'Clash', 'Solar term (local time)'];
const CHART_HEAD = ['Day stem god', 'Day branch god', 'Interactions with chart'];

/** A Markdown document meant to be pasted into a Claude chat. */
export function toMarkdown({ year, utcOffset, days, terms, chart, ziHourRule = 'next-day' }: ExportInput): string {
  const lines: string[] = [];
  lines.push(`# Bazi calendar ${year}`);
  lines.push('');
  lines.push(`Times are local clock time, ${formatOffset(utcOffset)}. Month pillars change at the exact "jie" solar term moment; the year pillar changes at 立春 (Start of Spring). ${ziHourRule === 'next-day' ? 'Day pillars change at 23:00 (the 子 hour starts the new day); the dates below show the pillar from 00:00 to 23:00.' : 'Day pillars change at midnight; 23:00–24:00 is a late 子 hour on the same day.'} No true-solar-time correction.`);
  if (chart) {
    lines.push('');
    lines.push(`My natal chart: ${(['year', 'month', 'day', 'hour'] as const).filter((k) => chart[k]).map((k) => `${k} ${pillarText(chart[k]!)}`).join(', ')}. Day Master ${chart.day.stem} — ${describePillar(chart.day)}.`);
  }
  lines.push('');
  lines.push('## Solar terms');
  lines.push('');
  lines.push('| Term | English | Type | Local time |');
  lines.push('|---|---|---|---|');
  for (const t of terms) lines.push(`| ${t.zh} | ${t.en} | ${t.kind === 'jie' ? `jie, starts ${t.monthBranch} month` : 'qi'} | ${formatDateTime(t.at)} |`);
  lines.push('');
  lines.push('## Days');
  lines.push('');
  const head = chart ? [...HEAD, ...CHART_HEAD] : HEAD;
  lines.push(`| ${head.join(' | ')} |`);
  lines.push(`|${head.map(() => '---').join('|')}|`);
  for (const d of days) lines.push(`| ${dayRow(d, chart).join(' | ')} |`);
  return lines.join('\n') + '\n';
}

export function toCsv({ days, chart }: ExportInput): string {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const head = chart ? [...HEAD, ...CHART_HEAD] : HEAD;
  return [head, ...days.map((d) => dayRow(d, chart))].map((r) => r.map(esc).join(',')).join('\n') + '\n';
}

export function toJson({ year, utcOffset, days, terms, chart }: ExportInput): string {
  return JSON.stringify(
    {
      year,
      utcOffset,
      terms: terms.map((t) => ({ ...t, at: formatDateTime(t.at) })),
      days: days.map((d) => (chart ? { ...d, interaction: interact(d.day, chart) } : d)),
    },
    null,
    2,
  );
}
