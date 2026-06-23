import { useCallback, useEffect, useRef, useState } from 'react'
import {
  BOARD,
  CELL,
  COMBO_MAX_MULT,
  COMBO_WINDOW,
  DIRS,
  GOLD_CHANCE,
  GOLD_SCORE,
  GOLD_TTL,
  GRID,
  INIT_SPEED,
  MIN_SPEED,
  MILESTONES,
  NORMAL_SCORE,
  RAINBOW_DURATION,
  RAINBOW_LEN,
  SPEED_EVERY,
  SPEED_STEP,
  START_SNAKE,
} from '../game/constants'
import { loadBest, loadHistory, saveBest, saveHistory } from '../game/storage'
import type {
  DeathCause,
  Dir,
  Flash,
  Food,
  GameEvent,
  GameRecord,
  Point,
  Status,
} from '../game/types'

let eventSeq = 0
let recordSeq = 0

function drawCell(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  fill: string,
  edge: string,
) {
  const x = gx * CELL
  const y = gy * CELL
  ctx.fillStyle = fill
  ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2)
  ctx.fillStyle = edge
  ctx.fillRect(x + 1, y + 1, CELL - 2, 2)
  ctx.fillRect(x + 1, y + CELL - 3, CELL - 2, 2)
  ctx.fillRect(x + 1, y + 1, 2, CELL - 2)
  ctx.fillRect(x + CELL - 3, y + 1, 2, CELL - 2)
}

function randFood(snake: Point[], avoid: Point | null): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`))
  if (avoid) occupied.add(`${avoid.x},${avoid.y}`)
  let p: Point
  do {
    p = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }
  } while (occupied.has(`${p.x},${p.y}`))
  return p
}

function sameDir(a: Dir, b: Dir) {
  return a.x === b.x && a.y === b.y
}

function opposite(a: Dir, b: Dir) {
  return a.x === -b.x && a.y === -b.y && (a.x !== 0 || a.y !== 0)
}

const wrap = (v: number) => (v + GRID) % GRID

const speedForLength = (length: number) => {
  const growth = Math.max(0, length - START_SNAKE.length)
  return Math.max(MIN_SPEED, INIT_SPEED - Math.floor(growth / SPEED_EVERY) * SPEED_STEP)
}

export function useSnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const snakeRef = useRef<Point[]>(START_SNAKE.map((p) => ({ ...p })))
  const foodRef = useRef<Food>({
    x: 15,
    y: 10,
    type: 'normal',
    bornAt: 0,
    ttl: 0,
  })
  const goldRef = useRef<Food | null>(null)
  const dirRef = useRef<Dir>({ x: 1, y: 0 })
  const nextDirRef = useRef<Dir>({ x: 1, y: 0 })
  const statusRef = useRef<Status>('ready')
  const lastTickRef = useRef(0)
  const rafRef = useRef(0)
  const blinkRef = useRef(0)

  const gameStartRef = useRef(0)
  const lastEatRef = useRef(0)
  const comboRef = useRef(0)
  const maxComboRef = useRef(0)
  const scoreRef = useRef(0)
  const bestRef = useRef(0)
  const rainbowUntilRef = useRef(0)
  const milestonesHitRef = useRef<Set<number>>(new Set())
  const flashRef = useRef<Flash>(null)

  const [status, setStatus] = useState<Status>('ready')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [length, setLength] = useState(START_SNAKE.length)
  const [events, setEvents] = useState<GameEvent[]>([])
  const [history, setHistory] = useState<GameRecord[]>([])
  const [flash, setFlashState] = useState<Flash>(null)

  const setFlash = useCallback((f: Flash) => {
    flashRef.current = f
    setFlashState(f)
  }, [])

  const pushEvent = useCallback((text: string, kind: GameEvent['kind']) => {
    const t = gameStartRef.current
      ? (performance.now() - gameStartRef.current) / 1000
      : 0
    const ev: GameEvent = { id: ++eventSeq, t, text, kind }
    setEvents((prev) => [ev, ...prev].slice(0, 40))
  }, [])

  useEffect(() => {
    bestRef.current = loadBest()
    setBest(bestRef.current)
    setHistory(loadHistory())
    foodRef.current = {
      ...randFood(snakeRef.current, null),
      type: 'normal',
      bornAt: 0,
      ttl: 0,
    }
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#0d0d12'
    ctx.fillRect(0, 0, BOARD, BOARD)

    ctx.fillStyle = '#16161f'
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        if ((x + y) % 2 === 0) ctx.fillRect(x * CELL, y * CELL, CELL, CELL)
      }
    }

    const food = foodRef.current
    const foodBlink = Math.floor(blinkRef.current / 6) % 2 === 0
    drawCell(ctx, food.x, food.y, foodBlink ? '#ff4d4d' : '#c81e1e', '#5c0d0d')

    const gold = goldRef.current
    if (gold) {
      const remain = Math.max(0, gold.ttl - (performance.now() - gold.bornAt))
      const gblink = Math.floor(blinkRef.current / 4) % 2 === 0
      drawCell(ctx, gold.x, gold.y, gblink ? '#ffd23f' : '#e6a800', '#6b4a00')
      const cx = gold.x * CELL + CELL / 2
      const cy = gold.y * CELL + CELL / 2
      ctx.strokeStyle = '#ffd23f'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(
        cx,
        cy,
        CELL * 0.7,
        -Math.PI / 2,
        -Math.PI / 2 + (remain / gold.ttl) * Math.PI * 2,
      )
      ctx.stroke()
    }

    const snake = snakeRef.current
    const isRainbow = performance.now() < rainbowUntilRef.current
    snake.forEach((seg, i) => {
      const isHead = i === 0
      if (isRainbow) {
        const hue = (i * 25 + blinkRef.current * 4) % 360
        drawCell(ctx, seg.x, seg.y, `hsl(${hue}, 90%, 60%)`, `hsl(${hue}, 90%, 35%)`)
      } else {
        drawCell(ctx, seg.x, seg.y, isHead ? '#7cff7c' : '#5cff5c', '#1f8f1f')
      }
      if (isHead) {
        ctx.fillStyle = '#0d0d12'
        const dir = dirRef.current
        const cx = seg.x * CELL + CELL / 2
        const cy = seg.y * CELL + CELL / 2
        const ox = dir.x * 4
        const oy = dir.y * 4
        ctx.fillRect(cx + ox - 3, cy + oy - 3, 2, 2)
        ctx.fillRect(cx + ox + 1, cy + oy - 3, 2, 2)
      }
    })
  }, [])

  const reset = useCallback(() => {
    snakeRef.current = START_SNAKE.map((p) => ({ ...p }))
    foodRef.current = {
      ...randFood(snakeRef.current, null),
      type: 'normal',
      bornAt: 0,
      ttl: 0,
    }
    goldRef.current = null
    dirRef.current = { x: 1, y: 0 }
    nextDirRef.current = { x: 1, y: 0 }
    comboRef.current = 0
    maxComboRef.current = 0
    scoreRef.current = 0
    rainbowUntilRef.current = 0
    milestonesHitRef.current = new Set()
    gameStartRef.current = 0
    lastEatRef.current = 0
    flashRef.current = null
    setScore(0)
    setCombo(0)
    setMaxCombo(0)
    setLength(START_SNAKE.length)
    setEvents([])
    setFlashState(null)
  }, [])

  const start = useCallback(() => {
    reset()
    gameStartRef.current = performance.now()
    statusRef.current = 'running'
    setStatus('running')
    lastTickRef.current = 0
    pushEvent('GAME START', 'system')
  }, [reset, pushEvent])

  const togglePause = useCallback(() => {
    const s = statusRef.current
    if (s === 'running') {
      statusRef.current = 'paused'
      setStatus('paused')
    } else if (s === 'paused') {
      statusRef.current = 'running'
      setStatus('running')
      lastTickRef.current = 0
    }
  }, [])

  const die = useCallback(
    (cause: DeathCause) => {
      statusRef.current = 'over'
      setStatus('over')
      const duration = gameStartRef.current
        ? Math.round((performance.now() - gameStartRef.current) / 1000)
        : 0
      pushEvent(cause === 'wall' ? '撞墙身亡' : '咬到自己', 'death')
      const rec: GameRecord = {
        id: ++recordSeq,
        score: scoreRef.current,
        maxCombo: maxComboRef.current,
        duration,
        length: snakeRef.current.length,
        death: cause,
        at: Date.now(),
      }
      setHistory(saveHistory(rec))
      if (scoreRef.current > bestRef.current) {
        bestRef.current = scoreRef.current
        setBest(scoreRef.current)
        saveBest(scoreRef.current)
      }
    },
    [pushEvent],
  )

  const tick = useCallback(() => {
    if (goldRef.current) {
      if (performance.now() - goldRef.current.bornAt > goldRef.current.ttl) {
        goldRef.current = null
        pushEvent('金苹果消失', 'system')
      }
    }
    if (comboRef.current > 0 && performance.now() - lastEatRef.current > COMBO_WINDOW) {
      comboRef.current = 0
      setCombo(0)
    }

    const snake = snakeRef.current
    const next = nextDirRef.current
    if (!sameDir(next, dirRef.current)) dirRef.current = next
    const dir = dirRef.current
    const head = snake[0]
    const newHead = { x: wrap(head.x + dir.x), y: wrap(head.y + dir.y) }
    if (snake.some((p, i) => i < snake.length - 1 && p.x === newHead.x && p.y === newHead.y)) {
      die('self')
      return
    }

    const food = foodRef.current
    const gold = goldRef.current
    const ateNormal = newHead.x === food.x && newHead.y === food.y
    const ateGold = !!gold && newHead.x === gold.x && newHead.y === gold.y

    const newSnake = [newHead, ...snake]
    if (ateNormal || ateGold) {
      lastEatRef.current = performance.now()
      comboRef.current += 1
      const mult = Math.min(comboRef.current, COMBO_MAX_MULT)
      maxComboRef.current = Math.max(maxComboRef.current, comboRef.current)
      setCombo(comboRef.current)
      setMaxCombo(maxComboRef.current)

      const base = ateGold ? GOLD_SCORE : NORMAL_SCORE
      const gain = base * mult
      const prevScore = scoreRef.current
      const newScore = prevScore + gain
      scoreRef.current = newScore
      setScore(newScore)

      if (newScore > bestRef.current) {
        bestRef.current = newScore
        setBest(newScore)
        saveBest(newScore)
      }

      MILESTONES.forEach((m) => {
        if (prevScore < m && newScore >= m && !milestonesHitRef.current.has(m)) {
          milestonesHitRef.current.add(m)
          setFlash({
            text: `MILESTONE ${m}`,
            color: '#ffd23f',
            until: performance.now() + 1500,
          })
          pushEvent(`达成 ${m} 分里程碑`, 'milestone')
        }
      })

      if (ateGold) {
        goldRef.current = null
        pushEvent(`金苹果 +${gain}!`, 'gold')
        setFlash({
          text: `GOLDEN +${gain}`,
          color: '#ffd23f',
          until: performance.now() + 1200,
        })
      } else {
        pushEvent(`+${gain}${mult > 1 ? ` x${mult}` : ''}`, 'eat')
      }
      if (mult >= 2) {
        pushEvent(`COMBO x${mult}!`, 'combo')
        setFlash({
          text: `COMBO x${mult}`,
          color: '#5cff5c',
          until: performance.now() + 1000,
        })
      }

      foodRef.current = {
        ...randFood(newSnake, goldRef.current),
        type: 'normal',
        bornAt: 0,
        ttl: 0,
      }

      if (!goldRef.current && Math.random() < GOLD_CHANCE) {
        const gp = randFood(newSnake, foodRef.current)
        goldRef.current = {
          ...gp,
          type: 'gold',
          bornAt: performance.now(),
          ttl: GOLD_TTL,
        }
        pushEvent('金苹果出现!', 'gold')
      }

      if (
        newSnake.length >= RAINBOW_LEN &&
        performance.now() > rainbowUntilRef.current
      ) {
        rainbowUntilRef.current = performance.now() + RAINBOW_DURATION
        pushEvent('彩虹模式启动!', 'rainbow')
        setFlash({
          text: 'RAINBOW!',
          color: '#ff4dff',
          until: performance.now() + 1500,
        })
      }

      setLength(newSnake.length)
    } else {
      newSnake.pop()
    }
    snakeRef.current = newSnake
  }, [die, pushEvent, setFlash])

  const loop = useCallback(
    (ts: number) => {
      rafRef.current = requestAnimationFrame(loop)
      blinkRef.current += 1
      if (statusRef.current !== 'running') {
        draw()
        return
      }
      if (lastTickRef.current === 0) lastTickRef.current = ts
      if (ts - lastTickRef.current >= speedForLength(snakeRef.current.length)) {
        lastTickRef.current = ts
        tick()
      }
      draw()
      if (flashRef.current && performance.now() > flashRef.current.until) {
        flashRef.current = null
        setFlashState(null)
      }
    },
    [draw, tick],
  )

  useEffect(() => {
    rafRef.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [loop])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key
      if (k === ' ' || k === 'Spacebar') {
        e.preventDefault()
        if (statusRef.current === 'ready' || statusRef.current === 'over') start()
        else togglePause()
        return
      }
      if (k === 'Enter' && (statusRef.current === 'ready' || statusRef.current === 'over')) {
        start()
        return
      }
      const d = DIRS[k]
      if (!d) return
      e.preventDefault()
      if (statusRef.current === 'ready' || statusRef.current === 'over') {
        start()
        nextDirRef.current = d
        return
      }
      if (statusRef.current !== 'running') return
      if (opposite(d, dirRef.current)) return
      nextDirRef.current = d
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [start, togglePause])

  const pressDir = useCallback(
    (d: Dir) => {
      if (statusRef.current === 'ready' || statusRef.current === 'over') {
        start()
        nextDirRef.current = d
        return
      }
      if (statusRef.current !== 'running') return
      if (opposite(d, dirRef.current)) return
      nextDirRef.current = d
    },
    [start],
  )

  return {
    canvasRef,
    status,
    score,
    best,
    combo,
    maxCombo,
    length,
    events,
    history,
    flash,
    start,
    togglePause,
    pressDir,
  }
}
