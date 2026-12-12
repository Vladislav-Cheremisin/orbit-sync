import { describe, expect, it } from 'vitest'
import {
  createInitialState,
  MAX_LIVES,
  MAX_ORBIT,
  multiplier,
  speedFactor,
  tap,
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

  it('resets combo and orbit on a miss', () => {
    let state = tap(createInitialState(), true).next
    state = tap(state, true).next
    const result = tap(state, false)
    expect(result.outcome).toBe('reset')
    expect(result.next.combo).toBe(0)
    expect(result.next.orbit).toBe(0)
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
})
