// The English words of the copy button. The Thai is in copyWords.th.ts.
import type { CopyWords } from './copyWords.types.ts'
import { TH } from './copyWords.th.ts'

export type { CopyWords } from './copyWords.types.ts'

export const EN: CopyWords = {
  copied: 'Copied',
  copyChartData: 'Copy chart data',
  pasteItIntoAny: 'Paste it into any AI chat to ask follow-up questions.',
}

export const COPY_WORDS = { en: EN, th: TH }
