import { DIRS } from '../game/constants'
import type { Dir, Status } from '../game/types'

export function DPad({
  onPress,
  onPause,
  status,
}: {
  onPress: (d: Dir) => void
  onPause: () => void
  status: Status
}) {
  const btn =
    'bg-crt-panel text-crt-text font-pixel text-[10px] w-12 h-12 flex items-center justify-center border-2 border-crt-grid active:bg-crt-grid active:translate-x-[1px] active:translate-y-[1px] transition-all'
  return (
    <div className="md:hidden grid grid-cols-3 gap-1 w-fit">
      <span />
      <button className={btn} onPointerDown={() => onPress(DIRS.ArrowUp)}>
        ▲
      </button>
      <span />
      <button className={btn} onPointerDown={() => onPress(DIRS.ArrowLeft)}>
        ◀
      </button>
      <button className={btn} onPointerDown={onPause}>
        {status === 'running' ? 'II' : '▶'}
      </button>
      <button className={btn} onPointerDown={() => onPress(DIRS.ArrowRight)}>
        ▶
      </button>
      <span />
      <button className={btn} onPointerDown={() => onPress(DIRS.ArrowDown)}>
        ▼
      </button>
      <span />
    </div>
  )
}
