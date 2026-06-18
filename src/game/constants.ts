import type { Dir } from './types'

export const GRID = 20
export const CELL = 20
export const BOARD = GRID * CELL

export const INIT_SPEED = 150
export const MIN_SPEED = 60
export const SPEED_STEP = 8
export const SPEED_EVERY = 4

export const GOLD_CHANCE = 0.25
export const GOLD_TTL = 8000
export const GOLD_SCORE = 5
export const NORMAL_SCORE = 1

export const COMBO_WINDOW = 3000
export const COMBO_MAX_MULT = 4

export const MILESTONES = [10, 25, 50, 100, 150, 200]

export const RAINBOW_LEN = 20
export const RAINBOW_DURATION = 5000

export const BEST_KEY = 'glm52-snake-best'
export const HISTORY_KEY = 'glm52-snake-history'
export const HISTORY_MAX = 20

export const DIRS: Record<string, Dir> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
}

export const START_SNAKE: { x: number; y: number }[] = [
  { x: 9, y: 10 },
  { x: 8, y: 10 },
  { x: 7, y: 10 },
]
