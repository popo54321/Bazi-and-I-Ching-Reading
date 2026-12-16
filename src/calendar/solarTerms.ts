import { Solar } from 'lunar-typescript';
import { LIBRARY_UTC_OFFSET, type LocalDateTime, compare, shiftOffset } from './time.ts';
import type { Branch } from '../core/ganzhi/index.ts';

export interface SolarTermInfo {
  /** Simplified Chinese name, as lunar-typescript spells it. */
  zh: string;
  pinyin: string;
  en: string;
  /** "Jie" terms start a Bazi month; "Qi" terms sit in the middle of one. */
  kind: 'jie' | 'qi';
  /** For jie terms: the branch of the Bazi month that starts here. */
  monthBranch?: Branch;
}

/** The 24 terms in calendar order, starting with Minor Cold (early January). */
export const SOLAR_TERMS: SolarTermInfo[] = [
  { zh: '小寒', pinyin: 'Xiaohan', en: 'Minor Cold', kind: 'jie', monthBranch: '丑' },
  { zh: '大寒', pinyin: 'Dahan', en: 'Major Cold', kind: 'qi' },
  { zh: '立春', pinyin: 'Lichun', en: 'Start of Spring', kind: 'jie', monthBranch: '寅' },
  { zh: '雨水', pinyin: 'Yushui', en: 'Rain Water', kind: 'qi' },
  { zh: '惊蛰', pinyin: 'Jingzhe', en: 'Awakening of Insects', kind: 'jie', monthBranch: '卯' },
  { zh: '春分', pinyin: 'Chunfen', en: 'Spring Equinox', kind: 'qi' },
  { zh: '清明', pinyin: 'Qingming', en: 'Clear and Bright', kind: 'jie', monthBranch: '辰' },
  { zh: '谷雨', pinyin: 'Guyu', en: 'Grain Rain', kind: 'qi' },
  { zh: '立夏', pinyin: 'Lixia', en: 'Start of Summer', kind: 'jie', monthBranch: '巳' },
  { zh: '小满', pinyin: 'Xiaoman', en: 'Grain Buds', kind: 'qi' },
  { zh: '芒种', pinyin: 'Mangzhong', en: 'Grain in Ear', kind: 'jie', monthBranch: '午' },
  { zh: '夏至', pinyin: 'Xiazhi', en: 'Summer Solstice', kind: 'qi' },
  { zh: '小暑', pinyin: 'Xiaoshu', en: 'Minor Heat', kind: 'jie', monthBranch: '未' },
  { zh: '大暑', pinyin: 'Dashu', en: 'Major Heat', kind: 'qi' },
  { zh: '立秋', pinyin: 'Liqiu', en: 'Start of Autumn', kind: 'jie', monthBranch: '申' },
  { zh: '处暑', pinyin: 'Chushu', en: 'End of Heat', kind: 'qi' },
  { zh: '白露', pinyin: 'Bailu', en: 'White Dew', kind: 'jie', monthBranch: '酉' },
  { zh: '秋分', pinyin: 'Qiufen', en: 'Autumn Equinox', kind: 'qi' },
  { zh: '寒露', pinyin: 'Hanlu', en: 'Cold Dew', kind: 'jie', monthBranch: '戌' },
  { zh: '霜降', pinyin: 'Shuangjiang', en: 'Frost Descent', kind: 'qi' },
  { zh: '立冬', pinyin: 'Lidong', en: 'Start of Winter', kind: 'jie', monthBranch: '亥' },
  { zh: '小雪', pinyin: 'Xiaoxue', en: 'Minor Snow', kind: 'qi' },
  { zh: '大雪', pinyin: 'Daxue', en: 'Major Snow', kind: 'jie', monthBranch: '子' },
  { zh: '冬至', pinyin: 'Dongzhi', en: 'Winter Solstice', kind: 'qi' },
];

// lunar-typescript uses pinyin keys for the terms that belong to the
// neighbouring year (e.g. DA_XUE, DONG_ZHI); map them back to Chinese.
const KEY_ALIASES: Record<string, string> = {
  DONG_ZHI: '冬至', XIAO_HAN: '小寒', DA_HAN: '大寒', LI_CHUN: '立春', YU_SHUI: '雨水', JING_ZHE: '惊蛰',
  DA_XUE: '大雪',
};

const BY_ZH = new Map(SOLAR_TERMS.map((t) => [t.zh, t]));

export interface SolarTermMoment extends SolarTermInfo {
  /** Moment of the term in the requested UTC offset (wall clock). */
  at: LocalDateTime;
}

function toLdt(s: Solar): LocalDateTime {
  return { year: s.getYear(), month: s.getMonth(), day: s.getDay(), hour: s.getHour(), minute: s.getMinute(), second: s.getSecond() };
}

/** All term moments the library knows around a Gregorian year, converted to `utcOffset`. */
function termsAround(year: number, utcOffset: number): SolarTermMoment[] {
  const seen = new Map<string, SolarTermMoment>();
  for (const [m, d] of [[1, 15], [6, 15], [12, 15]] as const) {
    const table = Solar.fromYmd(year, m, d).getLunar().getJieQiTable();
    for (const [key, solar] of Object.entries(table)) {
      const zh = KEY_ALIASES[key] ?? key;
      const info = BY_ZH.get(zh);
      if (!info) continue;
      const at = shiftOffset(toLdt(solar), LIBRARY_UTC_OFFSET, utcOffset);
      const id = `${zh}@${at.year}-${at.month}-${at.day}`;
      if (!seen.has(id)) seen.set(id, { ...info, at });
    }
  }
  return [...seen.values()].sort((a, b) => compare(a.at, b.at));
}

/**
 * The 24 solar terms that fall in Gregorian `year`, in local time for `utcOffset` (hours).
 * Usually exactly 24; checked by tests across a wide range of years.
 */
export function getSolarTerms(year: number, utcOffset: number): SolarTermMoment[] {
  return termsAround(year, utcOffset).filter((t) => t.at.year === year);
}

/** Terms from the year before through the year after — handy for edge-of-year lookups. */
export function getSolarTermsSpan(year: number, utcOffset: number): SolarTermMoment[] {
  const all = [...termsAround(year - 1, utcOffset), ...termsAround(year, utcOffset), ...termsAround(year + 1, utcOffset)];
  const seen = new Map<string, SolarTermMoment>();
  for (const t of all) seen.set(`${t.zh}@${t.at.year}-${t.at.month}-${t.at.day}`, t);
  return [...seen.values()].sort((a, b) => compare(a.at, b.at));
}
