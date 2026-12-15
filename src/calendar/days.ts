import { Solar } from 'lunar-typescript';
import { BRANCHES, STEMS, type Pillar, type Stem, parsePillar, stemIndex } from './ganzhi.ts';
import { getSolarTermsSpan, type SolarTermMoment } from './solarTerms.ts';
import type { ZiHourRule } from '../shared/settings.ts';
import { LIBRARY_UTC_OFFSET, type LocalDateTime, addMinutes, daysInMonth, formatDate, shiftOffset } from './time.ts';

export const MIN_YEAR = 1583; // first full Gregorian year; earlier dates mix Julian/Gregorian rules
export const MAX_YEAR = 9999;

export interface CalendarOptions {
  /** User's UTC offset in hours, e.g. 7 for Thailand. Default 7. */
  utcOffset?: number;
  /** Limit to one month (1–12). */
  month?: number;
}

export interface HourPillar {
  /** Local clock range, e.g. "01:00–03:00". */
  range: string;
  pillar: Pillar;
  /** Set on 23:00–24:00 when the day rule counts it as the next day. */
  nextDay?: boolean;
}

export interface CalendarDay {
  date: string; // YYYY-MM-DD (local)
  weekday: string;
  day: Pillar;
  /** Month and year pillars in force at 00:00 local time. */
  month: Pillar;
  year: Pillar;
  /** Set when a "jie" term starts a new Bazi month during this day. */
  monthChange?: { at: string; month: Pillar; year: Pillar };
  /** Solar terms (jie or qi) falling on this date, with local time. */
  terms: { zh: string; en: string; kind: 'jie' | 'qi'; time: string }[];
  lunar: { month: string; day: string; leap: boolean };
  /** 建除十二值星 officer of the day, from lunar-typescript. */
  officer: string;
  /** Animal that clashes with the day, e.g. "(戊申)猴". */
  clash: string;
  naYin: string;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pillarsAt(local: LocalDateTime, utcOffset: number): { month: Pillar; year: Pillar } {
  const bj = shiftOffset(local, utcOffset, LIBRARY_UTC_OFFSET);
  const lunar = Solar.fromYmdHms(bj.year, bj.month, bj.day, bj.hour, bj.minute, bj.second).getLunar();
  return { month: parsePillar(lunar.getMonthInGanZhiExact()), year: parsePillar(lunar.getYearInGanZhiExact()) };
}

/**
 * Twelve double-hour pillars for a day, using local clock time (no true-solar-time correction).
 * 00:00–01:00 is early Zi using this day's stem; 23:00–24:00 is Zi using the next day's stem
 * cycle. Under the 'next-day' rule (the default, shared with the chart) 23:00–24:00 also takes
 * the next day's day pillar; under 'same-day' it stays on this day ("late Zi").
 */
export function hourPillars(dayStem: Stem, rule: ZiHourRule = 'next-day'): HourPillar[] {
  const base = (stemIndex(dayStem) % 5) * 2; // Five Rats rule
  const out: HourPillar[] = [];
  const pad = (n: number) => String(n).padStart(2, '0');
  out.push({ range: '00:00–01:00', pillar: { stem: STEMS[base % 10], branch: '子' } });
  for (let b = 1; b < 12; b++) {
    const start = b * 2 - 1;
    out.push({ range: `${pad(start)}:00–${pad(start + 2)}:00`, pillar: { stem: STEMS[(base + b) % 10], branch: BRANCHES[b] } });
  }
  out.push({ range: '23:00–24:00', pillar: { stem: STEMS[(base + 12) % 10], branch: '子' }, ...(rule === 'next-day' ? { nextDay: true } : {}) });
  return out;
}

export function checkYear(year: number): void {
  if (!Number.isInteger(year) || year < MIN_YEAR || year > MAX_YEAR) {
    throw new Error(`Year must be a whole number from ${MIN_YEAR} to ${MAX_YEAR}, got ${year}`);
  }
}

/** Build the day-by-day Bazi calendar for a Gregorian year (or one month of it). */
export function getCalendar(year: number, opts: CalendarOptions = {}): CalendarDay[] {
  checkYear(year);
  const utcOffset = opts.utcOffset ?? 7;
  const terms = getSolarTermsSpan(year, utcOffset);
  const termsByDate = new Map<string, SolarTermMoment[]>();
  for (const t of terms) {
    const key = formatDate(t.at);
    termsByDate.set(key, [...(termsByDate.get(key) ?? []), t]);
  }

  const months = opts.month ? [opts.month] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const days: CalendarDay[] = [];
  for (const month of months) {
    if (month < 1 || month > 12) throw new Error(`Month must be 1–12, got ${month}`);
    for (let day = 1; day <= daysInMonth(year, month); day++) {
      const solar = Solar.fromYmd(year, month, day);
      const lunar = solar.getLunar();
      const date = formatDate({ year, month, day });
      const start = pillarsAt({ year, month, day, hour: 0, minute: 0, second: 0 }, utcOffset);
      const todays = termsByDate.get(date) ?? [];
      const jie = todays.find((t) => t.kind === 'jie');
      const pad = (n: number) => String(n).padStart(2, '0');
      const entry: CalendarDay = {
        date,
        weekday: WEEKDAYS[solar.getWeek()],
        day: parsePillar(lunar.getDayInGanZhi()),
        month: start.month,
        year: start.year,
        terms: todays.map((t) => ({ zh: t.zh, en: t.en, kind: t.kind, time: `${pad(t.at.hour)}:${pad(t.at.minute)}` })),
        lunar: { month: lunar.getMonthInChinese(), day: lunar.getDayInChinese(), leap: lunar.getMonth() < 0 },
        officer: lunar.getZhiXing(),
        clash: lunar.getDayChongDesc(),
        naYin: lunar.getDayNaYin(),
      };
      if (jie) {
        // One minute after the term, to be safely past the boundary.
        const after = pillarsAt(addMinutes(jie.at, 1), utcOffset);
        entry.monthChange = { at: `${pad(jie.at.hour)}:${pad(jie.at.minute)}`, month: after.month, year: after.year };
      }
      days.push(entry);
    }
  }
  return days;
}
