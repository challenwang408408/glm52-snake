import { DPad } from './components/DPad'
import { Overlay } from './components/Overlay'
import { SidePanel } from './components/SidePanel'
import { BOARD } from './game/constants'
import { useSnakeGame } from './hooks/useSnakeGame'

export default function App() {
  const g = useSnakeGame()

  return (
    <div className="min-h-full flex flex-col items-center justify-center p-4 gap-4 select-none">
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div>
          <div className="relative shadow-pixel border-2 border-crt-grid">
            <canvas
              ref={g.canvasRef}
              width={BOARD}
              height={BOARD}
              className="block bg-crt-bg"
              style={{ width: BOARD, height: BOARD }}
            />
            <Overlay
              status={g.status}
              score={g.score}
              flash={g.flash}
              onStart={g.start}
              onResume={g.togglePause}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 1px, transparent 1px, transparent 3px)',
              }}
            />
          </div>
          <div className="mt-3 flex justify-center md:hidden">
            <DPad
              onPress={g.pressDir}
              onPause={g.togglePause}
              status={g.status}
            />
          </div>
        </div>

        <SidePanel
          score={g.score}
          best={g.best}
          combo={g.combo}
          maxCombo={g.maxCombo}
          length={g.length}
          plays={g.history.length}
          events={g.events}
          history={g.history}
        />
      </div>

      <div className="text-crt-text/40 text-[8px] font-pixel">
        GLM5.2 测试 · 像素贪吃蛇
      </div>
    </div>
  )
}
