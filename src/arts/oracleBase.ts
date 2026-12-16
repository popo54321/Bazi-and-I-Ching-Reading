// The fortune arts' light parts in the Fortune telling tab's order: names and
// articles, with no art code and no React, so any page (About the arts, tests)
// can read them. oracles.ts adds each art's page.
import { base as plum } from './plum/base.ts'
import { base as liuyao } from './liuyao/base.ts'
import { base as xiaoliuren } from './xiaoliuren/base.ts'
import { base as daliuren } from './daliuren/base.ts'
import type { OracleBase } from './types.ts'

export const ORACLE_BASE: readonly OracleBase[] = [plum, liuyao, xiaoliuren, daliuren]
