// The art's entry in the fortune registry (oracles.ts): its light part and its page.
import type { OracleModule } from '../types.ts'
import { base } from './base.ts'
import PlumPage from './PlumPage.tsx'

export const plum: OracleModule = { ...base, View: PlumPage }
