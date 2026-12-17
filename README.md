# Holy Moo

Good fortune from every tradition. Holy Moo (มู as in มูเตลู, with a cow for a mascot) is a web app that reads a person's birth chart in nine traditional arts, grouped by where they come from: Chinese (Bazi, Zi Wei Dou Shu, Feng shui Flying Stars), Japanese (Nine Star Ki), Korean (Saju), Thai, Indian (Vedic) and Western (astrology, numerology). Each tradition has one page where its arts are read together.

Every art has its own calendar and its own light colour theme. Other tabs show today's good and poor hours, the year ahead month by month, compatibility between two people, a good-day finder, and a page on where each art comes from. The Export tab writes a person's charts and calendar for a chosen period as one document for Claude to read. Everything runs in the browser.

Fortune telling (Plum Blossom I Ching, three coins, finger reckoning and Great Six Ren) was taken out on Po's request on 16 December 2026. On the test version, herbs and remedies were scrapped on 17 December 2026, also at Po's request, so it is only about fortune and faith (สายมู).

On the test version, two more sections are set up: Charms (lucky stones and a bracelet maker) and Places to pray. Five more are planned and have a placeholder page each: dream meanings, signs and everyday beliefs, lucky names and numbers, the home, and festivals and offerings.

Live: https://popo54321.github.io/Destiny-Atlas/ · Test version: https://popo54321.github.io/Destiny-Atlas/next/ · Full project notes: [HANDOVER.md](HANDOVER.md)

Stack: Vite + React + TypeScript, tests with Vitest, calendar maths with [lunar-typescript](https://github.com/6tail/lunar-typescript), planets with [astronomy-engine](https://github.com/cosinekitty/astronomy), Thai calculations with [suriyayatra](https://www.npmjs.com/package/suriyayatra).

```bash
npm install
npm run dev      # local dev server
npm test         # run tests
npm run build    # production build
```

## Layout

- `src/shared/ganzhi.ts` – stems, branches, elements, hidden stems, ten gods (shared by all features)
- `src/arts/bazi/` – Bazi: chart page, almanac calendar page, analysis, reading and words, Good days, Year ahead, Compatibility, Export section, lucky colours and the chart text export for Claude (`claude/`)
- `src/core/almanac/` – the Chinese almanac and day-by-day Bazi calendar for any year (no React; the command-line calendar `scripts/calendar.ts` uses it)
- `src/chart/` – the birth details form; maths in `src/chart/engine/`
- `src/pages/` – one folder per tab page (home, Today, Readings, Year ahead, Compatibility, Good days, Calendar, Charms, Places to pray, About the arts, Export), loaded when the tab opens
- `src/calendar/` – the day-choosing rules and words the Calendar and Good days tabs share
- `src/export/calendar/` – the Export tab's document: one Markdown document for Claude with any arts' profiles and day-by-day calendar over a chosen period
- `src/people/` – saved people, download and load
- `src/systems/` – each art in its own folder, the groups by tradition (`groups.ts`), the "Read together" summary (`together.ts`; the group page is `src/pages/readings/GroupPage.tsx`) and the per-art themes (`themes.ts`)
- `src/astro/` – Western planet positions and houses
- `src/pages/home/` – the home page: the cow's hello with today's luck, and a tile for each section
- `src/mascot/` – the Holy Moo cow, drawn as SVG in three poses; `scripts/make-icons.ts` draws the app icons from it
- `src/pages/today/` – the Today tab; `src/yearahead/` and `src/match/` – the Year ahead and Compatibility engines (their pages are in `src/pages/`)
- `src/sections/` – the sections registry; `src/sections/charms/` and `pray/` hold each section's data and its types, and `src/pages/shelf/` the parts their pages share; `src/sections/planned/` – the five planned sections
- `src/planner/` – your year in plain words: the Calendar's plain month grid, the "Using your elements" card and "Print my year"
- `src/learn/` – the About the arts articles list and types (the page is `src/pages/learn/`)
- `src/install/` – the Install the app button
- `src/shared/settings.ts` – settings shared by every page (the 23:00 day rule)
- `docs/decisions.md` – the rules and defaults chosen, and why

## How the chart is calculated

- The birth time is converted to an exact moment using the birth place's time zone (daylight saving and historical offsets included).
- Year and month pillars change at solar terms, which are fixed moments, so they are read in Beijing time (lunar-typescript's reference frame). A birth in Bangkok at 16:00 on 4 Feb 2024 is therefore after the Start of Spring (15:27 Bangkok time).
- Day and hour pillars follow the local clock, or true solar time if that option is ticked (longitude plus the equation of time).
- The 23:00–00:00 hour can count towards the next day (default) or the same day. This one setting is shared with the calendar.
- Luck pillars use the classical "3 days = 1 year" rule. Ages shown are Western (completed years) in the pillar's start year.
- Element percentages weight hidden stems 1 / 0.5 / 0.3 (main / middle / residual qi). This is a rough first guess. It does not score seasonal strength.
