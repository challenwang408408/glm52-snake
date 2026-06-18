import { BEST_KEY, HISTORY_KEY, HISTORY_MAX } from './constants'
import type { GameRecord } from './types'

export function loadBest(): number {
  return Number(localStorage.getItem(BEST_KEY) || 0)
}

export function saveBest(v: number) {
  localStorage.setItem(BEST_KEY, String(v))
}

export function loadHistory(): GameRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const arr = JSON.parse(raw) as GameRecord[]
    return Array.isArray(arr) ? arr.slice(0, HISTORY_MAX) : []
  } catch {
    return []
  }
}

export function saveHistory(rec: GameRecord): GameRecord[] {
  const list = loadHistory()
  const next = [rec, ...list].slice(0, HISTORY_MAX)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next))
  return next
}
