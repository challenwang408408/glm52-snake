import { useCallback, useEffect, useRef, useState } from 'react'
import { DPad } from './components/DPad'
import { Overlay } from './components/Overlay'
import { SidePanel } from './components/SidePanel'
import { BOARD } from './game/constants'
import { useSnakeGame } from './hooks/useSnakeGame'

export default function App() {
  const g = useSnakeGame()
  const shellRef = useRef<HTMLDivElement | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === shellRef.current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    void shellRef.current?.requestFullscreen()
  }, [])

  const boardSize = isFullscreen
    ? 'min(90vw, 82vh, 760px)'
    : 'min(92vw, 640px)'

  return (
    <div
      ref={shellRef}
      className="min-h-full bg-crt-bg flex flex-col items-center justify-center p-4 gap-4 select-none overflow-auto"
    >
      <div className="flex flex-col md:flex-row gap-4 items-start">
        <div className="w-full" style={{ maxWidth: boardSize }}>
          <div className="mb-2 flex items-center justify-between gap-3 font-pixel">
            <div className="text-crt-text/50 text-[8px] leading-none">PIXEL SNAKE</div>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="text-[8px] text-crt-bg bg-crt-accent px-3 py-2 border-2 border-crt-bg shadow-pixel hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
            >
              {isFullscreen ? 'EXIT' : 'FULL'}
            </button>
          </div>
          <div className="relative shadow-pixel border-2 border-crt-grid">
            <canvas
              ref={g.canvasRef}
              width={BOARD}
              height={BOARD}
              className="block bg-crt-bg"
              style={{ width: boardSize, height: boardSize }}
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
