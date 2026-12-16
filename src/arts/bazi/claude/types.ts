// Input contract for the "copy for Claude" export.
// The chart generator only needs to supply the four pillars (stem + branch as
// Chinese characters). Everything else (hidden stems, ten gods, element
// counts) is derived in ./derive.ts so the two pieces stay loosely coupled.

import type { Stem, Branch } from "../../../core/ganzhi/index.ts";
export type { Stem, Branch, Element, Polarity } from "../../../core/ganzhi/index.ts";

export interface PillarInput {
  stem: Stem;
  branch: Branch;
}

export interface LuckPillarInput extends PillarInput {
  /** Age (in years) at which this 10-year luck pillar starts. */
  startAge: number;
  /** Gregorian year in which it starts. */
  startYear: number;
  /** Optional exact start date, "YYYY-MM-DD". When every luck pillar has one, the current pillar is picked by date. */
  startDate?: string;
}

export interface BaziChartInput {
  subject: {
    name?: string;
    gender?: "male" | "female";
    birth: {
      /** Local civil time of birth, ISO 8601 without offset, e.g. "1990-05-17T14:30". */
      localDateTime: string;
      /** IANA time zone, e.g. "Asia/Bangkok". */
      timezone: string;
      location?: { name?: string; latitude?: number; longitude?: number };
      /** False if the birth hour is unknown; the hour pillar should then be null. */
      hourKnown: boolean;
      /** True if the generator adjusted for true solar time. */
      solarTimeCorrected?: boolean;
    };
  };
  pillars: {
    year: PillarInput;
    month: PillarInput;
    day: PillarInput;
    hour: PillarInput | null;
  };
  luckPillars?: LuckPillarInput[];
  /** Free-text notes from the generator, e.g. which calendar rules it used. */
  notes?: string[];
}

export interface ExportOptions {
  /** Language Claude should reply in. Default "en". */
  replyLanguage?: "en" | "th";
  /** Optional question or context from the user to include in the prompt. */
  question?: string;
  /** "Today" for working out the current luck pillar and year. Default: now. */
  asOf?: Date;
}
