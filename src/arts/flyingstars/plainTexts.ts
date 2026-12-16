// Everyday-English building blocks for the plain mode of a Flying Stars reading.
// No art terms, no Chinese script: these are read by people who know nothing about feng shui.
import type { FormationId, Star } from './flyingstars.ts'

/** The personal number as a picture: a sentence, and a short phrase for the headline. */
export const PLAIN_KUA: Record<Star, { image: string; short: string }> = {
  1: { image: 'Like water, you are deep, adaptable and good in a crisis.', short: 'deep and adaptable, like water' },
  2: { image: 'Like the earth, you are patient, caring and steady.', short: 'patient and steady, like the earth' },
  3: { image: 'Like spring thunder, you are quick to start, energetic and bold.', short: 'quick and bold, like spring thunder' },
  4: { image: 'Like a gentle wind, you are persuasive, flexible and good with people.', short: 'flexible and persuasive, like a gentle wind' },
  5: { image: 'You sit at the centre of things.', short: 'centred' },
  6: { image: 'Like the open sky, you are strong, principled and made to lead.', short: 'strong and principled, like the open sky' },
  7: { image: 'Like a sparkling lake, you are sociable, persuasive and fond of fun.', short: 'sociable and lively, like a sparkling lake' },
  8: { image: 'Like a still mountain, you are steady, patient and quietly determined.', short: 'steady and patient, like a still mountain' },
  9: { image: 'Like a bright fire, you are warm, clear-sighted and noticed by others.', short: 'warm and clear-sighted, like a bright fire' },
}

/** What each special layout means, one or two plain sentences. */
export const PLAIN_FORMATION: Record<FormationId, string> = {
  wangShanWangXiang: 'This is the best layout a home can have: good for health at the back and money at the front. Keep the back solid and the front open.',
  shangShanXiaShui: 'The layout is reversed, which traditionally strains health and money. Open space behind the home and something solid in front can turn it round.',
  shuangXingDaoXiang: 'Money luck gathers at the front, while health and relationships need more support. An open front with something solid a little further out helps.',
  shuangXingDaoZuo: 'Health and relationships are strong at the back, while money luck needs more support. Open space behind the home, or a busy room at the back, helps.',
  fuYinMountain: 'The layout leans towards stagnation and repeated trouble for health and relationships, so keep things moving and well aired.',
  fuYinFacing: 'The layout leans towards stuck money luck and repeated losses, so keep the busy parts of the home lively.',
  fanYinMountain: 'The layout leans towards clashes and reversals for health and relationships, so keep the bedrooms calm.',
  fanYinFacing: 'The layout leans towards sudden money reversals, so keep some savings in reserve.',
  parentString: 'The whole home is linked in a rare, lucky way that is said to bring steady luck for many years.',
  pearlString: 'Luck flows smoothly through the whole home, which softens its weaker spots.',
  heShiMountain: 'The home is linked as one in a way said to strengthen health and relationships.',
  heShiFacing: 'The home is linked as one in a way said to strengthen money luck.',
  heShiCouple: 'The home is linked as one, with its health side and money side working as partners.',
}

export const PLAIN_NOTES = [
  'This follows the most widely taught modern method. Your personal directions never change, but the home’s yearly picture shifts on about 4 February, and the monthly one around the 4th to 8th of each month.',
  'Nothing needs buying: moving a bed, a desk or a noisy appliance usually does more than any object.',
]
