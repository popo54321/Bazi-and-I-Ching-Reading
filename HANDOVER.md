# Handover: Bazi and I Ching Reading

Updated 15 December 2026. This file is the single source of truth for whoever (person or Claude) picks the project up next. Read it before changing anything.

Owner: Po (GitHub `popo54321`), based in Bangkok (UTC+7). Po prefers plain, direct British English, and wants every page readable by anyone who can read English: explain each term the first time it appears.

Live site: https://popo54321.github.io/Bazi-and-I-Ching-Reading/ (GitHub Pages, deployed on every push to `main`).

## 1. The goal

A self-contained web app that reads a person through several traditional arts, as thoroughly as the greatest master of each art would. Everything runs in the browser: no server, no paid AI, no MCP connector (Po asked to cut the Claude connector idea). Each art has:

- a **chart** and a rule-based **profile reading** written in plain English,
- a **Copy chart data** button, so the user can paste the chart into any AI chat for deeper questions,
- its own **calendar** where the art has one.

Birth details are entered once on the first tab and shared by every art. Several people can be saved, downloaded as a file and loaded back.

## 2. What is built (all merged to `main`)

| Art | Reading | Calendar | Key files |
|---|---|---|---|
| Bazi 八字 | Four pillars, Ten Gods, hidden stems, strength, useful elements, pattern, stars, palaces, luck pillars, yearly pillars, full profile reading | Chinese almanac (萬年曆): day pillars, solar terms, 建除, clashes, the day against your chart; plus the **Good days 擇日** finder | `src/chart/`, `src/reading/`, `src/calendar/`, `src/systems/bazi/` |
| Western astrology | Wheel, houses, aspects, dignities, patterns, returns, transits, profile reading | Moon sign each day, Moon phases, sign changes, stations, retrogrades, eclipses, planetary hours | `src/astro/ephemeris.ts`, `src/systems/western/` |
| Thai astrology โหราศาสตร์ไทย | Rasi chart (สุริยยาตร์, sidereal), ลัคนา, planets, dignities, ตนุเศษ, ทักษา, มหาทักษา life periods, transits, profile reading | Thai lunar dates, วันพระ, กาลโยค, ดิถี rules, ฤกษ์, ยามอัฐกาล, your ทักษา days, Buddhist holy days | `src/systems/thai/` |
| Nine Star Ki 九星気学 | Main, month and day stars, tilt palace, year and month boards with lucky and unlucky directions, compatibility, year and month outlook, profile reading | Day stars, 六曜, 天赦日, 一粒万倍日, 不成就日, 寅の日, 巳の日, 三隣亡, your month and day directions | `src/systems/ninestar/` |
| Plum Blossom I Ching 梅花易數 | Own tab: cast by time or numbers; main, nuclear and changed hexagrams; body and use, season strength, outcome and timing for ten kinds of question; the classic judgement of all 64 hexagrams; history kept in the browser | none | `src/iching/` |

Other parts:

- `src/people/`: saved people, the "me" person used by calendars, download and load of the people file (`bazi-iching-people` format).
- `src/systems/systems.ts` and `SystemsPage.tsx`: the picking page with each art's origin, how it works, strengths and limits.
- `src/shared/settings.ts`: the one 23:00 day rule shared by chart and calendar.
- `src/export/`: the Bazi `bazi-chart/v1` text export (see `docs/claude-export.md`).
- `docs/decisions.md`: rules and defaults chosen for Bazi, and why.

Libraries: Vite 8, React 19, TypeScript, Vitest, oxlint, `lunar-typescript` (Chinese calendar), `astronomy-engine` (Western positions), `suriyayatra` (Thai สุริยยาตร์ calculations; Po approved it for accuracy).

## 3. How each calculation was checked

- Bazi: Po's chart (15 April 1994, 09:31, Bangkok, male: 甲戌 戊辰 辛未 癸巳) compared with bazi.fengshuix.com.
- Thai: Po's chart gives a Friday birth, Taurus rising, Sun in Aries, Saturn kaset, ขึ้น 5 ค่ำ เดือน 5, ปีจอ.
- Nine Star Ki: December 2026 matches a published Japanese calendar for 六曜 and every special day; the day star on 16 December 2026 is 一白, as Japanese almanacs give. Po: 六白金星, month 三碧, 艮宮傾斜.
- Plum Blossom: reproduces Shao Yong's plum-watching example (觀梅占): 澤火革, moving line 1, nuclear 天風姤, changed 澤山咸.

## 4. How to run and work

```bash
npm install
npm run dev        # local dev server
npm test           # Vitest, all tests (294 at the last count)
npm run lint       # oxlint, must show 0 warnings
npm run build      # type check and production build
```

Workflow used so far: one branch per change (`claude/<name>`), a draft pull request with a Before / After / How description, wait for the "build" check, then squash-merge. The "deploy" check runs only on `main`.

## 5. Known limits and open choices

- Nine Star Ki day stars switch at the 甲子 day nearest each solstice. In the rare years where the gap between switches is 240 days, Japanese schools handle the jump differently; this app applies no special rule.
- Nine Star Ki tilt palace is left out when both main and month star are 五黄, because schools disagree.
- The Western returns list is not grouped by year.
- The Good days finder covers Bazi only; it could take in Thai, Western and Japanese day rules.
- Plum Blossom timing (應期) is the tradition's guide (helpful element and trigram numbers), not a single date.
- The Bazi open questions in `docs/decisions.md` still stand where Po has not answered them.

## 6. Ideas for more arts (for Po to choose)

- **Zi Wei Dou Shu 紫微斗數**: the other great Chinese birth-chart system, with twelve palaces and over 100 stars. Pairs well with Bazi.
- **Vedic astrology (Jyotish)**: Indian sidereal astrology with dashas and divisional charts; close to Thai astrology, so much of the maths is shared.
- **Korean Saju 사주**: the Korean form of Bazi; mostly a Korean-language layer on the existing engine.
- **Numerology**: Pythagorean life path and name numbers; simple, popular, needs no birth time.
- **Mayan Tzolk'in day sign**: a 260-day calendar sign; light but popular.
- **Feng Shui Flying Stars 玄空飛星** for a home, reusing the Nine Star boards already built.

## 7. Picking this up

Paste or attach this file into a Claude chat or Claude Code session and say what you want to work on. For a reading rather than development, use any art's Copy chart data button and paste the result into the chat.

## Zi Wei Dou Shu 紫微斗數

- Code: `src/systems/ziwei/` (`ziwei.ts` maths, `patterns.ts` 格局, `texts.ts`, `reading.ts`, `Board.tsx` ring board, `ZiweiView.tsx`, `ZiweiCalendar.tsx`, `ziwei.test.ts`).
- Chart: 三合 school as used by most modern software. 命宮 and 身宮, palace stems by 五虎遁, 五行局 from the 命宮 納音, 紫微 by the 起紫微訣, all 14 main stars, 左輔 右弼 文昌 文曲 天魁 天鉞, 擎羊 陀羅 火星 鈴星 地空 地劫, 祿存 天馬, birth-year 四化, brightness (廟旺得利平不陷), 長生 and 博士 cycles, 命主 and 身主, and about 35 minor stars (紅鸞 天喜 天刑 天姚 解神 天巫 天月 陰煞 三台 八座 恩光 天貴 台輔 封誥 天官 天福 天廚 天哭 天虛 龍池 鳳閣 孤辰 寡宿 華蓋 咸池 天才 天壽 破碎 蜚廉 天德 月德 天空 截路 空亡 旬空 天傷 天使).
- Timing: 大限 from the bureau number, clockwise for yang-year men and yin-year women; 童限 before it; 小限 from 辰/戌/未/丑 by year branch, men clockwise and women anticlockwise; 流年 palace and 流年四化; 流月 by the 斗君 rule; 流日 from the month palace. Ages are nominal (虚歲) and years run from Chinese New Year.
- School choices (stated in the app): the year starts at Chinese New Year (not 立春); days 1 to 15 of a leap month count as that month and days 16 on as the next; 庚 stem 四化 is 太陽 武曲 太陰 天同 (陽武陰同); 天魁天鉞 follow 甲戊庚牛羊; 火星鈴星 count forward by hour; brightness follows the table used by the open-source iztro library. The birth hour comes from `ChartResult.usedLocalTime`, so the sun-time and 23:00 settings apply as for Bazi (next-day rule moves a 23:00 birth to the next lunar day).
- Verified: two worked examples by TokyoCat on vocus.cc (甲 year 5/10 酉 hour; 乙 year 5th month 寅 hour) match 命宮, 身宮, 五行局, 紫微 and all 14 main stars, plus the 乙 四化; the 起紫微訣 and 火鈴 examples from iztro's documentation. Po: 命宮 乙亥 (empty, borrows 廉貞 貪狼 from 巳), 身宮 酉 in the Spouse palace, 火六局, 紫微 in 丑, 府相朝垣; 大限 26 to 35 in 福德 (丑); 2026 丙午 year palace 疾厄 (午).
- Limits: the calendar's good and caution marks are a simple guide built on the day stem's 四化 and the 流日 palace, not a full 擇日 method. Patterns cover about 30 well-known 格局; 破格 is noted in general terms rather than pattern by pattern. 流月 uses the 斗君 rule only (some schools start the month palace elsewhere). Brightness tables differ between books.
