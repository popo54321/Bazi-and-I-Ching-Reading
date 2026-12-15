# Handover: Bazi and I Ching Reading

Written 15 December 2026 for whoever (person or Claude) picks this project up next. The earlier work happened in a Claude project that is being deleted, so this file is the single source of truth. Read it top to bottom before changing anything.

Owner: Po (GitHub `popo54321`), based in Bangkok (UTC+7). Po prefers plain, direct British English.

## 1. The goal

A web app for Chinese metaphysics, in this order of importance:

1. **Bazi chart reading (main feature).** Enter a birth date, time and place; get the Four Pillars, Ten Gods, hidden stems, element balance and 10-year luck pillars.
2. **Bazi calendar for any year.** Day-by-day pillars, solar terms and the day's relationship to a natal chart, for whatever year is typed in.
3. **Plum Blossom I Ching (梅花易數, อี้จิงดอกเหมย).** Cast a hexagram from the user's context (time, numbers, situation) and read it in depth. **Not started.**
4. **Export to Claude.** A "Copy for Claude" button that produces text to paste into a Claude chat for a reading. Built (PR 1).
5. **Later: connect to Claude directly** (for example an MCP connector exposing the chart), so Po can keep using his own Claude chat for ongoing readings and planning. Not started; the export format was designed with this in mind.

## 2. Stack and code layout

- Vite 8, React 19, TypeScript 7, Vitest 5, oxlint.
- Calendar and solar-term maths: [`lunar-typescript`](https://github.com/6tail/lunar-typescript) 1.8.8 (by 6tail).
- One test runner only: Vitest.

| Path | What it is | Where it lives now |
|---|---|---|
| `src/shared/ganzhi.ts` | Stems, branches, elements, hidden stems, Ten Gods. Shared by every feature. | PR 3 |
| `src/chart/` | Chart page. Maths in `src/chart/engine/` (`chart.ts` = `computeChart`, `time.ts`, `places.ts`, `toExport.ts` = adapter to the export shape). | PR 3 |
| `src/calendar/` | Calendar generator, page and exports. Has its own `README.md`. CLI in `scripts/calendar.ts`. | PR 2 |
| `src/export/` + `src/components/CopyForClaudeButton.tsx` | Copy for Claude formatter (framework-free) and button. Notes in `docs/claude-export.md`. | PR 1 |
| `src/App.tsx` | App shell. With PR 2 it has Chart and Calendar tabs, switched by `#chart` / `#calendar` in the URL. | PR 3, changed by PR 2 |

## 3. What is built: three open draft PRs

Nothing is merged yet. `main` holds only an empty starting commit and this file.

| PR | Branch | Base | Contents |
|---|---|---|---|
| [#3](https://github.com/popo54321/Bazi-and-I-Ching-Reading/pull/3) Scaffold the app and build the Bazi chart page | `claude/project-thread-htxhsu` | `main` | App scaffold, shared tables, chart page: place search (Open-Meteo geocoding, no key, with a built-in city list fallback) or manual time zone and longitude, four pillars, Ten Gods, hidden stems, Na Yin, life stages, element balance, luck pillars. 217 tests. |
| [#2](https://github.com/popo54321/Bazi-and-I-Ching-Reading/pull/2) Add Bazi calendar generator for any year | `claude/project-thread-4gwa18` | `claude/project-thread-htxhsu` | Calendar tab and CLI, years 1583 to 9999: day/month/year pillars, exact local time of month changes, 24 solar terms, lunar date, 建除 officer, clash animal, Na Yin, 12 double-hour pillars; with a natal chart, the day's Ten Gods and all stem/branch relations. Export as Markdown, CSV or JSON. 232 tests in total. |
| [#1](https://github.com/popo54321/Bazi-and-I-Ching-Reading/pull/1) Add Copy for Claude export | `claude/project-thread-d1qio0` | `claude/project-thread-htxhsu` | Copy for Claude button under the chart, `bazi-chart/v1` format (section 5). 9 export tests. |

### Merge order

1. **Merge PR 3 into `main` first.** Do not tick "delete branch" yet, or GitHub may close PRs 1 and 2.
2. Change the base of **PR 2** to `main` (Edit next to the PR title), then merge it.
3. Change the base of **PR 1** to `main`, then merge it. PR 1 and PR 2 touch different files; a trial merge of the two on 15 December 2026 had no conflicts.
4. Delete the three branches afterwards.

The base change in steps 2 and 3 matters: if you merge PR 2 or PR 1 while its base is still the chart branch, the code lands on that branch and not on `main`.

## 4. How to run and test

Once the PRs are merged (or on any of the branches now):

```bash
npm install
npm run dev        # local dev server, open the printed URL
npm test           # Vitest, all tests
npm run build      # type check (tsc -b) and production build
npm run lint       # oxlint
npm run calendar -- 2027 --tz 7 --month 2 --chart "庚午 戊寅 甲子 丙寅" --format md   # calendar CLI (PR 2); formats md, csv, json
```

## 5. The `bazi-chart/v1` export format

The Copy for Claude button puts one block of text on the clipboard:

1. **A reading prompt** telling Claude how to read the chart (trust the pillars, judge Day Master strength, Ten Gods, luck pillar, current year, reply language, keep the chart for follow-up questions). An optional question from the user is appended. Reply language can be `en` or `th`.
2. **A readable chart**: birth details, Day Master, four-pillar table with Ten Gods and hidden stems, element counts, luck pillars with the current one marked, and the current year's pillar.
3. **Machine-readable JSON** with `"schema": "bazi-chart/v1"`, holding the inputs only.

The input contract is `BaziChartInput` in `src/export/types.ts`: the four pillars as `{ stem, branch }` Chinese characters (hour may be `null` if unknown), birth details (local time, IANA time zone, place, `hourKnown`, `solarTimeCorrected`), optional `luckPillars` (`startAge`, `startYear`, `stem`, `branch`) and `notes`. Everything else (hidden stems, Ten Gods, element counts, current luck pillar, current year) is worked out in `src/export/derive.ts`. The chart page feeds it through `src/chart/engine/toExport.ts`.

For a future connector, `buildClaudePayload(chart)` returns the same object plus a `derived` section, and `readingPrompt()` can be offered as the connector's prompt.

**Versioning rule:** within v1, only add optional fields. Renaming or removing anything means `bazi-chart/v2`.

### Sample output

This is what the button copied for a test chart (male, 17 May 1990, 14:30, Bangkok). Note it lists only one luck pillar because the sample was hand-built; the real chart page sends all of them.

````markdown
You are an experienced Bazi (Four Pillars of Destiny) reader. Below is my chart, calculated by my Bazi app.

How to read it:
- Treat the pillars as correct. Do not recalculate them from the birth date. If something looks inconsistent, point it out instead.
- If the hour pillar is unknown, say which conclusions depend on it.
- Start with the Day Master and judge its strength (season, roots, support), then name the useful and unfavourable elements and why.
- Explain the main Ten Gods patterns and any notable clashes, combinations or punishments between branches.
- Cover character, career and money, relationships, and health tendencies in practical terms.
- Then read the current 10-year luck pillar and the current year against the natal chart.
- Be clear about what is traditional interpretation and what is your judgement. Avoid fatalistic statements.
- Keep this chart in mind for the rest of our conversation; I will ask follow-up questions and use it for planning.
- Reply in British English, in plain language, explaining any Bazi term the first time you use it.

## My Bazi chart

Gender: male
Birth: 1990-05-17T14:30 (Asia/Bangkok), Bangkok
Day Master: 甲 Jia (Yang Wood)

| | Hour | Day | Month | Year |
|---|---|---|---|---|
| Stem | 辛 Xin (Yin Metal) | 甲 Jia (Yang Wood) | 辛 Xin (Yin Metal) | 庚 Geng (Yang Metal) |
| Branch | 未 Wei (Yin Earth, Goat) | 寅 Yin (Yang Wood, Tiger) | 巳 Si (Yin Fire, Snake) | 午 Wu (Yang Fire, Horse) |
| Stem Ten God | Direct Officer 正官 | Day Master | Direct Officer 正官 | Seven Killings 七殺 |
| Hidden stems | 己 Direct Wealth 正財, 丁 Hurting Officer 傷官, 乙 Rob Wealth 劫財 | 甲 Friend 比肩, 丙 Eating God 食神, 戊 Indirect Wealth 偏財 | 丙 Eating God 食神, 戊 Indirect Wealth 偏財, 庚 Seven Killings 七殺 | 丁 Hurting Officer 傷官, 己 Direct Wealth 正財 |

Element count (visible stems and branches): Wood 2, Fire 2, Earth 1, Metal 3, Water 0
Element count (including hidden stems, weighted 1 / 0.5 / 0.3): Wood 2.3, Fire 3, Earth 2.3, Metal 3.3, Water 0

### Luck pillars
- Age 34 (2024): 乙酉 Yi You, stem Rob Wealth 劫財 ← current

Current year 2026: 丙午 Bing Wu, stem Eating God 食神

### Machine-readable data
```json
{
  "schema": "bazi-chart/v1",
  "generatedAt": "2026-12-15T00:00:00.000Z",
  "subject": {
    "gender": "male",
    "birth": {
      "localDateTime": "1990-05-17T14:30",
      "timezone": "Asia/Bangkok",
      "location": {
        "name": "Bangkok"
      },
      "hourKnown": true
    }
  },
  "input": {
    "pillars": {
      "year": {
        "stem": "庚",
        "branch": "午"
      },
      "month": {
        "stem": "辛",
        "branch": "巳"
      },
      "day": {
        "stem": "甲",
        "branch": "寅"
      },
      "hour": {
        "stem": "辛",
        "branch": "未"
      }
    },
    "luckPillars": [
      {
        "startAge": 34,
        "startYear": 2024,
        "stem": "乙",
        "branch": "酉"
      }
    ]
  },
  "notes": []
}
```

````

## 6. Defaults and guesses still open

All of these were chosen by Claude without Po's confirmation. Each needs Po's decision.

| # | Where | Current behaviour | Why it is open |
|---|---|---|---|
| 1 | Chart | **True solar time is off** by default (it is a tick box; when on it uses longitude plus the equation of time). | Schools differ; many Thai and Chinese readers use clock time, others insist on true solar time. |
| 2 | Chart vs calendar | **The day changes at 23:00 in the chart** (lunar-typescript sect 1, "next-day" Zi rule, switchable) **but at midnight in the calendar** (where 23:00 to 24:00 only uses the next day's hour stem, "late Zi"). | **These conflict**: the same moment can get a different day pillar in the two features. Pick one rule and make both follow it, ideally from one shared setting. |
| 3 | Chart | Luck pillars start by the classical **3 days = 1 year** rule. Ages are Western (completed years) in the start year. | Other rules exist (for example 120-minute variants); worth confirming. |
| 4 | Chart and export | Element counts weight hidden stems **1 / 0.5 / 0.3** (main / middle / residual qi). | One common convention, not a seasonal strength score. |
| 5 | Export | The current year pillar turns on **4 February** every year. | The real Start of Spring falls on 3, 4 or 5 February. Should use the exact solar term. |
| 6 | Export | The current luck pillar is picked **by calendar year**, not exact start date. | Can be wrong for part of the changeover year. |
| 7 | Calendar | Time zone defaults to **UTC+7** (Thailand); no daylight saving rules. | Fine for Po; would need proper time zones for other users. |
| 8 | Calendar | **Years before 1583 are blocked.** | Dates before then mix Julian and Gregorian rules. Years far from now (before about 1700 or after about 2200) are astronomical estimates anyway. |

Smaller calendar choices, listed in `src/calendar/README.md`: half three-harmony frames count only when the middle branch (子午卯酉) is present; punishment set is 寅巳申, 丑戌未, 子卯 plus self-punishment 辰午酉亥; 午未 combination labelled Fire/Earth; the 建除 officer and clash are judged on the Beijing date.

How the chart reads time (settled, not a guess): the birth time is turned into an exact moment using the birth place's time zone, including daylight saving and historical offsets. Year and month pillars are read in Beijing time (UTC+8) because lunar-typescript reckons solar terms there. Day and hour pillars follow the local clock, or true solar time if ticked.

## 7. What Po still has to do

- **Set the default branch to `main`** in GitHub: repository Settings, General, Default branch. It is still `claude/project-thread-htxhsu`, because Claude's access could not change repository settings. Do this before deleting that branch.
- Merge the PRs in the order in section 3.
- Decide the open questions in section 6, above all number 2.

## 8. Next steps

1. Merge the three PRs (section 3) and set the default branch.
2. Make the chart and calendar share one day-change rule and one time-zone setting (guess 2).
3. Use the exact Start of Spring and exact luck pillar start date in the export (guesses 5 and 6). The chart engine already knows both; pass them through `toExport.ts` as new optional fields, so it stays v1.
4. Build Plum Blossom I Ching: casting methods (time of the question, numbers, objects), main, mutual and changed hexagrams, moving line, body/use (體用) trigram element relations, and a Copy for Claude export of the reading in the same style as the chart one.
5. Add a calendar export to Claude for planning (the Markdown export exists; give it a reading prompt like the chart's).
6. Build the Claude connector: for example an MCP server with a `get_bazi_chart` tool that returns `buildClaudePayload()` unchanged, plus calendar and I Ching tools later.
7. Deploy somewhere Po can open on his phone (any static host works; the app has no server).

## 9. Picking this up in a plain Claude chat

Paste or attach this file and say which step you want to work on. For a reading rather than development work, use the app's Copy for Claude button and paste the result into the chat.
