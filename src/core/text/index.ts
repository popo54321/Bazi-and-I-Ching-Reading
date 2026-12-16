// Small text helpers shared across the app: list joiners, safe calls, the
// t(en, th) helper, file download and copying to the clipboard. One copy of each (docs/architecture.md, PR 1).
export { andList, dashList } from './list.ts'
export { safe, safeOr } from './safe.ts'
export { tFor, useT, useWords } from './t.ts'
export { download } from './download.ts'
export { copyText } from './copy.ts'
