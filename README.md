# Destiny Atlas

Your chart and your good days, from six traditions. Web app that reads a person through nine traditional arts, grouped by where they came from so each tradition is read together on one page: Chinese (Bazi, Zi Wei Dou Shu, Feng shui Flying Stars), Japanese (Nine Star Ki), Korean (Saju), Thai, Indian (Vedic) and Western (astrology, numerology). Each art has its own calendar and its own light colour theme, plus Plum Blossom I Ching (梅花易數) casting and an Export tab that writes a person's charts and calendar for a chosen period as one document for Claude to read. Everything runs in the browser.

Live: https://popo54321.github.io/Destiny-Atlas/ · Full project notes: [HANDOVER.md](HANDOVER.md)

Stack: Vite + React + TypeScript, tests with Vitest, calendar maths with [lunar-typescript](https://github.com/6tail/lunar-typescript), planets with [astronomy-engine](https://github.com/cosinekitty/astronomy), Thai calculations with [suriyayatra](https://www.npmjs.com/package/suriyayatra).

```bash
npm install
npm run dev      # local dev server
npm test         # run tests
npm run build    # production build
```

## Layout

- `src/shared/ganzhi.ts` – stems, branches, elements, hidden stems, ten gods (shared by all features)
- `src/chart/` – Bazi chart page; maths in `src/chart/engine/`
- `src/calendar/` – Bazi calendar for any year
- `src/export/` – Bazi chart text export; `src/export/calendar/` – the Export tab: one Markdown document for Claude with any arts' profiles and day-by-day calendar over a chosen period
- `src/people/` – saved people, download and load
- `src/systems/` – each art in its own folder, the groups by tradition (`groups.ts`), the group page with its "Read together" summary (`GroupPage.tsx`, `together.ts`) and the per-art themes (`themes.ts`)
- `src/astro/` – Western planet positions and houses
- `src/home/` – the atlas: the map first page
- `src/iching/` – Plum Blossom I Ching; `src/fortune/` – the Fortune telling tab
- `src/shared/settings.ts` – settings shared by every page (the 23:00 day rule)
- `docs/decisions.md` – the rules and defaults chosen, and why

## How the chart is calculated

- The birth time is converted to an exact moment using the birth place's time zone (daylight saving and historical offsets included).
- Year and month pillars change at solar terms, which are fixed moments, so they are read in Beijing time (lunar-typescript's reference frame). A birth in Bangkok at 16:00 on 4 Feb 2024 is therefore after the Start of Spring (15:27 Bangkok time).
- Day and hour pillars follow the local clock, or true solar time if that option is ticked (longitude plus the equation of time).
- The 23:00–00:00 hour can count towards the next day (default) or the same day. This is one setting shared with the calendar.
- Luck pillars use the classical "3 days = 1 year" rule. Ages shown are Western (completed years) in the pillar's start year.
- Element percentages weight hidden stems 1 / 0.5 / 0.3 (main / middle / residual qi). This is a first guess, not a seasonal strength score.
