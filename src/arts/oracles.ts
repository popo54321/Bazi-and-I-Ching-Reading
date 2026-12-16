// The fortune arts with their pages, in the Fortune telling tab's order (the
// same order as ORACLE_BASE). React, so kept apart from oracleBase.ts; the pages
// are imported in this order so the style sheet keeps its order.
import { plum } from './plum'
import { liuyao } from './liuyao'
import { xiaoliuren } from './xiaoliuren'
import { daliuren } from './daliuren'
import type { OracleModule } from './types'

export const ORACLES: readonly OracleModule[] = [plum, liuyao, xiaoliuren, daliuren]
