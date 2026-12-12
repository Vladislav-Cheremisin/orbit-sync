import { create } from 'zustand'
import { createInitialState, multiplier, tap } from './logic'
import type { GameState } from './logic'

interface GameStore {
  game: GameState
  message: string
  messageId: number
  tap: (synced: boolean) => void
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
        ? `+${result.gained}  x${multiplier(before.combo)}`
        : 'Промах — сброс на нижнюю орбиту'
    set((state) => ({ game: result.next, message, messageId: state.messageId + 1 }))
  },
  gameOver: () => {
    set((state) => ({ game: { ...state.game, status: 'over' } }))
  },
  restart: () => {
    set((state) => ({
      game: createInitialState(),
      message: '',
      messageId: state.messageId + 1,
    }))
  },
}))
