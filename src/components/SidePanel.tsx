import type { GameEvent, GameRecord } from '../game/types'

const KIND_COLOR: Record<GameEvent['kind'], string> = {
  eat: 'text-crt-text',
  gold: 'text-crt-accent',
  combo: 'text-crt-snake',
  milestone: 'text-crt-accent',
  rainbow: 'text-[#ff4dff]',
  death: 'text-crt-food',
  system: 'text-crt-text/60',
}

function fmtTime(t: number) {
  const m = Math.floor(t / 60)
  const s = Math.floor(t % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function SidePanel({
  score,
  best,
  combo,
  maxCombo,
  length,
  plays,
  events,
  history,
}: {
  score: number
  best: number
  combo: number
  maxCombo: number
  length: number
  plays: number
  events: GameEvent[]
  history: GameRecord[]
}) {
  return (
    <div className="w-full md:w-[256px] flex flex-col gap-3 font-pixel">
      <div className="grid grid-cols-3 md:grid-cols-2 gap-2">
        <Stat label="SCORE" value={score} accent />
        <Stat label="BEST" value={best} />
        <Stat label="COMBO" value={`x${combo}`} />
        <Stat label="MAX" value={`x${maxCombo}`} />
        <Stat label="LEN" value={length} />
        <Stat label="PLAYS" value={plays} />
      </div>

      <Panel title="EVENT LOG">
        <div className="h-[150px] overflow-y-auto flex flex-col gap-1 pr-1">
          {events.length === 0 ? (
            <div className="text-crt-text/30 text-[8px]">暂无记录</div>
          ) : (
            events.map((e) => (
              <div key={e.id} className="text-[8px] leading-relaxed flex gap-2">
                <span className="text-crt-text/30 shrink-0 w-10">
                  {fmtTime(e.t)}
                </span>
                <span className={KIND_COLOR[e.kind]}>{e.text}</span>
              </div>
            ))
          )}
        </div>
      </Panel>

      <Panel title="RECENT">
        <div className="text-crt-text/30 text-[7px] flex justify-between mb-1 px-1">
          <span>分</span>
          <span>连击</span>
          <span>长</span>
          <span>时</span>
          <span>因</span>
        </div>
        <div className="h-[120px] overflow-y-auto flex flex-col gap-1 pr-1">
          {history.length === 0 ? (
            <div className="text-crt-text/30 text-[8px]">还没有战绩</div>
          ) : (
            history.slice(0, 8).map((r) => (
              <div
                key={r.id}
                className="text-[8px] leading-relaxed flex justify-between border-b border-crt-grid/40 pb-1"
              >
                <span className="text-crt-accent">{r.score}</span>
                <span className="text-crt-text/60">x{r.maxCombo}</span>
                <span className="text-crt-text/60">{r.length}</span>
                <span className="text-crt-text/60">{r.duration}s</span>
                <span className="text-crt-food/70">
                  {r.death === 'wall' ? '墙' : '身'}
                </span>
              </div>
            ))
          )}
        </div>
      </Panel>
    </div>
  )
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string
  value: number | string
  accent?: boolean
}) {
  return (
    <div className="bg-crt-panel border-2 border-crt-grid p-2">
      <div className="text-crt-text/40 text-[7px] mb-1">{label}</div>
      <div
        className={
          accent ? 'text-crt-accent text-[12px]' : 'text-crt-text text-[12px]'
        }
      >
        {value}
      </div>
    </div>
  )
}

function Panel({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="bg-crt-panel border-2 border-crt-grid p-2">
      <div className="text-crt-text/50 text-[7px] mb-2 border-b border-crt-grid pb-1">
        {title}
      </div>
      {children}
    </div>
  )
}
