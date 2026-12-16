// The art's entry in the fortune registry (oracles.ts): its light part and its page.
import type { OracleModule } from '../types.ts'
import { base } from './base.ts'
import DaLiuRenPage from './DaLiuRenPage.tsx'

export const daliuren: OracleModule = { ...base, View: DaLiuRenPage }
