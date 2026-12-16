# Chinese almanac and Bazi calendar

Day-by-day Bazi calendar for any Gregorian year from 1583 to 9999, built on `lunar-typescript`.

- **Page:** `npm run dev`, then the Calendar tab (or `/#calendar`).
- **Command line:** `npm run calendar -- 2027 --tz 7 --month 2 --chart "庚午 戊寅 甲子 丙寅" --format md` (formats: `md`, `csv`, `json`).
- **Tests:** `npm test`.

## What each day shows

Day pillar, month and year pillars in force at 00:00 local time (and the new ones if a "jie" term starts a month that day, with the exact local time), the solar term(s) on that date, lunar date, 建除 officer, clashing animal, Na Yin and the 12 double-hour pillars. With a natal chart: the day's Ten Gods against your Day Master, and stem/branch combinations, clashes, harms, destructions, punishments, three-harmony and directional frames, 伏吟 and 反吟.

## Conventions and known guesses

- Solar-term moments come from lunar-typescript in China Standard Time (UTC+8) and are shifted to the chosen UTC offset (default: the browser's own offset). No daylight-saving rules and no true-solar-time correction.
- The 23:00–24:00 hour always uses the next day's Zi stem. Whether it also takes the next day's day pillar follows the shared setting (default: yes, the day changes at 23:00), the same setting the chart uses.
- Half three-harmony frames are counted only when the middle branch (子午卯酉) is present (schools differ).
- Punishment set: 寅巳申, 丑戌未, 子卯, and self-punishment 辰午酉亥.
- 午未 six-combination is labelled Fire/Earth because sources disagree.
- Officer (建除) and clash come straight from the library, which judges them on the Beijing date.
- Years far from the present (before ~1700 or after ~2200) are astronomical estimates; term times may be minutes or more off.
- Before 1583 dates mix Julian and Gregorian rules, so those years are rejected for now.
