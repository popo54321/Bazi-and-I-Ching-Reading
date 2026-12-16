// The fortune arts with their pages, in the Fortune telling tab's order (the
// same order as ORACLE_BASE). React, so kept apart from oracleBase.ts; the pages
// are imported in this order so the style sheet keeps its order.
import { plum } from './plum/index.ts'
import { liuyao } from './liuyao/index.ts'
import { xiaoliuren } from './xiaoliuren/index.ts'
import { daliuren } from './daliuren/index.ts'
import type { OracleModule } from './types.ts'

export const ORACLES: readonly OracleModule[] = [plum, liuyao, xiaoliuren, daliuren]
