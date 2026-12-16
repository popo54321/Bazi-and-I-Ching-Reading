# Step 12 review: how `src/` is built today, and a plan to rebuild it

Reviewed 16 December 2026 at commit `2f572d5` (main, #65). Nothing in the repository was changed.

Later note: fortune telling (the oracle arts, `OracleModule`, `ORACLES` and the `fortune` section below) was taken out of the app on Po's request on 16 December 2026. This plan still describes it as it was; see HANDOVER "Fortune telling removed". All counts come from `wc -l`, `grep` and a small import-graph script run over `src/` (331 `.ts`/`.tsx` files, 58,267 lines: 175 code files with 30,680 lines, 85 word and text tables with 21,186 lines, 70 test files with 6,401 lines; 28 CSS files with 1,247 lines).

---

## 1. How `src/` is split today

| Folder | Files | Lines | What it holds |
|---|---|---|---|
| `src/` root | 2 | 140 | `App.tsx` (tab list `ALL_TABS`, header, footer notice), `main.tsx` |
| `astro/` | 1 | 172 | `ephemeris.ts`: shared astronomy (Western, Nine Star Ki, Vedic, calendars) |
| `calendar/` | 45 | 7,181 | Chinese almanac view and engine (`CalendarView`, `almanac`, `days`, `solarTerms`, `time`, `ganzhi`, `interactions`, `export`, `index`), the Calendar tab (`CalendarPage`), the Good days tab (`GoodDaysView`), the old Chinese rater `goodDays.ts`, `purposes.ts`, `ics.ts`, and `gooddays/` (one scorer per art, finder, person, words, slots, `.ics` events) |
| `chart/` | 11 | 1,642 | The birth-chart engine every art uses (`engine/chart.ts`, `artTime.ts`, `time.ts`, `places.ts`, `toExport.ts`), the Birth details form, and the Bazi views (`ChartView`, `ChartAnalysisView`) |
| `components/` | 1 | 27 | `CopyForClaudeButton.tsx` (Bazi only) |
| `export/` | 16 | 2,337 | The old Bazi `bazi-chart/v1` export (`derive`, `formatForClaude`, `types`, `copyToClipboard`, `index`) and the Export tab in `export/calendar/` (`document`, `range`, `context`, `ExportPage`, `arts/chinese|eastAsia|south|west.ts`) |
| `fortune/` | 20 | 2,319 | Fortune tab (`FortunePage`), `liuyao/`, `xiaoliuren/`, `daliuren/`, shared `terms.th.ts` |
| `home/` | 2 | 300 | Atlas map (`AtlasHome`) |
| `i18n/` | 3 | 79 | `lang.ts` (`tr`, `pick`, `useLang`), `thai.ts` (`thaiList`) |
| `iching/` | 13 | 2,444 | Plum Blossom (a fortune art, but outside `fortune/`); its hexagram data is also used by `fortune/liuyao` |
| `install/` | 3 | 204 | PWA install |
| `learn/` | 25 | 3,020 | About the arts page, `articles/<id>.ts` and `<id>.th.ts` |
| `lucky/` | 5 | 576 | Lucky colours and numbers for six arts in one file (`lucky.ts`, 387 lines, 30.7 KB) |
| `match/` | 10 | 1,874 | Compatibility: `east.ts` (Bazi, Saju, Nine Star, Zi Wei, feng shui), `south.ts` (Thai, Hindu), `west.ts` (Western, numerology), `match.ts`, words |
| `people/` | 6 | 601 | Saved people, `PersonSwitch`, `ProfilePage`, `personChart`, `useSyncMe` |
| `reading/` | 12 | 2,382 | The Bazi reading (`baziReading`, `baziWords*`, `baziPlain`) mixed with app-wide reading parts (`types.ts`, `readingMode.ts`, `plainCheck.ts`, `ReadingView.tsx`, `snapshot.test.ts`) |
| `shared/` | 8 | 1,119 | `ganzhi.ts`, `analysis.ts` (Bazi analysis, 591 lines), `flow.ts`, `myChart.ts`, `settings.ts`, `NumberInput` |
| `systems/` | 137 | 30,197 | Art lists (`systems.ts`, `groups.ts`), looks (`themes.ts`, `pageTheme.ts`, CSS), the Readings tab (`ReadPage`, `FamilyPage`, `GroupPage`, `SystemsPage`), Read together (`together.ts`, `togetherWords*`), `CopyText`, and one folder per art except Bazi's real code: `bazi/` (2 files, 102 lines), `flyingstars/`, `ninestar/`, `numerology/`, `saju/`, `thai/`, `vedic/`, `western/`, `ziwei/` |
| `today/` | 4 | 550 | Today tab |
| `yearahead/` | 6 | 1,103 | Year ahead: one function per art inside `yearAhead.ts` |

### Where the split is muddled

Each art's code lives in many folders. The table shows, for each art, every file outside `src/systems/<art>/` that imports from it (tests left out):

| Art | Files outside its folder | Where |
|---|---|---|
| Thai | 17 | `calendar/CalendarPage`, `calendar/gooddays/{person,thai,words,words.th}`, `export/calendar/arts/south`, `match/{south,words,words.th}`, `people/personChart`, `systems/{GroupPage,together,togetherWords,togetherWords.th}`, `yearahead/{words,words.th,yearAhead}` |
| Western | 13 | the same pattern, `export/.../west`, `match/west` |
| Nine Star Ki | 30 | the same, plus 11 files in `systems/flyingstars/` |
| Saju | 13 | `calendar/gooddays/korean`, `export/.../eastAsia`, `match/east`, … |
| Numerology | 18 | also `export/calendar/{ExportPage,context}`, `match/{MatchPage,types}` |
| Flying Stars | 14 | also `export/calendar/{ExportPage,context}` |
| Zi Wei | 16 | `calendar/gooddays/ziwei`, `export/.../chinese`, `match/east`, … |
| Vedic | 19 | also `today/TodayPage`, `calendar/GoodDaysView`, `export/.../context`, `lucky/forPerson` (all for `BANGKOK` and `Place`) |

Bazi is the worst: it has no real folder. Its code is in `chart/` (views), `reading/`, `shared/analysis.ts`, `shared/flow.ts`, `shared/myChart.ts`, eight files in `calendar/`, `calendar/gooddays/chinese.ts`, `calendar/goodDays.ts`, `export/` (whole old export), `components/`, `systems/bazi/`, `match/east.ts`, `yearahead/yearAhead.ts` (`baziMonth`), `lucky/lucky.ts` (`chineseLuck`), `export/calendar/arts/chinese.ts` and `learn/articles/bazi*.ts`.

Other muddles:
- Features group arts in different ways: Compatibility by three families (`east`, `south`, `west`), Export by four (`chinese`, `eastAsia`, `south`, `west`), Good days by one file per art, Year ahead and Lucky by one function per art in a single file.
- Feature word files hold every art: `calendar/gooddays/words.ts` (737 lines), `match/words.ts` (328), `yearahead/words.ts` (209), `systems/togetherWords.ts` (327), each with a `.th.ts` twin.
- `calendar/goodDays.ts` (old Chinese rater, also re-exports `PURPOSES`) sits next to the folder `calendar/gooddays/`; the names differ only in case. Nine files import `PURPOSES` through `goodDays.ts` instead of `purposes.ts`.
- `iching/` is a fortune art outside `fortune/`.
- Shared things live inside arts: `BANGKOK` and `Place` in `systems/vedic/panchang.ts` (used by Today, Good days, Export); `thaiDayStart` in `systems/thai/thai.ts` (used by `people/personChart.ts`); `PLANET_HOUR_USE` in `calendar/gooddays/hourUse.ts` (used by `systems/western/words.th.ts`).
- Layer inversions at folder level: `shared/` imports `calendar/interactions` (`analysis.ts`, `flow.ts`); `calendar/ics.ts` imports `today/today.ts` while `today/` imports `calendar/` 10 times; `chart/` imports `reading/` (Bazi words) while `reading/` imports `chart/`; every art imports `systems/CopyText` while `systems/` imports every art; `systems/flyingstars` imports `systems/ninestar` 11 times.
- Two copy buttons: `systems/CopyText.tsx` (all arts but Bazi, in English and Thai) and `components/CopyForClaudeButton.tsx` (Bazi only, English only: "Copy for Claude", "Copied — paste into Claude").
- Two test layouts: `calendar/__tests__/` (3 files) and tests beside the code (67 files).
- `scripts/calendar.ts` (a command-line calendar, run with `node`, not documented in README or HANDOVER) imports `src/calendar/index.ts`, which is the only reason that subtree uses `.ts` in imports (see section 4).

---

## 2. Repeated code

### Person hooks and pickers
- `useGdPerson` (`calendar/gooddays/useGdPerson.ts`): Good days, Today, Year ahead.
- Eight private copies inside the calendars, each doing `usePeople()` + `useZiHourRule()` + `activePerson` + `chartFor` + `useMemo`: `useMe` in `FlyingStarsCalendar.tsx:22`, `SajuCalendar.tsx:33`, `ThaiCalendar.tsx:47`, `NumerologyCalendar.tsx:20`, `WesternCalendar.tsx:19`, `NineStarCalendar.tsx:42`; `usePerson` in `VedicCalendar.tsx:38`, `ZiweiCalendar.tsx:22`.
- Inline versions in `ExportPage.tsx:106,130,152`, `MatchPage.tsx:49,148,161`, `ReadPage.tsx:17-21`, `ProfilePage.tsx:27`, `useSyncMe.ts:21`, `AtlasHome.tsx:75`, `FlyingStarsView.tsx:39`. In all, `chartFor(` is called in 13 places and `useZiHourRule()` in 15.
- The Chinese almanac (`CalendarView.tsx:285`) still reads the old saved chart through `useMyChart()` (`bazi.myChart.v1`), kept in step by `useSyncMe`.
- The fallback name differs: `tr({ en: 'you', th: 'คุณ' })` in `ThaiCalendar`, a bare `'you'` in `SajuCalendar.tsx:46` and `gdPerson`.
- Person pickers (`<select>` over `people.map`): `PersonSwitch.tsx:22`, `ProfilePage.tsx:48`, `ExportPage.tsx:258`, `MatchPage.tsx:181`.
- The birth place from a chart is built the same way twice: `useGdPerson.ts:19` and `export/calendar/context.ts:39` (`placeName || 'birth place'`).
- Every art's view of one person is built twice: `gdPerson()` (`calendar/gooddays/person.ts`, used by Good days, Today, Year ahead, Compatibility, Lucky) and Export's own `cached(chart, key, …)` per art (`export/calendar/context.ts:50`).

### `safe` helpers (5 copies, 3 return shapes)
`lucky/forPerson.ts:11` (→ `undefined`), `calendar/gooddays/person.ts:37` (→ `undefined`), `match/match.ts:28` (→ `null`), `export/calendar/context.ts:116` (→ `null`, exported), `yearahead/yearAhead.ts:318` (takes a fallback).

### English list joiner (13 identical copies)
`xs.slice(0, -1).join(', ')} and …` in `reading/baziPlain.ts:9`, `yearahead/words.ts:101`, `match/words.ts:151`, `match/types.ts:39`, `systems/togetherWords.ts:165`, and the `words.ts` of `flyingstars:198`, `saju:333`, `vedic:438`, `ziwei:185`, `numerology:284`, `western:160`, `ninestar:121`, plus `thai/plainTexts.ts:89` (`andList`). Export has a different `list` (`context.ts:90`, joins with commas, gives `-` when empty). Thai uses one `thaiList` (`i18n/thai.ts`), aliased as `list` in 11 files.

### `t(en, th)` helper (12 copies)
`const t = (en: string, th: string) => tr({ en, th }, lang)` in `ExportPage.tsx:132`, `SajuCalendar.tsx:67`, `SajuView.tsx:20`, `InstallButton.tsx:10`, `MatchPage.tsx:54,87,147`, `GoodDaysView.tsx:236` (as `T`), `ChartView.tsx:34`, `ChartAnalysisView.tsx:41`, `ProfilePage.tsx:17`, `personChart.ts:39`.

### Date maths
- `YMD` type defined 5 times: `export/calendar/range.ts:2`, `systems/thai/thai.ts:8`, `systems/numerology/numerology.ts:202`, `systems/ninestar/ninestar.ts:8`, `calendar/gooddays/types.ts:9`.
- Two `LocalDateTime` types: `calendar/time.ts` (with seconds) and `chart/engine/time.ts` (without).
- `padStart(2, '0')`: 36 sites in 32 files; named `pad`/`pad2` helpers in 14 files (`range.ts:14`, `gooddays/types.ts:108`, `ics.ts:18`, `calendar/time.ts:46`, `days.ts:61,99`, `panchang.ts:118`, `ziwei.ts:354`, `ChartView.tsx:10`, `toExport.ts:29`, `personChart.ts:30`, the four fortune pages).
- Days in a month by `new Date(Date.UTC(y, m, 0)).getUTCDate()`: 10 copies (`document.ts:100`, `range.ts:81,98`, `flyingstars/calendarDays.ts:84`, `saju/almanac.ts:308`, `panchang.ts:122`, `ziwei.ts:588`, `thaiDays.ts:25`, `numerology/calendarDays.ts:21`, `ninestar.ts:242`) beside an exported `daysInMonth` in `calendar/time.ts:51`.
- `addDays`: 4 versions (`range.ts:29`, `thai.ts:98`, `calendar/time.ts:40`, `gooddays/vedic.ts:218`).
- Hour-and-minute text: at least 8 versions (`gooddays/types.ts:109 hm`, `ics.ts:117 hhmm`, `export/calendar/context.ts:68 hhmm`, `thai/words.ts:237`, `thai/words.th.ts:15`, `thaiDays.ts:60`, `WesternCalendar.tsx:16`, `vedic.ts:437 fmtTime`, `personChart.ts:31`). They are not all the same (wrap at 24 h, rounding, `Date` versus minutes), so they cannot all be merged blindly.
- Date in a time zone through `Intl.DateTimeFormat`: 16 sites (`today.ts:8 nowIn`, `ics.ts:29`, `context.ts:69,73,84`, `vedic.ts:434,438`, `VedicCalendar.tsx:53 localIso`, `vedic/plainTexts.ts:118,121`, `vedic/words.th.ts:57`, `gooddays/words.ts:465`, `gooddays/words.th.ts:229`, `chart/engine/time.ts:13`, `formState.ts:56`).
- "Today" from the browser clock, not Bangkok: `GoodDaysView.tsx:44`, and the eight calendars' starting month (`now.getMonth() + 1`).
- File download helpers: 4 (`CalendarView.tsx:90`, `ics.ts:89`, `people.ts:175`, `ExportPage.tsx:224`).

### Bangkok-time and fixed-offset sums
- `ms + 7 * 3_600_000` for a Bangkok date: `yearahead/yearAhead.ts:64`, `yearahead/YearAheadPage.tsx:28`, `systems/thai/thai.ts:88`; `noon - 7 * 3_600_000` in `calendar/gooddays/korean.ts:142`.
- Other fixed offsets: Japan +9 in `ninestar.ts:50`, China +8 in `ninestar.ts:166`, `gooddays/flyingstars.ts:117`, `export/derive.ts:95`; Korea `KST = 9 * 3_600_000` in `saju/almanac.ts:15`; `LIBRARY_UTC_OFFSET = 8` in `calendar/time.ts`.
- `BANGKOK` defined twice with different values: `systems/vedic/panchang.ts:14` (13.75, 100.5, used by Today, Good days, Export, Vedic calendar) and `systems/western/WesternCalendar.tsx:15` (13.7563, 100.5018, no time zone). A third entry is in `chart/engine/places.ts:11`. Merging them would move Western planetary hours slightly, so the Western value must stay as it is (or the change must be shown to Po first).
- `Place` defined 3 times with the same shape (`vedic/panchang.ts:8`, `gooddays/types.ts:11`, `chart/engine/places.ts:1`), plus an alias in `gooddays/thai.ts:11` and an unrelated map pin `Place` in `AtlasHome.tsx:13`.
- Waking hours 07:00–21:00: `DAY_FROM`/`DAY_TO` in `gooddays/types.ts:134`, `WAKE_FROM` in `ics.ts:100`, and literal `7 * 60` / `21 * 60` in `gooddays/thai.ts:142`, `vedic.ts:129`, `western.ts:188`.

### Tones and grades
Seven vocabularies for "good or bad":
- `Grade` Excellent, Good, Fair, Avoid (`gooddays/types.ts:8`);
- `SlotRating` good, fair, poor (`gooddays/types.ts`);
- `Tone` good, mixed, hard, neutral (`yearAhead.ts:24`);
- `MatchTone` good, mixed, hard (`match/types.ts:9`);
- good, mixed, poor four times (`iching/cast.ts:233`, `liuyao.ts:235 YaoTone`, `xiaoliuren.ts:11 XlrTone`, `daliuren.ts:262 LrTone`);
- reading sections favourable, mixed, challenging (`reading/types.ts`);
- `'good' | 'bad'` in the Flying Stars calendar (`FlyingStarsCalendar.tsx:208`).

Their words are written out separately:
- Grades: Today `GRADE` (`TodayPage.tsx:36`), Good days `GRADE_TH` + `gradeWord` (`calendar/words.th.ts:19`, `GoodDaysView.tsx:42`).
- Match: `TONE_WORD` twice (`MatchPage.tsx:31` English and Thai, `match.ts:82` lower case).
- Year ahead: `TONE` (`YearAheadPage.tsx:12`).
- Fortune: "Leans good / Mixed / Leans poor" twice (`liuyao/text.ts:4 TONE_WORD`, `daliuren/text.ts:4 LR_TONE`), `TONE_TH` (`fortune/terms.th.ts:17`), `EN.tone` (`XiaoLiuRenPage.tsx:21`).

The "net of the arts against a third" rule is written four times, with real differences:
- `monthTone` (`yearAhead.ts:308`, `ceil(n/3)` over arts with a view);
- `overallTone` (`match.ts:37`, `ceil(n/3)` over all arts);
- `combine` (`gooddays/finder.ts:74`, `n/3` with no rounding, plus Excellent at two-thirds);
- `combinedSlots` (`today.ts:64`, a fraction of 1/3).

The `IN_GROUP` label for the Chinese row is written twice with different Thai: `GoodDaysView.tsx:39` 'ปฏิทินจีนและดวงจีน' and `TodayPage.tsx:37` 'ปฏิทินและดวงจีน'.

### Stores in `localStorage`
- The same small store (a `listeners` set, a cache, `useSyncExternalStore`) is written 7 times: `i18n/lang.ts`, `people/people.ts`, `shared/settings.ts`, `shared/myChart.ts`, `reading/readingMode.ts`, `systems/numerology/names.ts`, `install/install.ts`.
- The month-and-options state of a calendar (`{ year, month, ...JSON.parse(localStorage.getItem(KEY)) }` plus a setter) is written 8 times, once per art calendar.
- Storage is reached three ways: `globalThis.localStorage?.` (34 lines), bare `localStorage.` (37 lines), and an injected `store` argument (`groups.ts`). Bare `localStorage` throws where there is no storage.

### Other repeats
- Ten Gods worked out twice: `shared/ganzhi.ts:107 tenGod` (simplified labels 劫财) and `export/derive.ts:26 tenGod` (its own `"Rob Wealth 劫財"` labels in traditional characters, its own `produces`/`controls` by index). `derive.ts` also exports `STEMS`/`BRANCHES` as the info objects, while `shared/ganzhi.ts` exports arrays under the same names.
- Branch strings written again: `flyingstars/flyingstars.ts:276 BRANCHES`, `ninestar/ninestar.ts:27 BRANCHES`, `flyingstars/calendarDays.ts:75 STEMS`.
- `liuyao.ts:112 COMBINE` repeats `SIX_COMBINE`.
- Clipboard writes: `systems/CopyText.tsx`, `export/copyToClipboard.ts`, `CalendarView.tsx:304`.
- Art method text twice: `ART_NAMES[*].method` (`gooddays/types.ts:69`) and `ART_METHOD`/`ART_METHOD_TH` (`GoodDaysView.tsx:59,72`, longer text).

---

## 3. The `interactions` and `ganzhi` modules

### `ganzhi`: two modules plus one rival
| Module | Lines | Holds | Imported by |
|---|---|---|---|
| `shared/ganzhi.ts` | 130 | `STEMS`, `BRANCHES`, `STEM_INFO`, `BRANCH_INFO`, `ELEMENTS`, `ELEMENT_CN`, `TenGod`, `TEN_GOD_EN`, `GENERATES`, `CONTROLS`, `tenGod`, `isStem`, `isBranch`, `splitGanZhi` | about 80 files across every folder |
| `calendar/ganzhi.ts` | 31 | Re-exports part of `shared/ganzhi.ts` (`BRANCHES`, `STEMS`, `TEN_GOD_EN`, `tenGod` and types) and adds `Pillar`, `stemElement`, `hiddenStems`, `parsePillar`, `pillarText`, `describePillar`, `stemIndex` | `calendar/days.ts`, `solarTerms.ts`, `interactions.ts`, `export.ts`, `index.ts` (all with `.ts` endings) and `export/calendar/arts/chinese.ts` (`pillarText`) |
| `export/derive.ts` | 171 | Its own `tenGod` with English-plus-traditional labels, `STEMS = STEM_INFO`, `BRANCHES = BRANCH_INFO` | `export/formatForClaude.ts`, `export/index.ts` |

The calendar copy is a thin layer, kept because `scripts/calendar.ts` and `calendar/index.ts` load it with `.ts` endings. `Pillar` (here) and `SimplePillar` (`shared/analysis.ts`) are two shapes for the same thing.

### `interactions`: one table file, three relation finders, one extra table
| Code | Compares | Labels | Callers |
|---|---|---|---|
| `calendar/interactions.ts` (122 lines): tables `STEM_COMBINE`, `STEM_CLASH`, `SIX_COMBINE`, `SIX_CLASH`, `SIX_HARM`, `DESTRUCTION`, `PUNISHMENT`, `SELF_PUNISH`, `THREE_HARMONY`, `DIRECTIONAL`, `pairKey`; `interact()` and `summarise()` | a day pillar against the natal chart | `天干冲`, `六冲`, `三会` (simplified); half three-harmony when the day or a present branch is the cardinal one; adds `伏吟` and `反吟` | `shared/flow.ts`, `calendar/export.ts`, `CalendarView.tsx` (type) |
| `shared/analysis.ts:381 natalInteractions()` | pillars inside one chart | `天干沖`, `六沖`, `三會` (traditional) with English names; half three-harmony only when the cardinal is present; three-way punishment | Bazi analysis (chart page, export) |
| `systems/saju/saju.ts:259 relationsOf()` | pillars inside one chart | Korean names (`천간합`, `충`, …), punishment kinds by name, adds `원진` (`WONJIN`) | Saju only |
| `match/east.ts` | two people's pillars | own wording | Compatibility |

Direct table users: `match/east.ts`, `SajuCalendar.tsx`, `export/calendar/arts/eastAsia.ts`, `calendar/goodDays.ts`, `gooddays/chinese.ts`, `gooddays/korean.ts`, plus `words.ts`/`words.th.ts` of Good days for `PillarName`.

The tables are shared already. The pair loop is written three times with small, output-visible differences (simplified versus traditional characters, half-frame rule). `summarise()` has no caller. Because `shared/` imports these tables from `calendar/`, the shared layer depends on a feature folder.

---

## 4. Import styles and circular imports

- Relative imports with an ending (`.ts`/`.tsx`): 24 lines in 8 files, all in `calendar/` (`index.ts`, `days.ts`, `ganzhi.ts`, `solarTerms.ts`, `interactions.ts`, `export.ts`, `__tests__/calendar.test.ts`) plus `main.tsx` (`./App.tsx`). Without an ending: 1,623 lines. `tsconfig` allows both (`allowImportingTsExtensions`, `moduleResolution: bundler`).
- Why the endings exist: `scripts/calendar.ts` runs under plain `node` (Node 22 type stripping), which needs full endings for every file it loads. I ran it and it works. Any move of `calendar/` files must keep that script working or replace it.
- Other style splits:
  - double quotes and semicolons in the 7 `export/` files of the old Bazi export and `CopyForClaudeButton.tsx`;
  - semicolons in 6 `calendar/` files;
  - everywhere else, single quotes and no semicolons.
- Deep relative paths (`../../../`): 50 lines.

Circular imports (found with an import-graph script; `import type` edges marked):
- **Real cycles at run time (2):**
  - `fortune/liuyao/liuyao.ts` ↔ `fortune/liuyao/words.ts`. Each imports values from the other.
  - `fortune/daliuren/daliuren.ts` → `words.ts` → `text.ts` / `words.th.ts` → `daliuren.ts`.

  Both work today only because the values are read after load.
- **Type-only cycles (19), harmless at run time but tangled:**
  - every `words.ts` ↔ `words.th.ts` pair (`words.ts` imports the Thai table; `words.th.ts` imports the interface type back) in `reading/baziWords`, ninestar, flyingstars, saju, thai, western, ziwei, togetherWords, gooddays, yearahead, iching, xiaoliuren, `systems.ts`↔`systems.th.ts`, `groups.ts`↔`groups.th.ts`;
  - larger rings in numerology (`reading`→`words`→`plainTexts`→`reading`, 5 files), vedic (`reading`→`yogas`→`words`→`plainTexts`→`reading`, 7 files) and match (`types`→`words`→`types`);
  - `chart/engine/chart.ts` ↔ `artTime.ts`;
  - `calendar/gooddays/types.ts` ↔ `person.ts`.
- **Folder-level cycles:** `systems` ↔ each `systems/<art>` (through `CopyText`), `calendar` ↔ `systems/{flyingstars,saju,western}`, `calendar` ↔ `today`, `calendar` ↔ `shared`, `chart` ↔ `reading`.
- oxlint runs only `react` and `typescript` rules. Nothing stops new cycles.

Unused exports (no reference anywhere but their own definition): `useSystem` (`systems/systems.ts:213`, the whole `bazi.system.v1` writer), `YA_ART` (`yearahead/yearAhead.ts:59`), `GOODDAYS_WORDS` (`gooddays/words.ts:734`), `artExport` (`document.ts:31`), `getSharedSettings`, `godLabel` (`flow.ts:90`), `STRUCTURE_OF_GOD`, `summarise` (`interactions.ts`), `ACTIVITY_SHORT`, `DAY_LORD_EN`, `RASHI_DEV`, `ownSigns`, `VARA_LORD`, `CHANGSHENG_TEXT`, `LUCKY_STARS`, `MALEFIC_STARS`, `lunarYearOn`, `TRANSIT_NAME`, `ALL_BODIES`, `dayCycle`, `firstClause`. Check each by hand before deleting.

---

## 5. Large files

### Code files over about 500 lines
| Lines | Size | File |
|---|---|---|
| 593 | 24.1 KB | `systems/ziwei/ziwei.ts` |
| 591 | 30.4 KB | `shared/analysis.ts` (Bazi strength, stars, relations, Ming Gua, pattern, palaces) |
| 551 | 30.8 KB | `systems/saju/saju.ts` |
| 533 | 39.7 KB | `calendar/GoodDaysView.tsx` (lines up to 1,054 characters; also holds `ART_METHOD`/`ART_METHOD_TH` text) |
| 520 | 21.9 KB | `systems/numerology/reading.ts` |

Heavy files just under the line limit: `saju/reading.ts` 473 lines; `systems/together.ts` 457; `ExportPage.tsx` 427 (23.6 KB); `NumerologyView.tsx` 419 (25.9 KB); `baziReading.ts` 408; `vedic/vedic.ts` 440; `lucky/lucky.ts` 387 (30.7 KB, six arts in one file); `VedicCalendar.tsx` 320 (23.1 KB); `TodayPage.tsx` 342.

### Word and text tables over about 500 lines (listed apart; these are data)
`vedic/words.ts` 977, `saju/words.th.ts` 777 (100 KB), `reading/baziWords.th.ts` 769, `calendar/gooddays/words.ts` 737, `numerology/words.ts` 643, `vedic/words.th.ts` 598, `saju/words.ts` 581, `reading/baziWords.ts` 546, `numerology/plainTexts.ts` 539, `iching/words.th.ts` 538, `ziwei/texts.ts` 523, `ziwei/texts.th.ts` 511. Close behind: `thai/words.th.ts` 491, `numerology/texts.th.ts` 489 (97 KB), `gooddays/words.th.ts` 478, `numerology/texts.ts` 466, `thai/words.ts` 460.

Words still inside views: 54 `.tsx` files hold Thai text inline. The most are in `GoodDaysView` (84 lines with Thai), `NumerologyView` (83), `ExportPage` (69), `VedicCalendar` (63, which even has a separate `DayDetailTh` component), `LiuYaoPage` (58), `CalendarView` (57), `ThaiCalendar` and `ChartForm` (52 each). There are 505 inline `tr({ en: … })` calls.

---

## 6. Every list of arts

The same nine arts are named by **four type names**: `SystemId` (`systems/systems.ts:5`), `ArtId` (`calendar/gooddays/types.ts:7`), `ArtKey` (`match/words.ts:25`), and the local `Art` in `CalendarPage.tsx:30`. There is also a subset `LuckArt` (`lucky/lucky.ts:27`). `FortunePage.tsx:16` uses `ArtKey` again for a different set.

| List | File | Holds | Order |
|---|---|---|---|
| `SYSTEMS` | `systems/systems.ts:20` | info per art (origin, how, strengths, limits, ready flag) | bazi, thai, western, ninestar, saju, numerology, flyingstars, ziwei, vedic |
| `SYSTEMS_TH` | `systems/systems.th.ts:8` | the same in Thai | same |
| `GROUPS[].arts` | `systems/groups.ts:22` | six cultures and their arts | chinese (bazi, ziwei, flyingstars), japanese (ninestar), korean (saju), thai, indian (vedic), western (western, numerology) |
| `FAMILIES[].groups` | `systems/groups.ts:86` | three families | east (chinese, **korean, japanese**), south (indian, thai), west |
| `ALL_GROUPED` | `systems/groups.ts:140` | arts in culture order | bazi, ziwei, flyingstars, ninestar, saju, thai, vedic, western, numerology |
| `THEMES` | `systems/themes.ts:32` | each art's colours and fonts | culture order |
| `SEALS` | `systems/pageTheme.ts:9` | seal glyph per art | culture order |
| `ArtView` switch | `systems/GroupPage.tsx:22` | art → Readings component | culture order |
| `ARTS` + render chain | `calendar/CalendarPage.tsx:19,68-76` | art → calendar name, native name, component | SYSTEMS order |
| `ART_NAMES`, `ART_NAMES_TH`, `ART_ORDER` | `calendar/gooddays/types.ts:69,82,97` | Good days names ("Korean", "Feng shui", "Hindu"), method, Thai names; order | SYSTEMS order |
| `SCORERS` | `calendar/gooddays/finder.ts:16` | art → good-day scorer | SYSTEMS order |
| `ART_METHOD`, `ART_METHOD_TH`, `IN_GROUP` | `calendar/GoodDaysView.tsx:59,72,39` | longer method text; Chinese row name | — |
| `IN_GROUP` | `today/TodayPage.tsx:37` | Chinese row name (different Thai) | — |
| Today art filter | `today/TodayPage.tsx:55,79` | uses `ART_ORDER` | SYSTEMS order |
| `runs` | `match/match.ts:52` | art → compatibility reader and skip reason | culture order |
| `artName`, `method` | `match/words.ts:155` and `words.th.ts` | match names ("Bazi", "Korean", "Hindu") | — |
| months' `arts` array | `yearahead/yearAhead.ts:338` | art → month reader | bazi, vedic, western, ninestar, ziwei, numerology, thai |
| `art` (`YA_ART`, unused) | `yearahead/words.ts:34`, `yearAhead.ts:59` | Year ahead names and "how" | bazi, vedic, western, ninestar, ziwei, numerology, saju, thai |
| `BY_ID`, `EXPORT_ARTS` | `export/calendar/document.ts:18,29` | art → `ArtExport` | culture order |
| `CHARS_PER_DAY`, `PROFILE_CHARS` | `export/calendar/document.ts:236,237` | size estimates per art | — |
| `ART_TH`, `ART_LABEL` | `export/calendar/ExportPage.tsx:23,44` | Export labels ("Saju", "Vedic", Thai 'ซาจู') | culture order |
| `personLuck`, `dayLuck` | `lucky/forPerson.ts:19,38` | art → lucky rule (6 arts, order written in code) | thai, bazi, vedic, western, ninestar, numerology |
| `ARTICLES`, `ARTICLES_TH` | `learn/articles/index.ts:27` | articles, including `iching` | bazi, saju, ziwei, ninestar, flyingstars, iching, thai, vedic, western, numerology |
| `readTogether` sections | `systems/together.ts`, `togetherWords*.ts:42…` | per-art summary words | culture order |
| `PLACES` | `home/AtlasHome.tsx:24` | map pins per culture, with art names in text | western, indian, thai, chinese, korean, japanese |
| `ARTS` (fortune) | `fortune/FortunePage.tsx:10` | plum, liuyao, xiaoliuren, daliuren | — |
| `ALL_TABS` | `App.tsx:20` | header tabs and atlas links | home, today, people, read, year, match, calendar, gooddays, fortune, learn, export |
| `ArtTime` | `chart/engine/artTime.ts` | art time choices (saju, ziwei, thai) | — |
| `GdPerson` fields | `calendar/gooddays/person.ts:15` | per-art views of a person | — |
| Header marks | `App.tsx` | `中 · 日 · 한 · ไทย · भा · W` | — |

There are at least **six different orders** (SYSTEMS, culture, family, Year ahead, Lucky, Articles), and art names differ by page: Saju is "Korean" in Good days and Compatibility, "Saju" in Export and "ซาจู" or "เกาหลี" in Thai. A registry must carry each page's order and names unchanged. Otherwise lists, documents and the golden output will change.

---

## 7. `localStorage` keys (never rename)

33 keys, used from 30 files. All but one start with `bazi.`. **`bazi-calendar-settings` uses a hyphen**, so the ROADMAP line "they all start with `bazi.`" is not quite right. The people-file kind `bazi-iching-people` (`people.ts:149`) and the download names (`bazi-calendar-<year>.csv`, `good-days-…ics`, `good-times-….ics`, `calendar-<name>-<from>-to-<to>.md`) are also part of what users keep and must not change.

| Key | Written | Read |
|---|---|---|
| `bazi.people.v1` | `people/people.ts` | `people/people.ts` (`usePeople`, everywhere) |
| `bazi.chartForm.v1` | (old) | `people/people.ts` once, moved into people |
| `bazi.flyingstars.gender.v1` | (old) | removed on load by `people/people.ts` |
| `bazi.myChart.v1` | `shared/myChart.ts` via `people/useSyncMe.ts` | `shared/myChart.ts` (`useMyChart` in `CalendarView`, `getMyChart` in `useSyncMe`) |
| `bazi.shared.v1` | `shared/settings.ts` | `shared/settings.ts` (`useZiHourRule`, 15 callers) |
| `bazi.lang.v1` | `i18n/lang.ts` | `i18n/lang.ts`; tests set it |
| `bazi.readingMode.v1` | `reading/readingMode.ts` | same |
| `bazi.system.v1` | `systems/systems.ts` (`useSystem`, unused) | `systems/systems.ts`; `systems/groups.ts` (old choice, migrated) |
| `bazi.group.v1` | `systems/groups.ts` | same |
| `bazi.groupOpen.v1` | `systems/groups.ts` | same |
| `bazi.calendarArt` | `calendar/CalendarPage.tsx` | same |
| `bazi-calendar-settings` | `calendar/CalendarView.tsx` | same |
| `bazi.thaiCalendar`, `bazi.westernCalendar`, `bazi.ninestarCalendar`, `bazi.sajuCalendar`, `bazi.numerologyCalendar`, `bazi.flyingstarsCalendar`, `bazi.ziweiCalendar`, `bazi.vedicCalendar` | each art's `*Calendar.tsx` | same |
| `bazi.vedicCalendarPlace` | `systems/vedic/VedicCalendar.tsx` | same |
| `bazi.vedicStyle` | `systems/vedic/VedicView.tsx` | same |
| `bazi.westernHouses` | `systems/western/WesternView.tsx` | `WesternView.tsx`; `export/calendar/arts/west.ts` |
| `bazi.flyingstars.homes.v1` | `systems/flyingstars/home.ts` | `home.ts` (Flying Stars view, Export) |
| `bazi.numerologyNames.v1` | `systems/numerology/names.ts` | `names.ts` (Numerology view, Export, Compatibility) |
| `bazi.goodDaysArt` | `calendar/GoodDaysView.tsx` | same |
| `bazi.today.v1` | `today/TodayPage.tsx` | same |
| `bazi.match.v1` | `match/MatchPage.tsx` | same |
| `bazi.calendarExport.v1` | `export/calendar/ExportPage.tsx` | same |
| `bazi.fortune.art.v1` | `fortune/FortunePage.tsx` | same |
| `bazi.plum.history.v1` | `iching/PlumPage.tsx` (also clears) | same |
| `bazi.liuyao.history.v1` | `fortune/liuyao/LiuYaoPage.tsx` (also clears) | same |
| `bazi.learn.v1` | `learn/LearnPage.tsx` | same |

The service worker cache name (`CACHE` in `public/sw.js`) is not `localStorage`, but it is also stored, and changing it throws the cache away.

---

## 8. Proposed target structure

Rules:
- An **art** is one folder exporting one registry object.
- A **section** is one folder exporting one registry object that lists its arts and the tabs it adds.
- **Core** holds everything shared and imports no art, page or section.
- **Pages** (features across arts) read the registry and never import an art folder directly.
- Imports point only downwards: `app` → `sections` → `pages` → `arts` → `core`.

```
src/
  app/
    App.tsx              shell: header, tabs, footer notice (entertainment notice kept here, shown for every section)
    main.tsx
    tabs.ts              tab order and hash aliases ('chart'→'read', 'iching'→'fortune'), built from SECTIONS
  core/
    time/                ymd.ts (YMD, pad2, isoOf, addDays, daysInMonth), zone.ts (zoneOffsetMinutes, dateAtOffset, nowIn,
                         hhmm variants, offsetLabel, zonedTime), place.ts (Place, BANGKOK, BUILT_IN_PLACES), clock.ts (useClock)
    chart/               the birth-chart engine (today chart/engine/*): computeChart, artTime, toExport
    ganzhi/              tables.ts (today shared/ganzhi + calendar/ganzhi pillar helpers + derive's labels as a map),
                         relations.ts (one table set and one pair finder; callers keep their own labels)
    luoshu/              Lo Shu boards, nine stars, 24 mountains (shared by Nine Star Ki, Flying Stars and the step 13 compass)
    astro/               ephemeris.ts
    i18n/                lang.ts, useT(), thaiList, words type helpers
    text/                andList, dashList, demote, readingText, safe/safeOr, download, copyText
    tone/                Grade, SlotRating, Tone, MatchTone, OracleTone, their words (EN/TH), netTone variants
    store/               keys.ts (all 33 keys as constants), storage.ts (readJson/writeJson with try/catch),
                         createStore() (the useSyncExternalStore pattern), useMonthState(key)
    reading/             Reading types, readingMode, plainCheck, ReadingView, CopyText (one copy button)
    ui/                  NumberInput, PersonSelect, Pills, SlotTimeline
  people/                people.ts, personChart.ts, usePerson.ts (one hook → PersonView: chart, per-art views, birth place),
                         PersonSwitch, ProfilePage, ChartForm
  arts/
    types.ts             ArtModule, OracleModule
    registry.ts          ARTS (chart arts), ORACLES (fortune arts), per-page orders
    bazi/                index.ts + chart views, reading, words, analysis, flow, almanac calendar, goodDays, yearAhead,
                         match, export (both exports), lucky, article(.th), theme, css, tests
    saju/ ziwei/ flyingstars/ ninestar/ thai/ vedic/ western/ numerology/     same shape
    plum/ liuyao/ xiaoliuren/ daliuren/                                         oracle shape
  pages/                 one folder per cross-art page; each reads the registry only
    today/ gooddays/ yearahead/ match/ export/ calendar/ readings/ learn/ home/
  sections/
    types.ts             SectionModule
    registry.ts          SECTIONS = [charts, fortune]   (step 13 adds spellcraft, herbs, … here)
    charts/index.ts      the chart arts, cultures and families, tabs: today, read, year, match, calendar, gooddays, export
    fortune/index.ts     the oracle arts, tab: fortune
  scripts/ (repo root)   calendar.ts imports core/ganzhi and arts/bazi/almanac
```

### Art registry entry

```ts
// arts/types.ts
import type { Lang, Tr } from '../core/i18n/lang'
import type { ChartResult } from '../core/chart/chart'
import type { Reading } from '../core/reading/types'
import type { PersonView } from '../people/usePerson'

export type ArtId = 'bazi' | 'thai' | 'western' | 'ninestar' | 'saju' | 'numerology' | 'flyingstars' | 'ziwei' | 'vedic'
export type CultureId = 'chinese' | 'japanese' | 'korean' | 'thai' | 'indian' | 'western'
type Lazy<P> = React.LazyExoticComponent<React.ComponentType<P>>

export interface ArtModule<C = unknown> {
  id: ArtId
  culture: CultureId
  /** Names kept per page, so no page's wording changes when it reads the registry. */
  names: {
    short: Tr                       // Good days and Today (ART_NAMES / ART_NAMES_TH)
    native: string                  // ART_NAMES.native
    seal: string                    // SEALS
    match: Tr                       // match/words artName
    exportLabel: [string, string]   // ART_LABEL
    exportTh: string                // ART_TH
    yearAhead?: Tr
    inGroup?: { goodDays: Tr; today: Tr }   // the two IN_GROUP labels, kept apart
  }
  info: { en: SystemInfo; th: SystemText }  // systems.ts + systems.th.ts
  theme: ArtTheme                            // themes.ts
  needsBirthTime?: boolean                   // Zi Wei
  /** The art's chart from the shared birth chart, and its "Copy chart data" text. */
  chart: { build(base: ChartResult, p: PersonView): C | null; text(c: C, name?: string): string }
  reading(c: C, opts: { today: Date; lang: Lang; person: PersonView }): Reading
  View: Lazy<{ chart: ChartResult; name?: string; personId: string }>
  calendar?: { name: Tr; native: string; Calendar: Lazy<object>; storageKey: string }
  goodDays?: (ctx: DayCtx) => ArtDay | null
  method?: { short: string; long: Tr }       // ART_NAMES.method, ART_METHOD(_TH)
  yearAhead?: { month?(p: PersonView, ym: YM, w: YaWords): ArtMonth | null; keyDates?(p: PersonView, from: number, to: number, w: YaWords): KeyDate[] }
  match?: (a: MatchPerson, b: MatchPerson, purpose: Purpose, opts: { today: Date; lang: Lang }) => ArtMatch | null
  matchSkip?: 'unread' | 'needsTime'
  export?: ArtExport                         // today's ArtExport, unchanged
  exportSize?: { perDay: number; profile: number }
  lucky?: { person?(p: PersonView): ArtLuck | null; day?(d: YMD, weekday: number, p: PersonView | null): ArtLuck | null }
  together?: TogetherPart                    // Read together
  article: { en: Article; th: Article }
  words?: { en: unknown; th: unknown }       // the art's word set, for tests
}

// arts/registry.ts
export const ARTS: Record<ArtId, ArtModule> = { bazi, thai, western, ninestar, saju, numerology, flyingstars, ziwei, vedic }
/** Each page's order, copied from today's code so nothing moves. One list may replace them later, with Po's OK. */
export const ORDER = {
  info:      ['bazi', 'thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic'], // SYSTEMS, ART_ORDER, CalendarPage
  culture:   ['bazi', 'ziwei', 'flyingstars', 'ninestar', 'saju', 'thai', 'vedic', 'western', 'numerology'], // ALL_GROUPED, match, export
  yearAhead: ['bazi', 'vedic', 'western', 'ninestar', 'ziwei', 'numerology', 'thai'],
  lucky:     ['thai', 'bazi', 'vedic', 'western', 'ninestar', 'numerology'],
  articles:  ['bazi', 'saju', 'ziwei', 'ninestar', 'flyingstars', 'iching', 'thai', 'vedic', 'western', 'numerology'],
} as const satisfies Record<string, readonly string[]>
```

A fortune art uses a smaller `OracleModule`: `{ id, name: Tr, Page: Lazy<object>, article?, theme?, historyKey? }`.

### Section registry entry

```ts
// sections/types.ts
export type SectionId = 'charts' | 'fortune'          // step 13 adds 'spellcraft' | 'herbs' | 'witchcraft' | 'pagan' | 'folk' | 'fengshui'
export interface TabEntry {
  id: string                    // hash id, unchanged ('today', 'read', 'year', …)
  label: Tr
  note: Tr                      // atlas link text
  icon: string
  Page: React.LazyExoticComponent<React.ComponentType<{ go(tab: string): void }>>
  aliases?: string[]            // old hashes: 'chart' → 'read', 'iching' → 'fortune'
  onHome?: boolean              // shown as an atlas link (today 'read' is not)
}
export interface SectionModule<E extends { id: string } = { id: string }> {
  id: SectionId
  name: Tr
  native?: string
  icon: string
  blurb: Tr
  theme: Theme                  // the section's look; arts inside keep their own
  entries: readonly E[]         // ArtModule for charts, OracleModule for fortune, PracticeModule later
  groups?: { cultures: GroupInfo[]; families: FamilyInfo[] }   // charts only, from today's groups.ts
  tabs: TabEntry[]
  home: { title: Tr; pin?: { x: number; y: number }; tiles?: HomeTile[] }
}

// sections/registry.ts
export const SECTIONS: SectionModule[] = [charts, fortune]
/** Header order today: home, today, people, read, year, match, calendar, gooddays, fortune, learn, export. */
export const TAB_ORDER = ['home', 'today', 'people', 'read', 'year', 'match', 'calendar', 'gooddays', 'fortune', 'learn', 'export'] as const
```

The shell's own tabs (`home`, `people`, `learn`) stay in `app/tabs.ts`. `TAB_ORDER` keeps today's header order while sections own their tabs. For step 13, a section of practice content (`PracticeModule`: `id`, `name`, `article`, `steps`, `sources`, `theme`) is one folder under `sections/` (or `arts/` if it has its own computations) plus one line in `SECTIONS`. The home page, header tabs, language words and looks already read from the registry. The feng shui compass slots into `arts/flyingstars` and uses `core/luoshu` (24 mountains) without new plumbing.

---

## 9. Migration plan (small pull requests, behaviour unchanged)

Every PR must pass:
- `npm test`, `npm run lint` with 0 warnings, and `npm run build`;
- `src/reading/__snapshots__/readings.txt` byte for byte;
- the new golden files byte for byte;
- `node scripts/calendar.ts 2027 --month 1 --chart "庚午 戊寅 甲子 丙寅"` printing the same output (save it once in PR 0);
- a check of the `localStorage` key list (PR 4 adds a test).

One area per PR; tick the step in ROADMAP in the last one.

**PR 0. Golden output test (no code moves).** Add `src/golden/golden.test.ts` writing `src/golden/__snapshots__/*.txt` with `toMatchFileSnapshot`. Use the same three people as the reading snapshot (Po; London 1987; Tokyo 2000 with no time), fixed dates (`today = 2026-12-15T05:00Z`, `vi.setSystemTime` for code that reads the clock), and both languages wherever the page has Thai. Cover:
- **Calendars:** for December 2026 and February 2027, the month data and day text of all nine calendars (`getCalendar` + `toMarkdown`/`toCsv`, Thai `thaiDays`, `westernDays`, Nine Star month, `saju/almanac`, numerology and Flying Stars `calendarDays`, Zi Wei month, `panchangMonth` for Bangkok and the birth place). Also `renderToString` of each calendar page.
- **Good days:** `findDays` for all arts and for each art alone, 31 days, three purposes (any matter, wedding, moving), `daytimeOnly` on and off, in English and Thai; `rankDays`; `dayEvents` + `toIcs`.
- **Today:** `findDays` for one day, `combinedSlots`, `nextGood`, `dayLuck`, `todayEvents`.
- **Year ahead:** `yearAhead` for 12 months from January 2027, in English and Thai.
- **Compatibility:** `compare` for Po with London (partner) and Po with Tokyo (business), in English and Thai, plus `matchText`.
- **Export:** `buildExport` for each person, all arts, profile, reading, periods, 7 day lines and Good days, both place choices; `formatChartForClaude`.
- **Also:** `personLuck`; `readTogether` per culture in English and Thai; every reading in **Thai** (the current snapshot covers English only); fixed casts of Plum Blossom, 六爻, 小六壬 and 大六壬 in English and Thai.

PR 0 also saves the CLI output.

**PR 1. Text helpers.** Add `core/text`: one `andList` (13 copies), `dashList` (Export's), `safe`/`safeOr` (5 copies; keep the `null`/`undefined`/fallback results per caller), `useT()` (12 copies of `t`), one `download` (4 copies), one copy button (merge `CopyForClaudeButton` into `CopyText` only if the text stays the same, so leave the Bazi button's English wording as it is). Check: golden and snapshot unchanged.

**PR 2. Dates, zones and places.** Add `core/time`:
- `YMD` (5 copies), `pad2`/`isoOf`, `daysInMonth` (10 copies), `addDays` (4 copies);
- `dateAtOffset(ms, hours)` for the +7/+8/+9 sums (8 sites), `nowIn`;
- `Place` (3 copies), `BANGKOK` from Vedic into core (the Western calendar keeps its own 13.7563/100.5018 as a named constant), `WAKING = { from: 420, to: 1260 }` (5 sites).

Merge only the time-text helpers that are identical; give the others names that say how they differ. Check: golden.

**PR 3. Ganzhi and relations.**
- Fold `calendar/ganzhi.ts` into `core/ganzhi/tables.ts`. Replace `export/derive.ts`'s `tenGod` with a label map over the shared `tenGod`, keeping its traditional-character labels.
- Move the relation tables to `core/ganzhi/relations.ts` with one pair finder, and turn `interact`, `natalInteractions`, `relationsOf` (Saju) and `liuyao`'s `COMBINE` into callers that keep their own labels and half-frame rule.

This removes the `shared → calendar` dependency. Check: golden, snapshot, CLI output.

**PR 4. Stores.** Add `core/store/keys.ts` with all 33 keys, `storage.ts` (always `globalThis.localStorage?` inside try/catch), `createStore()` for the 7 hand-written stores, and `useMonthState(key)` for the 8 calendars. Add a test that the key list equals today's list. Delete the unused `useSystem` but keep reading `bazi.system.v1` in `groups.ts`. Check: key test, golden, render tests.

**PR 5. One person hook.** `people/usePerson.ts` returns `{ person, name, isMe, chart, birthPlace, views }` (today's `useGdPerson` plus `gdPerson`), memoised per chart. Switch Good days, Today and Year ahead, the 8 calendar hooks, Export's and Compatibility's chart building, ReadPage and AtlasHome to it. Add one `PersonSelect` for the 4 pickers. Keep each fallback name exactly as it is today (`'you'` versus `tr(…)`). Check: golden, render tests.

**PR 6. Tones and grades.** Add `core/tone` with the seven vocabularies, their English and Thai words (Today, Good days, Year ahead, Compatibility and the four fortune pages), the two `IN_GROUP` labels kept apart, and the four net-of-arts rules as named functions with their current maths. Check: golden.

**PR 7. Registry skeleton (no file moves).** Add `arts/types.ts` and `arts/registry.ts` built from the existing modules, with `ORDER` and per-page names. Replace `SystemId`, `ArtId`, `ArtKey`, `Art` and `LuckArt` with one `ArtId`. Make these read the registry:
- `GROUPS`, `THEMES` and `SEALS`;
- the `ArtView` switch, the `CalendarPage` list and `SCORERS`;
- match `runs`, Export `BY_ID`, `ART_LABEL` and `ART_TH`;
- the Year ahead list, `personLuck`, `dayLuck` and `ARTICLES`.

A registry test replaces the "every art is in a group" check in `groups.test.ts` and also asserts every art has an article, a theme and a seal. Check: golden, snapshot, render tests.

**PRs 8–16. One art per PR,** moving its files into `arts/<id>/`: its view, calendar, chart, reading, words, Good days scorer (from `calendar/gooddays/<art>.ts`), Year ahead reader (out of `yearAhead.ts`), compatibility reader (out of `match/east|south|west.ts`), Export section (out of `export/calendar/arts/*.ts`), lucky rules (out of `lucky.ts`), article, theme, CSS and tests. The art's part of the shared word files moves too (Good days, match, Year ahead, Read together words), so each art carries its own words. Order, from least to most tangled:
1. numerology;
2. western;
3. thai (move `thaiDayStart` behind the art's API for `people/`);
4. vedic;
5. ninestar, with the Lo Shu board maths moved to `core/luoshu`;
6. flyingstars (now depends on `core/luoshu`, not on Nine Star Ki);
7. ziwei: split `ziwei.ts`, 593 lines, into chart, stars and flow;
8. saju: split `saju.ts`, 551 lines, into chart, relations, 신살 and 대운;
9. bazi, last and possibly in two PRs (engine-free parts first): from `chart/` views, `reading/`, `shared/analysis.ts` (split, 591 lines), `flow.ts`, `myChart.ts`, the Chinese almanac files in `calendar/`, `goodDays.ts`, `gooddays/chinese.ts`, the old `export/`, `components/` and `systems/bazi/`. `scripts/calendar.ts` is pointed at the new paths in the same PR.

Check for each: golden, snapshot, CLI output, render tests, and the art's own tests moved with it.

**PR 17. Fortune arts.** Move `iching/`, `fortune/liuyao`, `fortune/xiaoliuren` and `fortune/daliuren` into `arts/<id>/` as `OracleModule`s, and break the two run-time cycles: move `RELATIVE_EN`, `SPIRIT_EN`, `GENERAL_EN`, `KIN_EN` and the like into the words or a `terms.ts`, so the rules no longer import the words that import the rules. Check: golden casts, snapshot (Plum).

**PR 18. Pages.** Move Today, Good days, Year ahead, Compatibility, Export, Calendar, Readings, About and the atlas into `pages/`, each reading only the registry. Split `GoodDaysView.tsx` (533 lines, 39.7 KB), `ExportPage.tsx`, `TodayPage.tsx` and `NumerologyView.tsx` into smaller components. Check: golden, render tests.

**PR 19. Sections.** Add `sections/charts` and `sections/fortune`, `SECTIONS`, `TAB_ORDER` and the hash aliases. `App.tsx` builds the header tabs, the atlas links and the looks from the registry. Check: render the shell for every tab, compare the header and atlas HTML before and after, and check that `#chart` and `#iching` still open the right tabs.

**PR 20. Words apart from rules.** Move the remaining inline Thai and English out of the 54 views into each art's or page's `words.ts`/`words.th.ts`. Give each `words.th.ts` its interface from a `words.types.ts`, so the 19 type-only cycles go. Check: golden in both languages, the Thai tests.

**PR 21. Tidy and guard.** Settle on one import style:
- either `.ts` endings everywhere (works for Vite and plain Node with no new tool; a mechanical change),
- or none, with the CLI run another way (for example through Vitest, or retired if Po does not use it).

Then:
- use one quote and semicolon style (the 13 old-style files);
- delete the remaining unused exports after checking each;
- enable oxlint's `import/no-cycle`, plus a small test that pages and core never import an art folder directly;
- update HANDOVER's file map.

Check: lint, build, golden, snapshot, CLI output.
