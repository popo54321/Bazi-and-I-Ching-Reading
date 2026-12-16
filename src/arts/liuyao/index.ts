// The art's entry in the fortune registry (oracles.ts): its light part and its page.
import type { OracleModule } from '../types'
import { base } from './base'
import LiuYaoPage from './LiuYaoPage'

export const liuyao: OracleModule = { ...base, View: LiuYaoPage }
