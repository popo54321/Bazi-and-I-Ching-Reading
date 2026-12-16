// What arts keep about a saved person beyond the birth details, for the pages that read more than
// one art: the names numerology reads (Compatibility, Readings, Export) and the homes Flying Stars
// reads (Export). Pages import these from here, never from inside an art's folder.
export { useNameEntry, type NameEntry } from './numerology/names.ts'
export { loadHomes } from './flyingstars/home.ts'
