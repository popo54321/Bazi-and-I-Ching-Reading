// The town search box: type two letters or more, pick a town from the list.
// Birth details and Good days share it. It looks towns up with searchPlaces
// (Open-Meteo, with the built-in list when offline), so each town comes with its time zone.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { searchPlaces, type Place } from './engine/places.ts'
import { useWords } from '../core/text/index.ts'
import './placeSearch.css'
import { PLACE_WORDS as W } from './placeWords.ts'

interface Props {
  /** The words above the box. */
  label: ReactNode
  placeholder: string
  onPick: (p: Place) => void
}

export default function PlaceSearch({ label, placeholder, onPick }: Props) {
  const w = useWords(W)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Place[]>([])
  const [searching, setSearching] = useState(false)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    if (query.trim().length < 2) return
    const timer = setTimeout(() => {
      abort.current?.abort()
      const ac = new AbortController()
      abort.current = ac
      setSearching(true)
      searchPlaces(query, ac.signal)
        .then(setResults)
        .catch(() => {})
        .finally(() => setSearching(false))
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <>
      <label>
        {label}
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            if (e.target.value.trim().length < 2) setResults([])
          }}
          placeholder={placeholder}
        />
      </label>
      {searching && <div className="muted small">{w.searching}</div>}
      {results.length > 0 && (
        <ul className="place-results">
          {results.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => {
                  onPick(p)
                  setQuery('')
                  setResults([])
                }}
              >
                {p.name}, {p.country} <span className="muted small">{p.timeZone}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
