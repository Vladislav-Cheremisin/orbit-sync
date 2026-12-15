export interface SwipeInput {
  x: number
  y: number
  time: number
}

export const SWIPE_DISTANCE = 36
export const SWIPE_MAX_MS = 600

/**
 * Классификация жеста: короткий жест считается тапом, уверенный длинный —
 * свайпом (с движением вверх как основным игровым жестом).
 */
export function classifyGesture(start: SwipeInput, end: SwipeInput): 'tap' | 'swipe' {
  const dx = end.x - start.x
  const dy = end.y - start.y
  const distance = Math.hypot(dx, dy)
  const elapsed = end.time - start.time
  if (distance < SWIPE_DISTANCE || elapsed > SWIPE_MAX_MS) return 'tap'
  return 'swipe'
}

/** Свайп вверх подтверждает синхронизацию; остальные жесты — обычное действие. */
export function isUpSwipe(start: SwipeInput, end: SwipeInput): boolean {
  const dy = end.y - start.y
  const dx = end.x - start.x
  return classifyGesture(start, end) === 'swipe' && dy < 0 && Math.abs(dy) > Math.abs(dx)
}
