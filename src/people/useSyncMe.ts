import { useEffect } from 'react'
import { useZiHourRule } from '../shared/settings.ts'
import { getMyChart, setMyChart } from '../arts/bazi/myChart.ts'
import { activePerson, setMe, usePeople } from './people.ts'
import { chartFor, toMyChart } from './personChart.ts'

/** Keeps the calendar's "my chart" in step with the person chosen in the header. */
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
    const p = activePerson(s)
    if (!p) return
    const { chart } = chartFor(p.form, zi)
    if (chart) setMyChart(toMyChart(chart, p.form.name.trim()))
  }, [s, zi])
}
