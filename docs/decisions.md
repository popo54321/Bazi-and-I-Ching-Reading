# Decisions

Po gave Claude full authority to decide the open questions on 15 December 2026. These are the choices made, so anyone can see and change them later.

| # | Question | Decision | Why |
|---|---|---|---|
| 1 | True solar time | **Off by default**, one tick box to turn it on. | Most Thai and Chinese readers work from clock time; the option stays for those who use true solar time. |
| 2 | When the day changes | **At 23:00 by default (子 hour starts the new day)**, one shared setting for the chart and the calendar. Changing it on either page changes both. | The classical rule, and it ends the conflict where the same moment could get two different day pillars. |
| 3 | Luck pillar start | **Classical 3 days = 1 year, counting the hours too** (1 day = 4 months, 1 two-hour period = 10 days). | The standard method. Some sites count whole days only, so their start can be a couple of months earlier (Po's chart: 6 years 8 months there, 6 years 10 months 20 days here). |
| 4 | Element and Ten Gods weights | **10-point scheme** (changed 15 Dec 2026): each stem 10 points, each branch 10 shared by its hidden stems (6/3/1, 7/3 or 10), the month branch doubled. The old 1 / 0.5 / 0.3 tally stays in the export as `elementCounts` for compatibility. | A widely taught scheme that also gives seasonal weight; Po's chart matches bazi.fengshuix.com to the decimal. |
| 5 | When the year changes in the export | **The exact moment of 立春 (Start of Spring)**, not a fixed 4 February. | Start of Spring falls on 3, 4 or 5 February. |
| 6 | Current luck pillar | **Picked by its exact start date.** Each luck pillar starts on the same day of the year, ten years apart. The export adds an optional `startDate` field (still `bazi-chart/v1`). | Picking by calendar year was wrong for part of the changeover year. |
| 7 | Calendar time zone | **Defaults to the browser's own offset** (UTC+7 in Thailand), editable. No daylight saving. | Right for Po; anyone elsewhere can type their offset. |
| 8 | Years before 1583 | **Still blocked.** | Earlier dates mix Julian and Gregorian rules. |

| 9 | Day Master strength | **Support share** (Companion + Resource points) of 55% or more is strong, 45% or less weak, and the season (month branch) decides anything in between; 80% and 20% are flagged as possible Follow charts. | Simple, transparent and matches common teaching; the page says it is a first opinion. |
| 10 | Favourable elements | Strong chart: if Resource outweighs Companions, Wealth then Output are useful and Influence counts against (it would feed the Resource); otherwise Influence, Output, Wealth. Weak chart: Resource or Companion first, depending on which drain is heaviest. | The classical 扶抑 (support or restrain) method. |
| 11 | Symbolic stars | Nobleman, Tai Ji, Intelligence, National Seal and Fortune Star from the Day and Year stems; Prosperity, Sword, Red Blossom, Golden Carriage and Study Hall from the Day stem; branch stars (Peach Blossom, Travelling Horse, Canopy, General, Robbing, Death God, Disaster) from the Year and Day branches; virtues and Heavenly Doctor from the month; Red Phoenix, Heavenly Happiness, Solitary and Lonesome from the Year branch; day-pillar stars (Kui Gang and others). | Classical references. Some sites also look up from the Month and Hour stems, so they list more stars. |
| 12 | Palaces | Conception (胎元), Breath (胎息), Life (命宮) and Body (身宮) palaces, tested against lunar-typescript. | Standard extras for a complete chart. |

The smaller calendar choices in `src/core/almanac/README.md` stay as they are.
