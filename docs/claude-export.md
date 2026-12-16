# Copy for Claude export

The "Copy for Claude" button puts one block of text on the clipboard, ready to paste into a Claude chat:

1. **Reading prompt**: tells Claude how to read the chart (trust the pillars, judge Day Master strength, Ten Gods, luck pillars, current year, reply language, keep the chart for follow-up questions). An optional user question is appended.
2. **Readable chart**: birth details, Day Master, a four-pillar table (stems, branches, Ten Gods, hidden stems), element counts, luck pillars with the current one marked, and the current year's pillar.
3. **Machine-readable JSON** (`schema: "bazi-chart/v1"`): the inputs only, so Claude (or a later tool) can reread the exact data.

## Input

`BaziChartInput` in `src/arts/bazi/claude/types.ts`. The chart generator only supplies the four pillars (Chinese characters), birth details, and optional luck pillars and notes. Hidden stems, Ten Gods, element counts, current luck pillar and current year are derived in `src/arts/bazi/claude/derive.ts`.

## Reuse for a Claude connector

`buildClaudePayload(chart)` returns the same `bazi-chart/v1` object including `derived`. A future connector (for example an MCP tool such as `get_bazi_chart`) can return that object unchanged, and `readingPrompt()` can be offered as its prompt. Rules for changing the schema: only add optional fields within v1; anything that renames or removes a field becomes `bazi-chart/v2`.

## Assumptions (to check)

- Current year pillar switches on 4 February (Li Chun really falls on 3–5 Feb).
- Hidden-stem weighting 1 / 0.5 / 0.3 for the "including hidden stems" element count is one common convention; schools differ.
- The current luck pillar is chosen by Gregorian year, not exact start date.
