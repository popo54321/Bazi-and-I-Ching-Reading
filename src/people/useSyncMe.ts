import { useEffect } from 'react'
import { useZiHourRule } from '../shared/settings'
import { getMyChart, setMyChart } from '../shared/myChart'
import { setMe, usePeople } from './people'
import { chartFor, toMyChart } from './personChart'

/** Keeps the calendar's "my chart" in step with the person marked as me. */
export function useSyncMe(): void {
  const s = usePeople()
  const [zi] = useZiHourRule()
  useEffect(() => {
    let me = s.people.find((p) => p.id === s.meId)
    // On first use, the first person becomes "me" unless a chart was already saved.
    if (!me && !s.meId && !getMyChart() && s.people.length === 1) {
      me = s.people[0]
      setMe(me.id)
      return
    }
    if (!me) return
    const { chart } = chartFor(me.form, zi)
    if (chart) setMyChart(toMyChart(chart, me.form.name.trim()))
  }, [s, zi])
}
