import { create } from 'zustand'
import { createInitialState, multiplier, ringTypeForBeat, tap, waveFor } from './logic'
import type { RingType } from './logic'
import { playCue, setMuted } from './audio'
import type { GameState } from './logic'

interface GameStore {
  game: GameState
  message: string
  messageId: number
  muted: boolean
  beatIndex: number
  tap: (synced: boolean, opts?: { offset?: number; perfect?: boolean }) => void
  start: () => void
  gameOver: () => void
  restart: () => void
  setRingType: (ringType: RingType) => void
  toggleMute: () => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: createInitialState(),
  message: '',
  messageId: 0,
  muted: false,
  beatIndex: 0,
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
      return {
        game: { ...next, ringType },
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
    set((state) => ({
      game: { ...state.game, status: 'over', best: Math.max(state.game.best, state.game.score) },
    }))
  },
  restart: () => {
    set((state) => ({
      game: createInitialState(state.game.best),
      message: '',
      messageId: state.messageId + 1,
      beatIndex: 0,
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
