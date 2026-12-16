// The Bazi calendar's settings (year, month, time zone, chart box) and its
// "Reset to defaults" (ROADMAP 8e). They live under `bazi-calendar-settings`;
// the 23:00 rule is shared by every page and lives in `bazi.shared.v1`.
import { KEYS, remove } from '../../core/store/index.ts';
import { browserUtcOffset, DEFAULT_SHARED, type ZiHourRule } from '../../shared/settings.ts';

export interface Settings {
  year: number;
  month: number;
  utcOffset: number;
  chart: string;
}

/** What the calendar shows with nothing saved: this month, the device's time zone and an empty chart box (your saved chart). */
export function defaultSettings(): Settings {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, utcOffset: browserUtcOffset(), chart: '' };
}

/** True when the calendar already shows the defaults, so "Reset to defaults" has nothing to do. */
export function atDefaults(s: Settings, rule: ZiHourRule): boolean {
  const d = defaultSettings();
  return s.year === d.year && s.month === d.month && s.utcOffset === d.utcOffset && !s.chart.trim() && rule === DEFAULT_SHARED.ziHourRule;
}

/** What a reset changed, kept so it can be undone when it threw away something typed or a rule that moves charts elsewhere. */
export interface ResetUndo {
  settings: Settings;
  rule: ZiHourRule;
}

/**
 * The reset itself: the saved calendar settings are removed (so the calendar starts at the
 * current month again on every visit, as it did before anything was saved) and the 23:00 rule
 * goes back to the default. Returns the defaults to show.
 */
export function resetCalendar(setRule: (r: ZiHourRule) => void): Settings {
  remove(KEYS.calendarSettings);
  setRule(DEFAULT_SHARED.ziHourRule);
  return defaultSettings();
}

/** Ask to keep an "Undo" only when the reset loses the typed chart, or a 23:00 rule that also moves the charts on other pages. */
export const resetLoses = (s: Settings, rule: ZiHourRule): boolean => !!s.chart.trim() || rule !== DEFAULT_SHARED.ziHourRule;
