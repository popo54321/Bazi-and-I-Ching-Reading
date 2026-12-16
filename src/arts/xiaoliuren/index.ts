// The art's entry in the fortune registry (oracles.ts): its light part and its page.
import type { OracleModule } from '../types.ts'
import { base } from './base.ts'
import XiaoLiuRenPage from './XiaoLiuRenPage.tsx'

export const xiaoliuren: OracleModule = { ...base, View: XiaoLiuRenPage }
