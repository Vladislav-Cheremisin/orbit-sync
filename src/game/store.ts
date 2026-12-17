import { create } from 'zustand'
import { createInitialState, multiplier, ringTypeForBeat, tap, waveFor } from './logic'
import type { GameMode, RingType } from './logic'
import { isTimedOver, tickTimer } from './logic'
import { loadRecords, saveRecords, updateRecord } from './records'
import type { Records } from './records'
import { playCue, setMuted } from './audio'
import type { GameState } from './logic'

interface GameStore {
  game: GameState
  message: string
  messageId: number
  muted: boolean
  beatIndex: number
  records: Records
  newRecord: boolean
  tap: (synced: boolean, opts?: { offset?: number; perfect?: boolean }) => void
  start: () => void
  gameOver: () => void
  restart: () => void
  startMode: (mode: GameMode) => void
  tick: (elapsed: number) => void
  setRingType: (ringType: RingType) => void
  toggleMute: () => void
}

const initialRecords = loadRecords()

function recordEnd(
  records: Records,
  _before: GameState,
  after: GameState,
): { game: GameState; records: Records; newRecord: boolean } {
  if (after.status !== 'over') return { game: after, records, newRecord: false }
  const updated = updateRecord(records, after.mode, after.score)
  const best = updated.isNew ? Math.max(after.best, after.score) : after.best
  if (updated.isNew) saveRecords(updated.records)
  return { game: { ...after, best }, records: updated.records, newRecord: updated.isNew }
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: createInitialState(initialRecords.best),
  message: '',
  messageId: 0,
  muted: false,
  beatIndex: 0,
  records: initialRecords,
  newRecord: false,
  tap: (synced, opts) => {
    const before = get().game
    const result = tap(before, synced, opts)
    if (result.outcome === 'miss') return
    const next = { ...result.next, synced }
    if (result.outcome === 'upgrade') {
      playCue(next.wave > before.wave ? 'wave' : 'upgrade')
    } else if (next.status === 'over') {
      playCue('over')
    } else {
      playCue('miss')
    }
    const message =
      result.outcome === 'upgrade'
        ? next.wave > before.wave
          ? `Волна ${next.wave + 1} · x${waveFor(next.wave).speed.toFixed(2)}`
          : result.perfect
            ? `Идеальная синхронизация! +${result.gained}  x${multiplier(next.combo)}`
            : `+${result.gained}  x${multiplier(next.combo)}`
        : next.status === 'over'
          ? 'Пропуск — жизнь потеряна'
          : 'Пропуск — сброс на нижнюю орбиту'
    set((state) => {
      const beatIndex = state.beatIndex + 1
      const ringType: RingType = ringTypeForBeat(beatIndex, next.wave)
      const updated = recordEnd(state.records, state.game, next)
      return {
        game: { ...updated.game, ringType },
        records: updated.records,
        newRecord: updated.newRecord,
        message,
        messageId: state.messageId + 1,
        beatIndex,
      }
    })
  },
  start: () => {
    set((state) => ({
      game:
        state.game.status === 'ready' ? { ...state.game, status: 'playing' } : state.game,
      message: '',
      messageId: state.messageId + 1,
    }))
  },
  gameOver: () => {
    set((state) => {
      const over = {
        ...state.game,
        status: 'over' as const,
        best: Math.max(state.game.best, state.game.score),
      }
      const updated = recordEnd(state.records, state.game, over)
      return { game: updated.game, records: updated.records, newRecord: updated.newRecord }
    })
  },
  restart: () => {
    set((state) => ({
      game: createInitialState(state.game.best, state.game.mode),
      message: '',
      messageId: state.messageId + 1,
      beatIndex: 0,
      newRecord: false,
    }))
  },
  startMode: (mode) => {
    set((state) => ({
      game: { ...createInitialState(state.game.best, mode), status: 'playing' },
      message: '',
      messageId: state.messageId + 1,
      beatIndex: 0,
      newRecord: false,
    }))
  },
  tick: (elapsed) => {
    const before = get().game
    if (before.status !== 'playing' || before.mode !== 'timed') return
    const timed = tickTimer(before, elapsed)
    if (!isTimedOver(timed)) {
      set({ game: timed })
      return
    }
    const over: GameState = {
      ...timed,
      status: 'over',
      best: Math.max(timed.best, timed.score),
    }
    const updated = recordEnd(get().records, before, over)
    playCue('over')
    set((state) => ({
      game: updated.game,
      records: updated.records,
      newRecord: updated.newRecord,
      message: 'Время вышло!',
      messageId: state.messageId + 1,
    }))
  },
  setRingType: (ringType) => {
    set((state) => ({ game: { ...state.game, ringType } }))
  },
  toggleMute: () => {
    const muted = !get().muted
    setMuted(muted)
    set({ muted })
  },
}))
