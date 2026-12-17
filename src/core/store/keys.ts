// Every localStorage key the app uses, in one place (docs/architecture.md, PR 4).
// NEVER rename one or change what is stored under it: people's saved data lives
// there. All start with `bazi.` except the Bazi calendar's `bazi-calendar-settings`.
// No React here, and no imports: the plain-Node calendar script may load this file.
export const KEYS = {
  // People and charts
  people: 'bazi.people.v1',
  /** The single chart form kept before saved people; read once and moved into people. */
  oldChartForm: 'bazi.chartForm.v1',
  /** Flying Stars' old per-person gender choice; removed on load. */
  oldFlyingStarsGender: 'bazi.flyingstars.gender.v1',
  myChart: 'bazi.myChart.v1',
  shared: 'bazi.shared.v1',
  // How the app looks
  lang: 'bazi.lang.v1',
  readingMode: 'bazi.readingMode.v1',
  /** The older single-art choice on the Readings tab; still read by groups.ts. */
  system: 'bazi.system.v1',
  group: 'bazi.group.v1',
  groupOpen: 'bazi.groupOpen.v1',
  // Calendars
  calendarArt: 'bazi.calendarArt',
  /** The Calendar tab's view: 'plain' (your month in plain words, the default) or 'arts' (each art's calendar). Added 17 December 2026 (J15). */
  calendarView: 'bazi.calendarView.v1',
  calendarSettings: 'bazi-calendar-settings',
  thaiCalendar: 'bazi.thaiCalendar',
  westernCalendar: 'bazi.westernCalendar',
  ninestarCalendar: 'bazi.ninestarCalendar',
  sajuCalendar: 'bazi.sajuCalendar',
  numerologyCalendar: 'bazi.numerologyCalendar',
  flyingstarsCalendar: 'bazi.flyingstarsCalendar',
  ziweiCalendar: 'bazi.ziweiCalendar',
  vedicCalendar: 'bazi.vedicCalendar',
  vedicCalendarPlace: 'bazi.vedicCalendarPlace',
  // Per-art choices and data
  vedicStyle: 'bazi.vedicStyle',
  westernHouses: 'bazi.westernHouses',
  flyingstarsHomes: 'bazi.flyingstars.homes.v1',
  numerologyNames: 'bazi.numerologyNames.v1',
  // Pages
  goodDaysArt: 'bazi.goodDaysArt',
  today: 'bazi.today.v1',
  yearAhead: 'bazi.yearahead.v1',
  match: 'bazi.match.v1',
  calendarExport: 'bazi.calendarExport.v1',
  /** The tradition the user follows most, when the arts are combined (core/agree); missing means none. Added 16 December 2026. */
  tradition: 'bazi.tradition.v1',
  /**
   * Fortune telling's last art and its cast histories. Fortune telling was taken
   * out on Po's request (16 December 2026), so nothing reads or writes these now.
   * They stay listed so the names are never used for something else, and what
   * people saved under them is left alone.
   */
  fortuneArt: 'bazi.fortune.art.v1',
  plumHistory: 'bazi.plum.history.v1',
  liuyaoHistory: 'bazi.liuyao.history.v1',
  learn: 'bazi.learn.v1',
} as const

export type StorageKey = (typeof KEYS)[keyof typeof KEYS]

/** Every key, for the test that guards the list. */
export const ALL_KEYS: readonly StorageKey[] = Object.values(KEYS)
