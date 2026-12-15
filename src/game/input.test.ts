import { describe, expect, it } from 'vitest'
import { classifyGesture, isUpSwipe, SWIPE_DISTANCE } from './input'

describe('gesture input', () => {
  it('treats a short press as a tap', () => {
    expect(classifyGesture({ x: 0, y: 0, time: 0 }, { x: 5, y: 4, time: 120 })).toBe('tap')
  })

  it('treats a long press as a tap even after moving', () => {
    expect(
      classifyGesture({ x: 0, y: 0, time: 0 }, { x: 0, y: -120, time: 900 }),
    ).toBe('tap')
  })

  it('classifies a fast swipe away from the start', () => {
    expect(
      classifyGesture({ x: 0, y: 0, time: 0 }, { x: 0, y: -SWIPE_DISTANCE - 4, time: 200 }),
    ).toBe('swipe')
  })

  it('detects an upward swipe only', () => {
    expect(isUpSwipe({ x: 10, y: 100, time: 0 }, { x: 12, y: 20, time: 200 })).toBe(true)
    expect(isUpSwipe({ x: 10, y: 100, time: 0 }, { x: 12, y: 180, time: 200 })).toBe(false)
    expect(isUpSwipe({ x: 10, y: 100, time: 0 }, { x: 100, y: 90, time: 200 })).toBe(false)
  })
})
