import { describe, expect, it } from 'vitest'
import { MAX_STAGE, MIN_STAGE, stageSize } from './layout'

describe('stage layout', () => {
  it('fits a square into a portrait phone viewport', () => {
    const size = stageSize(390, 844, 24)
    expect(size).toBe(366)
  })

  it('is limited by the shorter side on landscape', () => {
    const size = stageSize(844, 390, 24)
    expect(size).toBe(366)
  })

  it('clamps to min and max bounds', () => {
    expect(stageSize(120, 200, 24)).toBe(MIN_STAGE)
    expect(stageSize(1200, 1200, 24)).toBe(MAX_STAGE)
  })
})
