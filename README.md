# Bazi & I Ching Reading

Web app for Bazi (Four Pillars) charts, a Bazi calendar, and Plum Blossom I Ching readings.

Stack: Vite + React + TypeScript, tests with Vitest, calendar maths with [lunar-typescript](https://github.com/6tail/lunar-typescript).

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
- `src/export/` – Copy for Claude export
- `src/shared/settings.ts` – settings shared by every page (the 23:00 day rule)
- `docs/decisions.md` – the rules and defaults chosen, and why

## How the chart is calculated

- The birth time is converted to an exact moment using the birth place's time zone (daylight saving and historical offsets included).
- Year and month pillars change at solar terms, which are fixed moments, so they are read in Beijing time (lunar-typescript's reference frame). A birth in Bangkok at 16:00 on 4 Feb 2024 is therefore after the Start of Spring (15:27 Bangkok time).
- Day and hour pillars follow the local clock, or true solar time if that option is ticked (longitude plus the equation of time).
- The 23:00–00:00 hour can count towards the next day (default) or the same day. This is one setting shared with the calendar.
- Luck pillars use the classical "3 days = 1 year" rule. Ages shown are Western (completed years) in the pillar's start year.
- Element percentages weight hidden stems 1 / 0.5 / 0.3 (main / middle / residual qi). This is a first guess, not a seasonal strength score.
