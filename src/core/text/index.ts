// Small text helpers shared across the app: list joiners, safe calls, the
// t(en, th) helper, file download and copying to the clipboard. One copy of each (docs/architecture.md, PR 1).
export { andList, dashList } from './list'
export { safe, safeOr } from './safe'
export { tFor, useT, useWords } from './t'
export { download } from './download'
export { copyText } from './copy'
