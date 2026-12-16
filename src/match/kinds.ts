// The kinds the Compatibility page sorts by (what the two people are to each other, the kind of
// bond, what a hard point is about, how two branches meet), as types only. A leaf file, so the
// arts' words can name them without an import loop through match/types.ts and match/words.ts.

/**
 * What the two people are to each other. Each art weighs its rules differently for each.
 * love: partner or marriage; business: business partners; coworker: colleague or boss;
 * friend; parent: parent and child; siblings: brothers and sisters.
 */
export type Purpose = 'love' | 'business' | 'coworker' | 'friend' | 'parent' | 'siblings'
/** The broad kind of bond: a couple, people who work together, or family and friends. */
export type Bond = 'love' | 'work' | 'kin'
/** What a hard point is about, so the advice can group the arts' warnings and say what to do. */
export type Topic = 'talk' | 'money' | 'pressure' | 'temper' | 'change' | 'plans' | 'space' | 'worry' | 'home' | 'luck' | 'health' | 'pace' | 'feelings'

export type BranchKind = 'same' | 'combine' | 'trine' | 'clash' | 'harm' | 'punish' | 'destroy' | 'wonjin' | 'none'
