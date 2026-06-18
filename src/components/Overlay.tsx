import type { Flash, Status } from '../game/types'

export function Overlay({
  status,
  score,
  flash,
  onStart,
  onResume,
}: {
  status: Status
  score: number
  flash: Flash
  onStart: () => void
  onResume: () => void
}) {
  if (status === 'running' && flash) {
    return (
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className="font-pixel text-xl md:text-2xl animate-pixel-pop"
          style={{ color: flash.color, textShadow: '0 0 12px currentColor' }}
        >
          {flash.text}
        </div>
      </div>
    )
  }

  if (status === 'ready') {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-crt-bg/85 backdrop-blur-[1px]">
        <div className="text-crt-accent text-sm mb-3">PIXEL SNAKE</div>
        <div className="text-crt-text text-[10px] leading-relaxed text-center mb-4">
          方向键 / WASD 移动
          <br />
          空格 暂停 · 回车 开始
        </div>
        <PixelButton onClick={onStart}>START</PixelButton>
        <div className="text-crt-text/40 text-[7px] mt-6 text-center px-6 leading-relaxed">
          彩蛋: 连击 · 金苹果 · 里程碑 · 彩虹模式
        </div>
      </div>
    )
  }

  if (status === 'paused') {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-crt-bg/85 backdrop-blur-[1px]">
        <div className="text-crt-accent text-sm mb-4">PAUSED</div>
        <PixelButton onClick={onResume}>RESUME</PixelButton>
      </div>
    )
  }

  if (status === 'over') {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-crt-bg/85 backdrop-blur-[1px]">
        <div className="text-crt-food text-sm mb-2">GAME OVER</div>
        <div className="text-crt-text text-[10px] mb-4">SCORE {score}</div>
        <PixelButton onClick={onStart}>RETRY</PixelButton>
      </div>
    )
  }

  return null
}

function PixelButton({
  children,
  onClick,
}: {
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="font-pixel text-[10px] text-crt-bg bg-crt-accent px-4 py-3 border-2 border-crt-bg shadow-pixel hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all"
    >
      {children}
    </button>
  )
}
