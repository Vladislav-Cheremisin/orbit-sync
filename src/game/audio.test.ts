import { afterEach, describe, expect, it, vi } from 'vitest'
import { isMuted, playCue, setMuted } from './audio'

class FakeParam {
  setValueAtTime = vi.fn()
  exponentialRampToValueAtTime = vi.fn()
}

class FakeAudioContext {
  state = 'running'
  currentTime = 0
  destination = {}
  resume = vi.fn()
  createOscillator = () => ({
    type: 'sine',
    frequency: new FakeParam(),
    connect: vi.fn().mockReturnThis(),
    start: vi.fn(),
    stop: vi.fn(),
  })
  createGain = () => ({
    gain: new FakeParam(),
    connect: vi.fn().mockReturnValue(this.destination),
  })
}

describe('audio cues', () => {
  afterEach(() => {
    setMuted(false)
    vi.restoreAllMocks()
  })

  it('is silent without Web Audio support', () => {
    expect(() => playCue('upgrade')).not.toThrow()
  })

  it('plays a cue through Web Audio when available', () => {
    const Fake = FakeAudioContext as unknown as typeof AudioContext
    vi.stubGlobal('AudioContext', Fake)
    expect(() => playCue('upgrade')).not.toThrow()
    expect(() => playCue('miss')).not.toThrow()
    expect(() => playCue('over')).not.toThrow()
    expect(() => playCue('wave')).not.toThrow()
  })

  it('respects mute', () => {
    setMuted(true)
    expect(isMuted()).toBe(true)
    expect(() => playCue('upgrade')).not.toThrow()
  })
})
