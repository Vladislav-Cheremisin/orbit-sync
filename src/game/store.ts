import { create } from 'zustand'
import { createInitialState, multiplier, tap } from './logic'
import type { GameState } from './logic'

interface GameStore {
  game: GameState
  message: string
  messageId: number
  tap: (synced: boolean) => void
  start: () => void
  gameOver: () => void
  restart: () => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  game: createInitialState(),
  message: '',
  messageId: 0,
  tap: (synced) => {
    const before = get().game
    const result = tap(before, synced)
    if (result.outcome === 'miss') return
    const message =
      result.outcome === 'upgrade'
        ? `+${result.gained}  x${multiplier(result.next.combo)}`
        : result.next.status === 'over'
          ? 'Пропуск — жизнь потеряна'
          : 'Пропуск — сброс на нижнюю орбиту'
    set((state) => ({
      game: { ...result.next, synced },
      message,
      messageId: state.messageId + 1,
    }))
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
    }))
  },
}))
