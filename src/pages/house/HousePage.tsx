// Lucky home (บ้านมงคล, J7): Thai house beliefs and Chinese feng shui for the home.
// At the top, the person's good directions and moving day; then the tips, which
// can be narrowed by whose belief and which part of the home. The data is in
// src/sections/house/data.ts.
import { useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { TIPS } from '../../sections/house/data.ts'
import { HOUSE_TRADITIONS, type HouseTip, type HouseTopic, type HouseTradition } from '../../sections/house/types.ts'
import type { Both } from '../../sections/content.types.ts'
import type { TabProps } from '../../sections/types.ts'
import { Lines, Part, Picker, Pills, ShelfCard, ShelfDetail, ShelfIntro, ShelfList, Sources } from '../shelf/Shelf.tsx'
import { Directions, MovingDay } from './Directions.tsx'
import { openGoodDay } from './links.ts'
import { filterTips, tipTopics } from './filters.ts'
import { HOUSE_WORDS } from './words.ts'
import './house.css'

function TipDetail({ tip, onBack, go }: { tip: HouseTip; onBack: () => void; go: (tab: string) => void }) {
  const [lang] = useLang()
  const w = useWords(HOUSE_WORDS)
  const t = (b: Both) => pick(b, lang)
  const sub = [w.traditions[tip.tradition], w.topics[tip.topic], tip.terms].filter(Boolean).join(' · ')
  return (
    <ShelfDetail title={t(tip.names)} sub={sub} onBack={onBack}>
      <Part title={w.belief}>
        <p>{t(tip.belief)}</p>
        <p className="small muted">{w.beliefNote}</p>
      </Part>
      <Part title={w.doThis}>
        <Lines items={tip.doThis.map(t)} />
      </Part>
      {tip.avoid.length > 0 && (
        <Part title={w.avoid} tone="care">
          <Lines items={tip.avoid.map(t)} />
        </Part>
      )}
      {tip.sense && (
        <Part title={w.sense}>
          <p>{t(tip.sense)}</p>
        </Part>
      )}
      {tip.goodDay && (
        <p>
          <button className="btn" onClick={() => openGoodDay(go, tip.goodDay!)}>
            📅 {w.goodDay}
          </button>
        </p>
      )}
      <Sources sources={tip.sources} />
    </ShelfDetail>
  )
}

export default function HousePage({ go }: TabProps) {
  usePageArt(null)
  const [lang] = useLang()
  const w = useWords(HOUSE_WORDS)
  const t = (b: Both) => pick(b, lang)
  const [tradition, setTradition] = useState<HouseTradition | null>(null)
  const [topic, setTopic] = useState<HouseTopic | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const show = (id: string | null) => {
    setOpen(id)
    window.scrollTo({ top: 0 })
  }
  const tip = open ? TIPS.find((x) => x.id === open) : undefined
  if (tip)
    return (
      <div className="shelf-page house-page">
        <TipDetail tip={tip} onBack={() => show(null)} go={go} />
      </div>
    )

  const topics = tipTopics(TIPS, tradition)
  // A topic the chosen tradition has nothing for is dropped, so the list is never empty by accident.
  const shownTopic = topic && topics.includes(topic) ? topic : null
  const tips = filterTips(TIPS, tradition, shownTopic)
  return (
    <div className="shelf-page house-page">
      <ShelfIntro pose="greet" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <div className="house-cards">
        <Directions go={go} />
        <MovingDay go={go} />
      </div>
      <div className="shelf-filters">
        <Pills label={w.tradition} options={HOUSE_TRADITIONS.map((id) => ({ id, label: w.traditions[id] }))} value={tradition} onChange={setTradition} />
        <Picker label={w.topic} options={topics.map((id) => ({ id, label: w.topics[id] }))} value={shownTopic} onChange={setTopic} />
      </div>
      <ShelfList pose="greet" total={TIPS.length} shown={tips.length} onReset={() => { setTradition(null); setTopic(null) }}>
        {tips.map((x) => (
          <ShelfCard key={x.id} title={t(x.names)} sub={`${w.traditions[x.tradition]} · ${w.topics[x.topic]}`} text={t(x.summary)} tags={[]} onOpen={() => show(x.id)} />
        ))}
      </ShelfList>
    </div>
  )
}
