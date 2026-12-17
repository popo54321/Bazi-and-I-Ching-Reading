// The Home page's filters: whose belief and which part of the home.
import { HOUSE_TOPICS, type HouseTip, type HouseTopic, type HouseTradition } from '../../sections/house/types.ts'

/** The tips that match the filters (null means any), in the list's own order. */
export const filterTips = (list: readonly HouseTip[], tradition: HouseTradition | null, topic: HouseTopic | null): HouseTip[] =>
  list.filter((t) => (!tradition || t.tradition === tradition) && (!topic || t.topic === topic))

/** The topics that have at least one tip (within a tradition if one is chosen), in the order of HOUSE_TOPICS. */
export const tipTopics = (list: readonly HouseTip[], tradition: HouseTradition | null): HouseTopic[] =>
  HOUSE_TOPICS.filter((x) => list.some((t) => t.topic === x && (!tradition || t.tradition === tradition)))
