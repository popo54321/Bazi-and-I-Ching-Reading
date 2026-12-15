// Time-zone helpers. lunar-typescript works in China Standard Time (UTC+8),
// so solar-term moments come out in UTC+8 and we convert to the user's offset.

export const LIBRARY_UTC_OFFSET = 8;

export interface LocalDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

/** Date.UTC that also works for years 0–99. */
function utcMs(t: LocalDateTime): number {
  const d = new Date(0);
  d.setUTCFullYear(t.year, t.month - 1, t.day);
  d.setUTCHours(t.hour, t.minute, t.second, 0);
  return d.getTime();
}

function fromMs(ms: number): LocalDateTime {
  const d = new Date(ms);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate(),
    hour: d.getUTCHours(),
    minute: d.getUTCMinutes(),
    second: d.getUTCSeconds(),
  };
}

/** Shift wall-clock time from one UTC offset (in hours) to another. */
export function shiftOffset(t: LocalDateTime, fromOffset: number, toOffset: number): LocalDateTime {
  return fromMs(utcMs(t) + (toOffset - fromOffset) * 3_600_000);
}

export function addDays(t: LocalDateTime, days: number): LocalDateTime {
  return fromMs(utcMs(t) + days * 86_400_000);
}

export const compare = (a: LocalDateTime, b: LocalDateTime): number => utcMs(a) - utcMs(b);

const pad = (n: number, w = 2) => String(n).padStart(w, '0');
export const formatDate = (t: Pick<LocalDateTime, 'year' | 'month' | 'day'>) => `${pad(t.year, 4)}-${pad(t.month)}-${pad(t.day)}`;
export const formatTime = (t: LocalDateTime) => `${pad(t.hour)}:${pad(t.minute)}`;
export const formatDateTime = (t: LocalDateTime) => `${formatDate(t)} ${formatTime(t)}`;

export function daysInMonth(year: number, month: number): number {
  const d = new Date(0);
  d.setUTCFullYear(year, month, 0);
  return d.getUTCDate();
}

export function formatOffset(offset: number): string {
  const sign = offset < 0 ? '-' : '+';
  const abs = Math.abs(offset);
  const h = Math.floor(abs);
  const m = Math.round((abs - h) * 60);
  return `UTC${sign}${h}${m ? ':' + pad(m) : ''}`;
}

export function addMinutes(t: LocalDateTime, minutes: number): LocalDateTime {
  return fromMs(utcMs(t) + minutes * 60_000);
}
