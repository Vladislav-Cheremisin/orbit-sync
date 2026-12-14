import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { useGameStore } from './game/store'
import '@testing-library/jest-dom/vitest'

describe('App', () => {
  beforeEach(() => {
    useGameStore.getState().restart()
  })
  afterEach(() => cleanup())

  it('shows rules and starts the game', () => {
    render(<App />)
    expect(screen.getByText('Орбитальный Резонанс')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Играть'))
    expect(useGameStore.getState().game.status).toBe('playing')
    expect(screen.getByText('СИНХРО')).toBeInTheDocument()
    expect(screen.getByTestId('wave')).toHaveTextContent('1')
  })

  it('shows game over screen and restarts', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Играть'))
    act(() => {
      useGameStore.getState().tap(true)
      useGameStore.getState().gameOver()
    })
    expect(screen.getByTestId('final-score')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Играть снова'))
    expect(useGameStore.getState().game.status).toBe('ready')
  })
})
