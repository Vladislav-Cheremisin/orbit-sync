import { beforeEach, describe, expect, it } from 'vitest'
import { useGameStore } from './store'

describe('game store', () => {
  beforeEach(() => {
    useGameStore.getState().restart()
  })

  it('tracks score on a synced tap', () => {
    useGameStore.getState().tap(true)
    const game = useGameStore.getState().game
    expect(game.status).toBe('playing')
    expect(game.score).toBeGreaterThan(0)
    expect(game.orbit).toBe(1)
  })

  it('resets combo on a miss', () => {
    useGameStore.getState().tap(true)
    useGameStore.getState().tap(false)
    expect(useGameStore.getState().game.combo).toBe(0)
  })

  it('moves to game over and restarts clean', () => {
    useGameStore.getState().tap(true)
    useGameStore.getState().gameOver()
    expect(useGameStore.getState().game.status).toBe('over')
    useGameStore.getState().restart()
    const game = useGameStore.getState().game
    expect(game.status).toBe('ready')
    expect(game.score).toBe(0)
  })
})
