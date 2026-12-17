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

  it('fires a synced tap on an upward swipe', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Играть'))
    const main = document.querySelector('main') as HTMLElement
    fireEvent.pointerDown(main, { pointerId: 1, clientX: 100, clientY: 400, timeStamp: 0 })
    fireEvent.pointerUp(main, { pointerId: 1, clientX: 104, clientY: 300, timeStamp: 180 })
    const game = useGameStore.getState().game
    expect(game.score).toBeGreaterThan(0)
    expect(game.orbit).toBe(1)
  })

  it('finishes an upward swipe when the pointer leaves the surface', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Играть'))
    const main = document.querySelector('main') as HTMLElement
    fireEvent.pointerDown(main, { pointerId: 3, clientX: 100, clientY: 400, timeStamp: 0 })
    fireEvent.pointerLeave(main, { pointerId: 3, clientX: 104, clientY: 300, timeStamp: 180 })
    expect(useGameStore.getState().game.orbit).toBe(1)
  })

  it('drops a cancelled touch without firing', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Играть'))
    const main = document.querySelector('main') as HTMLElement
    const before = useGameStore.getState().game.score
    fireEvent.pointerDown(main, { pointerId: 4, clientX: 100, clientY: 400, timeStamp: 0 })
    fireEvent.pointerCancel(main, { pointerId: 4 })
    fireEvent.pointerUp(main, { pointerId: 4, clientX: 104, clientY: 300, timeStamp: 180 })
    expect(useGameStore.getState().game.score).toBe(before)
  })

  it('shows ring type and perfect counter in the hud', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Играть'))
    expect(screen.getByTestId('ring-type')).toBeInTheDocument()
    expect(screen.getByTestId('perfect-count')).toHaveTextContent('0')
  })

  it('shows perfect count on the game over screen', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Играть'))
    act(() => {
      useGameStore.getState().tap(true)
      useGameStore.getState().gameOver()
    })
    expect(screen.getByTestId('final-perfect')).toBeInTheDocument()
  })

  it('treats a short press as a tap and a long drag as not a swipe', () => {
    render(<App />)
    fireEvent.click(screen.getByText('Играть'))
    const main = document.querySelector('main') as HTMLElement
    fireEvent.pointerDown(main, { pointerId: 2, clientX: 100, clientY: 400, timeStamp: 0 })
    fireEvent.pointerUp(main, { pointerId: 2, clientX: 102, clientY: 398, timeStamp: 90 })
    expect(useGameStore.getState().game.lives).toBe(2)
  })

  it('starts timed trial from the rules screen and shows the timer', () => {
    localStorage.clear()
    render(<App />)
    fireEvent.click(screen.getByText('Испытание 60с'))
    const game = useGameStore.getState().game
    expect(game.mode).toBe('timed')
    expect(game.status).toBe('playing')
    expect(screen.getByTestId('timer')).toHaveTextContent('60')
  })

  it('shows the timed result screen and new record badge', () => {
    localStorage.clear()
    render(<App />)
    fireEvent.click(screen.getByText('Испытание 60с'))
    act(() => {
      useGameStore.getState().tap(true)
      useGameStore.getState().tick(60)
    })
    expect(screen.getByText('Испытание завершено')).toBeInTheDocument()
    expect(screen.getByTestId('new-record')).toBeInTheDocument()
    expect(screen.getByTestId('best-score')).toBeInTheDocument()
  })
})
