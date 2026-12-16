// The art's entry in the fortune registry (oracles.ts): its light part and its page.
import type { OracleModule } from '../types'
import { base } from './base'
import DaLiuRenPage from './DaLiuRenPage'

export const daliuren: OracleModule = { ...base, View: DaLiuRenPage }
