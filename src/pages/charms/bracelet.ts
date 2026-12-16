// The bracelet maker: which stones fit what the bracelet is for and the
// colours chosen. Stones that fit the wish come first, then those that only
// share a colour.
import type { BraceletChoice, CharmRecipe, Stone } from '../../sections/charms/types.ts'

export function suggestStones(stones: readonly Stone[], choice: BraceletChoice): Stone[] {
  const fitsWish = (s: Stone) => !choice.wish || s.wishes.includes(choice.wish)
  const fitsColour = (s: Stone) => !choice.colours.length || s.colours.some((c) => choice.colours.includes(c))
  if (!choice.wish && !choice.colours.length) return []
  return stones.filter((s) => fitsWish(s) && fitsColour(s))
}

/** The recipes for a wish. */
export const recipesFor = (recipes: readonly CharmRecipe[], choice: BraceletChoice): CharmRecipe[] => (choice.wish ? recipes.filter((r) => r.wish === choice.wish) : [])
