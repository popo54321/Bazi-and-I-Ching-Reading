// The Lucky home tips: Thai first, then Chinese feng shui.
import type { HouseTip } from './types.ts'
import { THAI_TIPS } from './thai.ts'
import { CHINESE_TIPS } from './chinese.ts'

export const TIPS: readonly HouseTip[] = [...THAI_TIPS, ...CHINESE_TIPS]
