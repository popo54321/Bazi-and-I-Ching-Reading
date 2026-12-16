// The reading as the Readings page shows it, in both plain and full-detail
// mode: each part's everyday title comes first and the art's own title sits
// beside it as the small grey note, and the headline is the everyday one.
// The reading object itself is not changed, so Export and "Copy for Claude"
// keep their English titles.
import type { Reading } from '../reading/types.ts'

export function plainLed(r: Reading): Reading {
  return {
    ...r,
    headline: r.plainHeadline || r.headline,
    sections: r.sections.map((s) =>
      !s.plainTitle || s.plainTitle === s.title ? s : { ...s, title: s.plainTitle, native: [s.title, s.native].filter(Boolean).join(' · ') },
    ),
  }
}
