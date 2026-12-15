# Decisions

Po gave Claude full authority to decide the open questions on 15 December 2026. These are the choices made, so anyone can see and change them later.

| # | Question | Decision | Why |
|---|---|---|---|
| 1 | True solar time | **Off by default**, one tick box to turn it on. | Most Thai and Chinese readers work from clock time; the option stays for those who use true solar time. |
| 2 | When the day changes | **At 23:00 by default (子 hour starts the new day)**, one shared setting for the chart and the calendar. Changing it on either page changes both. | The classical rule, and it ends the conflict where the same moment could get two different day pillars. |
| 3 | Luck pillar start | **Classical 3 days = 1 year.** | The standard method in most books and software. |
| 4 | Element weights | **Hidden stems weighted 1 / 0.5 / 0.3** (main / middle / residual). Shown as a rough balance, not a strength score. | A common convention; the reading itself judges seasonal strength. |
| 5 | When the year changes in the export | **The exact moment of 立春 (Start of Spring)**, not a fixed 4 February. | Start of Spring falls on 3, 4 or 5 February. |
| 6 | Current luck pillar | **Picked by its exact start date.** Each luck pillar starts on the same day of the year, ten years apart. The export adds an optional `startDate` field (still `bazi-chart/v1`). | Picking by calendar year was wrong for part of the changeover year. |
| 7 | Calendar time zone | **Defaults to the browser's own offset** (UTC+7 in Thailand), editable. No daylight saving. | Right for Po; anyone elsewhere can type their offset. |
| 8 | Years before 1583 | **Still blocked.** | Earlier dates mix Julian and Gregorian rules. |

The smaller calendar choices in `src/calendar/README.md` stay as they are.
