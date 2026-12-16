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

  it('starts playing without losing a life', () => {
    useGameStore.getState().start()
    const game = useGameStore.getState().game
    expect(game.status).toBe('playing')
    expect(game.lives).toBe(3)
    expect(game.orbit).toBe(0)
  })

  it('ends the game after three misses', () => {
    useGameStore.getState().start()
    for (let i = 0; i < 3; i += 1) useGameStore.getState().tap(false)
    expect(useGameStore.getState().game.status).toBe('over')
  })

  it('advances wave after four hits and keeps it on miss', () => {
    for (let i = 0; i < 4; i += 1) useGameStore.getState().tap(true)
    expect(useGameStore.getState().game.wave).toBe(1)
    useGameStore.getState().tap(false)
    expect(useGameStore.getState().game.wave).toBe(1)
  })

  it('toggles mute state', () => {
    expect(useGameStore.getState().muted).toBe(false)
    useGameStore.getState().toggleMute()
    expect(useGameStore.getState().muted).toBe(true)
    useGameStore.getState().toggleMute()
    expect(useGameStore.getState().muted).toBe(false)
  })

  it('resets combo on a miss', () => {
    useGameStore.getState().tap(true)
    useGameStore.getState().tap(false)
    expect(useGameStore.getState().game.combo).toBe(0)
  })

  it('shows a perfect message and tracks perfect count', () => {
    useGameStore.getState().start()
    useGameStore.getState().tap(true, { offset: 0, perfect: true })
    expect(useGameStore.getState().message).toContain('Идеальная синхронизация')
    expect(useGameStore.getState().game.perfect).toBe(1)
  })

  it('resets perfect count on restart', () => {
    useGameStore.getState().start()
    useGameStore.getState().tap(true, { offset: 0, perfect: true })
    useGameStore.getState().restart()
    expect(useGameStore.getState().game.perfect).toBe(0)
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
