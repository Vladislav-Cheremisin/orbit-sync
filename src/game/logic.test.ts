import { describe, expect, it } from 'vitest'
import {
  FAST_BONUS,
  HEAVY_BONUS,
  isPerfect,
  ringPeriodForType,
  ringTypeForBeat,
  syncWindowFor,
  createInitialState,
  MAX_LIVES,
  MAX_ORBIT,
  multiplier,
  BASE_PERIOD,
  MAX_WAVE_SPEED,
  pointsFor,
  ringPeriod,
  speedFactor,
  tap,
  waveFor,
  waveSpeed,
} from './logic'
import type { GameState } from './logic'

describe('game logic', () => {
  it('starts ready at the bottom orbit', () => {
    const state = createInitialState()
    expect(state.status).toBe('ready')
    expect(state.orbit).toBe(0)
    expect(state.score).toBe(0)
  })

  it('upgrades orbit and scores on a synced tap', () => {
    const result = tap(createInitialState(), true)
    expect(result.outcome).toBe('upgrade')
    expect(result.next.orbit).toBe(1)
    expect(result.next.status).toBe('playing')
    expect(result.next.score).toBeGreaterThan(0)
  })

  it('caps the orbit at MAX_ORBIT', () => {
    let state = createInitialState()
    for (let i = 0; i < 10; i += 1) state = tap(state, true).next
    expect(state.orbit).toBe(MAX_ORBIT)
  })

  it('resets combo and drops one orbit on a miss', () => {
    let state = tap(createInitialState(), true).next
    state = tap(state, true).next
    expect(state.orbit).toBe(2)
    const result = tap(state, false)
    expect(result.outcome).toBe('reset')
    expect(result.next.combo).toBe(0)
    expect(result.next.orbit).toBe(1)
  })

  it('never drops below the bottom orbit on a miss', () => {
    const result = tap({ ...createInitialState(), status: 'playing' }, false)
    expect(result.next.orbit).toBe(0)
  })

  it('multiplies points by the combo gained on this hit', () => {
    let state = createInitialState()
    const first = tap(state, true)
    state = first.next
    expect(first.gained).toBe(pointsFor(1))
    let last = first
    let expected = first.gained
    for (let i = 0; i < 5; i += 1) {
      last = tap(state, true)
      state = last.next
      expected += last.gained
    }
    expect(state.combo).toBe(6)
    expect(last.gained).toBe(pointsFor(6))
    expect(last.gained).toBeGreaterThan(first.gained)
    expect(state.score).toBe(expected)
  })

  it('multiplier grows with the combo', () => {
    expect(multiplier(0)).toBe(1)
    expect(multiplier(3)).toBe(2)
    expect(multiplier(6)).toBe(3)
  })

  it('speed factor accelerates but is capped', () => {
    expect(speedFactor(0)).toBe(1)
    expect(speedFactor(100)).toBe(3)
  })

  it('ignores taps after game over', () => {
    const over = { ...createInitialState(), status: 'over' as const }
    const result = tap(over, true)
    expect(result.next).toBe(over)
    expect(result.outcome).toBe('miss')
  })

  it('loses a life and stays playing on a single miss', () => {
    const result = tap({ ...createInitialState(), status: 'playing' }, false)
    expect(result.outcome).toBe('reset')
    expect(result.next.status).toBe('playing')
    expect(result.next.lives).toBe(MAX_LIVES - 1)
  })

  it('ends the game after all lives are lost', () => {
    let state: GameState = { ...createInitialState(), status: 'playing' }
    for (let i = 0; i < MAX_LIVES; i += 1) state = tap(state, false).next
    expect(state.status).toBe('over')
    expect(state.lives).toBe(0)
  })

  it('records the best score when the game ends', () => {
    let state = tap({ ...createInitialState(), status: 'playing' }, true).next
    while (state.status !== 'over') state = tap(state, false).next
    expect(state.best).toBe(state.score)
  })

  it('generates waves with rising speed and capped period', () => {
    expect(waveFor(0).index).toBe(0)
    expect(waveFor(0).period).toBeCloseTo(BASE_PERIOD)
    expect(waveFor(1).speed).toBeGreaterThan(waveFor(0).speed)
    expect(waveFor(1).period).toBeLessThan(waveFor(0).period)
    expect(waveSpeed(1000)).toBe(MAX_WAVE_SPEED)
    expect(waveFor(1000).period).toBeCloseTo(BASE_PERIOD / MAX_WAVE_SPEED)
  })

  it('speeds up ring period with combo within a wave', () => {
    expect(ringPeriod(0, 0)).toBeGreaterThan(ringPeriod(0, 10))
    expect(ringPeriod(2, 0)).toBeLessThan(ringPeriod(0, 0))
  })

  it('advances wave every four hits', () => {
    let state = createInitialState()
    expect(state.wave).toBe(0)
    for (let i = 0; i < 3; i += 1) state = tap(state, true).next
    expect(state.wave).toBe(0)
    state = tap(state, true).next
    expect(state.wave).toBe(1)
  })
})

describe('day 5 ring types and perfect sync', () => {
  it('starts with a normal ring and zero perfect hits', () => {
    const state = createInitialState()
    expect(state.ringType).toBe('normal')
    expect(state.perfect).toBe(0)
  })

  it('fast ring pulses faster and heavy ring slower', () => {
    const normal = ringPeriodForType(0, 0, 'normal')
    expect(ringPeriodForType(0, 0, 'fast')).toBeLessThan(normal)
    expect(ringPeriodForType(0, 0, 'heavy')).toBeGreaterThan(normal)
  })

  it('only normal rings before the first wave, variety after', () => {
    expect(ringTypeForBeat(1, 0)).toBe('normal')
    expect(ringTypeForBeat(5, 0)).toBe('normal')
    const types = new Set([0, 1, 2, 3, 4, 5].map((b) => ringTypeForBeat(b, 1)))
    expect(types.size).toBeGreaterThan(1)
  })

  it('gives heavy rings a wider sync window than fast ones', () => {
    expect(syncWindowFor('heavy')).toBeGreaterThan(syncWindowFor('normal'))
    expect(syncWindowFor('fast')).toBeLessThan(syncWindowFor('normal'))
  })

  it('awards a perfect bonus when tapping dead center', () => {
    const normal = tap({ ...createInitialState(), ringType: 'normal' }, true)
    const perfect = tap({ ...createInitialState(), ringType: 'normal' }, true, { offset: 0 })
    expect(perfect.perfect).toBe(true)
    expect(perfect.gained).toBe(normal.gained + 20)
    expect(perfect.next.perfect).toBe(1)
  })

  it('never marks a fake ring as perfect', () => {
    expect(isPerfect(0, 'fake')).toBe(false)
  })

  it('awards bonuses for fast and heavy rings', () => {
    const normal = tap({ ...createInitialState(), ringType: 'normal' }, true).gained
    expect(tap({ ...createInitialState(), ringType: 'fast' }, true).gained).toBe(normal + FAST_BONUS)
    expect(tap({ ...createInitialState(), ringType: 'heavy' }, true).gained).toBe(normal + HEAVY_BONUS)
  })

  it('punishes tapping a fake ring instead of upgrading', () => {
    const result = tap({ ...createInitialState(), status: 'playing', ringType: 'fake' }, true)
    expect(result.outcome).toBe('reset')
    expect(result.next.lives).toBe(MAX_LIVES - 1)
    expect(result.next.orbit).toBe(0)
    expect(result.next.combo).toBe(0)
  })

  it('still ignores a miss on a fake ring', () => {
    const state: GameState = { ...createInitialState(), status: 'playing', ringType: 'fake' }
    const result = tap(state, false)
    expect(result.outcome).toBe('reset')
  })
})
