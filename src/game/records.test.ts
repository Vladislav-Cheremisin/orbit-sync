import { beforeEach, describe, expect, it } from 'vitest'
import { loadRecords, saveRecords, updateRecord } from './records'
import { useGameStore } from './store'
import { createInitialState, isTimedOver, tickTimer, TIMED_DURATION } from './logic'

describe('records storage', () => {
  beforeEach(() => {
    localStorage.clear()
    useGameStore.getState().restart()
  })

  it('returns empty records when storage is empty', () => {
    expect(loadRecords()).toEqual({ best: 0, bestTimed: 0 })
  })

  it('survives broken or corrupted storage data', () => {
    localStorage.setItem('orbit-sync:records', '{not json')
    expect(loadRecords()).toEqual({ best: 0, bestTimed: 0 })
    localStorage.setItem('orbit-sync:records', JSON.stringify({ best: 'x', bestTimed: -5 }))
    expect(loadRecords()).toEqual({ best: 0, bestTimed: 0 })
  })

  it('persists and reloads records', () => {
    saveRecords({ best: 120, bestTimed: 80 })
    expect(loadRecords()).toEqual({ best: 120, bestTimed: 80 })
  })

  it('only updates a record when the score is higher', () => {
    const first = updateRecord({ best: 0, bestTimed: 0 }, 'classic', 50)
    expect(first.isNew).toBe(true)
    expect(first.records.best).toBe(50)
    const lower = updateRecord(first.records, 'classic', 20)
    expect(lower.isNew).toBe(false)
    expect(lower.records.best).toBe(50)
    const timed = updateRecord(lower.records, 'timed', 30)
    expect(timed.records.bestTimed).toBe(30)
    expect(timed.records.best).toBe(50)
  })

  it('saves the best score to localStorage on game over', () => {
    useGameStore.getState().start()
    useGameStore.getState().tap(true)
    useGameStore.getState().gameOver()
    const stored = loadRecords()
    expect(stored.best).toBeGreaterThan(0)
    expect(useGameStore.getState().newRecord).toBe(true)
  })
})

describe('timed mode', () => {
  beforeEach(() => {
    localStorage.clear()
    useGameStore.getState().restart()
  })

  it('starts with full timer and sets mode', () => {
    useGameStore.getState().startMode('timed')
    const game = useGameStore.getState().game
    expect(game.mode).toBe('timed')
    expect(game.timeLeft).toBe(TIMED_DURATION)
    expect(game.status).toBe('playing')
  })

  it('does not end on misses', () => {
    useGameStore.getState().startMode('timed')
    for (let i = 0; i < 6; i += 1) useGameStore.getState().tap(false)
    expect(useGameStore.getState().game.status).toBe('playing')
    expect(useGameStore.getState().game.lives).toBe(3)
  })

  it('drains timer and ends the run at zero', () => {
    useGameStore.getState().startMode('timed')
    useGameStore.getState().tap(true)
    useGameStore.getState().tick(TIMED_DURATION - 1)
    expect(useGameStore.getState().game.status).toBe('playing')
    expect(useGameStore.getState().game.timeLeft).toBeCloseTo(1)
    useGameStore.getState().tick(2)
    const game = useGameStore.getState().game
    expect(game.status).toBe('over')
    expect(game.timeLeft).toBe(0)
    expect(useGameStore.getState().records.bestTimed).toBe(game.score)
  })

  it('timer helpers are pure', () => {
    const state = { ...createInitialState(0, 'timed'), status: 'playing' as const }
    const ticked = tickTimer(state, 10)
    expect(ticked.timeLeft).toBe(TIMED_DURATION - 10)
    expect(isTimedOver(tickTimer(state, TIMED_DURATION))).toBe(true)
    expect(isTimedOver(ticked)).toBe(false)
  })
})
