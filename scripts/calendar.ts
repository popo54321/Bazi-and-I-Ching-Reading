// Usage: node scripts/calendar.ts <year> [--month 3] [--tz 7] [--chart "庚午 戊寅 甲子 丙寅"] [--format md|csv|json]
// Chart order: year month day [hour]. Output goes to stdout.
import { getCalendar, getSolarTerms, parseChart, toCsv, toJson, toMarkdown } from '../src/core/almanac/index.ts';

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const year = Number(args.find((a, i) => /^-?\d+$/.test(a) && !args[i - 1]?.startsWith('--')));
if (!year) {
  console.error('Usage: node scripts/calendar.ts <year> [--month M] [--tz 7] [--chart "Y M D H"] [--format md|csv|json]');
  process.exit(1);
}
const utcOffset = Number(flag('tz') ?? 7);
const month = flag('month') ? Number(flag('month')) : undefined;
const chartText = flag('chart');
let chart;
if (chartText) {
  const [y, m, d, h] = chartText.trim().split(/\s+/);
  chart = parseChart({ year: y, month: m, day: d, hour: h });
}
const days = getCalendar(year, { utcOffset, month });
const terms = getSolarTerms(year, utcOffset).filter((t) => !month || t.at.month === month);
const input = { year, utcOffset, days, terms, chart };
const format = flag('format') ?? 'md';
process.stdout.write(format === 'csv' ? toCsv(input) : format === 'json' ? toJson(input) : toMarkdown(input));
