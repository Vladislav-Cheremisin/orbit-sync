type AudioCtx = typeof AudioContext

let ctx: AudioContext | null = null
let muted = false

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor: AudioCtx | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioCtx }).webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export function setMuted(value: boolean): void {
  muted = value
}

export function isMuted(): boolean {
  return muted
}

export type Cue = 'upgrade' | 'miss' | 'over' | 'wave'

const CUES: Record<Cue, { freq: number; to: number; dur: number; type: OscillatorType }> = {
  upgrade: { freq: 520, to: 880, dur: 0.14, type: 'triangle' },
  miss: { freq: 240, to: 110, dur: 0.2, type: 'sawtooth' },
  over: { freq: 180, to: 60, dur: 0.45, type: 'sawtooth' },
  wave: { freq: 660, to: 990, dur: 0.22, type: 'sine' },
}

export function playCue(cue: Cue): void {
  if (muted) return
  const ac = getContext()
  if (!ac) return
  const now = ac.currentTime
  const { freq, to, dur, type } = CUES[cue]
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  osc.frequency.exponentialRampToValueAtTime(to, now + dur)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.18, now + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  osc.connect(gain).connect(ac.destination)
  osc.start(now)
  osc.stop(now + dur + 0.02)
}
