// Every festival, by tradition: Thai, Chinese, Indian, Japanese.
import { CHINESE_FESTIVALS } from './chinese.ts'
import { INDIAN_FESTIVALS } from './indian.ts'
import { JAPANESE_FESTIVALS } from './japanese.ts'
import { THAI_FESTIVALS } from './thai.ts'
import type { Festival } from './types.ts'

export const FESTIVALS: readonly Festival[] = [...THAI_FESTIVALS, ...CHINESE_FESTIVALS, ...INDIAN_FESTIVALS, ...JAPANESE_FESTIVALS]
