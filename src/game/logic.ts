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
  ringType: RingType
  perfect: number
  mode: GameMode
  timeLeft: number
}

export interface TapResult {
  next: GameState
  outcome: 'upgrade' | 'reset' | 'miss'
  gained: number
  perfect: boolean
}

export type RingType = 'normal' | 'fast' | 'heavy' | 'fake'

export const MAX_ORBIT = 5
export const MAX_LIVES = 3
export const BASE_POINTS = 10
export const COMBO_BONUS = 5
export const PERFECT_WINDOW = 0.04
export const PERFECT_BONUS = 20
export const MAX_MULTIPLIER = 5
export const FAST_BONUS = 5
export const HEAVY_BONUS = 10
export const RING_LABELS: Record<RingType, string> = {
  normal: 'Обычное',
  fast: 'Быстрое',
  heavy: 'Тяжёлое',
  fake: 'Ложное',
}

export const RING_TYPE_CYCLE: RingType[] = ['normal', 'fast', 'normal', 'heavy', 'normal', 'fake']

export function createInitialState(
  best = 0,
  mode: GameMode = 'classic',
  timeLeft: number = mode === 'timed' ? TIMED_DURATION : 0,
): GameState {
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
    ringType: 'normal',
    perfect: 0,
    mode,
    timeLeft,
  }
}

/** Период кольца с поправкой на его тип: быстрое сжимается чаще, тяжёлое реже. */
export function ringPeriodForType(wave: number, combo: number, type: RingType): number {
  const base = ringPeriod(wave, combo)
  if (type === 'fast') return base * 0.7
  if (type === 'heavy') return base * 1.35
  return base
}

/** Тип кольца для импульса: до первой волны — обычное, дальше чередуется. */
export function ringTypeForBeat(beat: number, wave: number): RingType {
  if (wave < 1) return 'normal'
  return RING_TYPE_CYCLE[(beat + wave) % RING_TYPE_CYCLE.length]
}

/** Ложное кольцо наказывается, если по нему попасть точно в импульс. */
export function isFakeTrap(type: RingType): boolean {
  return type === 'fake'
}

/** Окно синхронизации: тяжёлое кольцо прощает больше, быстрое строже. */
export function syncWindowFor(type: RingType): number {
  if (type === 'heavy') return 0.16
  if (type === 'fast') return 0.09
  return 0.12
}

/** Насколько близко к центру кольца — для бонуса идеальной синхронизации. */
export function isPerfect(offset: number, type: RingType): boolean {
  if (type === 'fake') return false
  return Math.abs(offset) < PERFECT_WINDOW
}

/** Множитель очков растёт с каждым точным попаданием серии. */
export function multiplier(combo: number): number {
  return Math.min(MAX_MULTIPLIER, 1 + Math.floor(combo / 3))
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
export function tap(
  state: GameState,
  synced: boolean,
  opts: { offset?: number; perfect?: boolean } = {},
): TapResult {
  if (state.status === 'over') {
    return { next: state, outcome: 'miss', gained: 0, perfect: false }
  }

  const playing: GameState = state.status === 'ready' ? { ...state, status: 'playing' } : state
  const type = playing.ringType
  const perfect = opts.perfect ?? (opts.offset !== undefined && isPerfect(opts.offset, type))

  if (isFakeTrap(type) && synced) {
    const miss = missBeat(playing)
    return { ...miss, outcome: miss.outcome, gained: 0, perfect: false }
  }

  if (synced) {
    const combo = playing.combo + 1
    const orbit = Math.min(MAX_ORBIT, playing.orbit + 1)
    const bonus =
      (perfect ? PERFECT_BONUS : 0) + (type === 'fast' ? FAST_BONUS : 0) + (type === 'heavy' ? HEAVY_BONUS : 0)
    const gained = pointsFor(combo) + bonus
    return {
      next: {
        ...playing,
        status: 'playing',
        score: playing.score + gained,
        combo,
        maxCombo: Math.max(playing.maxCombo, combo),
        orbit,
        wave: Math.max(playing.wave, Math.floor(combo / 4)),
        perfect: playing.perfect + (perfect ? 1 : 0),
      },
      outcome: 'upgrade',
      gained,
      perfect,
    }
  }

  const miss = missBeat(playing)
  return { ...miss, perfect: false }
}

/**
 * Промах: потеря жизни, спутник падает на орбиту ниже, серия рвётся.
 * С нижней орбиты падать некуда — остаёмся на ней. Когда жизни кончаются —
 * игра окончена.
 */
export function missBeat(state: GameState): TapResult {
  if (state.status === 'over') {
    return { next: state, outcome: 'miss', gained: 0, perfect: false }
  }

  const lives = state.lives - 1
  const reset: GameState = {
    ...state,
    status: 'playing',
    orbit: Math.max(0, state.orbit - 1),
    combo: 0,
    lives: state.mode === 'timed' ? state.lives : Math.max(0, lives),
    synced: false,
  }

  const endless = state.mode === 'timed'
  const withBest: GameState = endless
    ? { ...reset, best: Math.max(reset.best, reset.score) }
    : reset
  const timedOut = lives <= 0 && !endless
  const finalState = timedOut ? { ...reset, lives: 0 } : withBest
  return {
    next: timedOut ? endGame(finalState) : finalState,
    outcome: 'reset',
    gained: 0,
    perfect: false,
  }
}

export type GameMode = 'classic' | 'timed'
export const TIMED_DURATION = 60

/** В «испытании» жизни не заканчиваются по промахам, а заканчивается время. */
export function tickTimer(state: GameState, elapsed: number): GameState {
  if (state.status !== 'playing') return state
  return { ...state, timeLeft: Math.max(0, state.timeLeft - Math.max(0, elapsed)) }
}

/** Испытание завершается, когда таймер дошёл до нуля. */
export function isTimedOver(state: GameState): boolean {
  return state.status === 'playing' && state.mode === 'timed' && state.timeLeft <= 0
}

/** Финальный баланс: бонус за достигнутую волну растёт, но ограничен сверху. */
export function waveBonus(wave: number): number {
  return Math.min(120, Math.max(0, wave) * 15)
}

/** В испытании оставшееся время конвертируется в бонусные очки. */
export function timeBonus(timeLeft: number): number {
  return Math.min(200, Math.max(0, Math.floor(timeLeft)) * 2)
}
