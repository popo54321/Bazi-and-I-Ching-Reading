// How the arts are combined: topics, traditions, the combine rule and its words
// (Po approved, 16 December 2026). Pure functions, no React; imports end in .ts.
export * from './types.ts'
export { allAgree, capped, combineRow, followChoices, isSplit, nearestAgreed, onSide, overall, resultOf, slotRatingOf, SLOT_SCORE, traditionViews, verdictOf, type Overall } from './engine.ts'
export { DAY_TOPIC_PURPOSE, hasPurpose, NO_PURPOSE, purposeBoost, purposeTopics, PURPOSE_TABLES, type PurposeLike } from './purposes.ts'
export { AGREE_WORDS } from './words.ts'
export type { AgreeWords } from './words.types.ts'
