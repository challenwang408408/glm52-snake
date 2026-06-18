export type Point = { x: number; y: number }
export type Dir = Point

export type Status = 'ready' | 'running' | 'paused' | 'over'
export type FoodType = 'normal' | 'gold'
export type Food = {
  x: number
  y: number
  type: FoodType
  bornAt: number
  ttl: number
}

export type EventKind =
  | 'eat'
  | 'gold'
  | 'combo'
  | 'milestone'
  | 'rainbow'
  | 'death'
  | 'system'

export type GameEvent = {
  id: number
  t: number
  text: string
  kind: EventKind
}

export type DeathCause = 'wall' | 'self'

export type GameRecord = {
  id: number
  score: number
  maxCombo: number
  duration: number
  length: number
  death: DeathCause
  at: number
}

export type Flash = { text: string; color: string; until: number } | null
