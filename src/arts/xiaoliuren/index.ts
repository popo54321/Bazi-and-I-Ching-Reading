// The art's entry in the fortune registry (oracles.ts): its light part and its page.
import type { OracleModule } from '../types'
import { base } from './base'
import XiaoLiuRenPage from './XiaoLiuRenPage'

export const xiaoliuren: OracleModule = { ...base, View: XiaoLiuRenPage }
