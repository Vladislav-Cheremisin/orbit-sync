import { describe, expect, it } from 'vitest'
import {
  MAX_PARTICLES,
  PALETTES,
  paletteForWave,
  shakeFor,
  shakeOffset,
  spawnParticles,
  stepParticles,
} from './effects'
import type { GameState } from './logic'
import { MAX_MULTIPLIER, multiplier, timeBonus, waveBonus, createInitialState, tap } from './logic'

describe('effects', () => {
  it('rotates palette with wave and clamps to the last one', () => {
    expect(paletteForWave(0)).toBe(PALETTES[0])
    expect(paletteForWave(2)).not.toBe(PALETTES[0])
    expect(paletteForWave(999)).toBe(PALETTES[PALETTES.length - 1])
  })

  it('spawns particles that expire after their lifetime', () => {
    const particles = spawnParticles('upgrade', 160, 160, PALETTES[0], 1)
    expect(particles.length).toBeGreaterThan(0)
    expect(stepParticles(particles, 0.01).length).toBe(particles.length)
    expect(stepParticles(particles, 2).length).toBe(0)
  })

  it('caps the particle pool', () => {
    const many = Array.from({ length: MAX_PARTICLES + 20 }, () =>
      spawnParticles('miss', 0, 0, PALETTES[0], 2),
    ).flat()
    expect(stepParticles(many, 0.001).length).toBeLessThanOrEqual(MAX_PARTICLES)
  })

  it('scales shake by event and decays to zero', () => {
    expect(shakeFor('miss')).toBeGreaterThan(shakeFor('upgrade'))
    expect(shakeFor('upgrade', true)).toBeGreaterThan(shakeFor('upgrade', false))
    expect(shakeOffset(0, 3)).toEqual({ x: 0, y: 0 })
    const offset = shakeOffset(1, 3)
    expect(Math.hypot(offset.x, offset.y)).toBeLessThanOrEqual(10)
  })
})

describe('final balance', () => {
  it('caps the combo multiplier', () => {
    expect(multiplier(1000)).toBe(MAX_MULTIPLIER)
  })

  it('bounded wave and time bonuses', () => {
    expect(waveBonus(0)).toBe(0)
    expect(waveBonus(1000)).toBe(120)
    expect(timeBonus(1000)).toBe(200)
    expect(timeBonus(0)).toBe(0)
  })

  it('does not leave negative lives after a final miss', () => {
    let state: GameState = { ...createInitialState(), status: 'playing' }
    for (let i = 0; i < 5; i += 1) state = tap(state, false).next
    expect(state.status).toBe('over')
    expect(state.lives).toBe(0)
  })
})
