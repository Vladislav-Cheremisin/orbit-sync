export interface GameState {
  score: number
  combo: number
  maxCombo: number
  orbit: number
  status: 'ready' | 'playing' | 'over'
  synced: boolean
}

export interface TapResult {
  next: GameState
  outcome: 'upgrade' | 'reset' | 'miss'
  gained: number
}

export const MAX_ORBIT = 5
export const BASE_POINTS = 10
export const COMBO_BONUS = 5

export function createInitialState(): GameState {
  return {
    score: 0,
    combo: 0,
    maxCombo: 0,
    orbit: 0,
    status: 'ready',
    synced: false,
  }
}

/** Множитель очков растёт с каждым точным попаданием серии. */
export function multiplier(combo: number): number {
  return 1 + Math.floor(combo / 3)
}

/** Скорость игры ускоряется по мере серии, но имеет потолок. */
export function speedFactor(combo: number): number {
  return Math.min(3, 1 + combo * 0.08)
}

/**
 * Обработка тапа. `synced` означает, что кольцо сейчас на пике сближения.
 * Точное попадание поднимает на орбиту выше, промах сбрасывает на нижнюю.
 */
export function tap(state: GameState, synced: boolean): TapResult {
  if (state.status === 'over') {
    return { next: state, outcome: 'miss', gained: 0 }
  }

  const playing: GameState = state.status === 'ready' ? { ...state, status: 'playing' } : state

  if (synced) {
    const combo = playing.combo + 1
    const orbit = Math.min(MAX_ORBIT, playing.orbit + 1)
    const gained = BASE_POINTS * multiplier(playing.combo) + COMBO_BONUS
    return {
      next: {
        ...playing,
        status: 'playing',
        score: playing.score + gained,
        combo,
        maxCombo: Math.max(playing.maxCombo, combo),
        orbit,
      },
      outcome: 'upgrade',
      gained,
    }
  }

  return {
    next: {
      ...playing,
      status: 'playing',
      orbit: 0,
      combo: 0,
      synced: false,
    },
    outcome: 'reset',
    gained: 0,
  }
}
