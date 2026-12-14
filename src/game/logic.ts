export interface GameState {
  score: number
  combo: number
  maxCombo: number
  orbit: number
  lives: number
  best: number
  status: 'ready' | 'playing' | 'over'
  synced: boolean
  wave: number
}

export interface TapResult {
  next: GameState
  outcome: 'upgrade' | 'reset' | 'miss'
  gained: number
}

export const MAX_ORBIT = 5
export const MAX_LIVES = 3
export const BASE_POINTS = 10
export const COMBO_BONUS = 5

export function createInitialState(best = 0): GameState {
  return {
    score: 0,
    combo: 0,
    maxCombo: 0,
    orbit: 0,
    lives: MAX_LIVES,
    best,
    status: 'ready',
    synced: false,
    wave: 0,
  }
}

/** Множитель очков растёт с каждым точным попаданием серии. */
export function multiplier(combo: number): number {
  return 1 + Math.floor(combo / 3)
}

/** Очки за точное попадание при серии из `combo` синхронизаций подряд. */
export function pointsFor(combo: number): number {
  return BASE_POINTS * multiplier(combo) + COMBO_BONUS
}

/** Скорость игры ускоряется по мере серии, но имеет потолок. */
export function speedFactor(combo: number): number {
  return Math.min(3, 1 + combo * 0.08)
}

/** Ритм волн колец: волна растёт счётчиком, скорость — с номером волны. */
export interface Wave {
  index: number
  speed: number
  period: number
}

export const BASE_PERIOD = 1.6
export const MAX_WAVE_SPEED = 2.6

export function waveSpeed(index: number): number {
  return Math.min(MAX_WAVE_SPEED, 1 + index * 0.14)
}

export function waveFor(index: number): Wave {
  const speed = waveSpeed(index)
  return { index, speed, period: BASE_PERIOD / speed }
}

/** Период импульса кольца с учётом серии и текущей волны. */
export function ringPeriod(wave: number, combo: number): number {
  return waveFor(wave).period / speedFactor(combo)
}

function endGame(state: GameState): GameState {
  return {
    ...state,
    status: 'over',
    best: Math.max(state.best, state.score),
  }
}

/**
 * Обработка точного тапа в момент синхронизации: спутник поднимается на
 * орбиту выше, серия растёт, очки умножаются. Тик и серия ускоряют игру.
 */
export function tap(state: GameState, synced: boolean): TapResult {
  if (state.status === 'over') {
    return { next: state, outcome: 'miss', gained: 0 }
  }

  const playing: GameState = state.status === 'ready' ? { ...state, status: 'playing' } : state

  if (synced) {
    const combo = playing.combo + 1
    const orbit = Math.min(MAX_ORBIT, playing.orbit + 1)
    const gained = pointsFor(combo)
    return {
      next: {
        ...playing,
        status: 'playing',
        score: playing.score + gained,
        combo,
        maxCombo: Math.max(playing.maxCombo, combo),
        orbit,
        wave: Math.max(playing.wave, Math.floor(combo / 4)),
      },
      outcome: 'upgrade',
      gained,
    }
  }

  return missBeat(playing)
}

/**
 * Промах: потеря жизни, спутник падает на орбиту ниже, серия рвётся.
 * С нижней орбиты падать некуда — остаёмся на ней. Когда жизни кончаются —
 * игра окончена.
 */
export function missBeat(state: GameState): TapResult {
  if (state.status === 'over') {
    return { next: state, outcome: 'miss', gained: 0 }
  }

  const lives = state.lives - 1
  const reset: GameState = {
    ...state,
    status: 'playing',
    orbit: Math.max(0, state.orbit - 1),
    combo: 0,
    lives: Math.max(0, lives),
    synced: false,
  }

  return {
    next: lives <= 0 ? endGame(reset) : reset,
    outcome: 'reset',
    gained: 0,
  }
}
