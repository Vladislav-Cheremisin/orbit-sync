import { useEffect, useRef, useState } from 'react'
import { useGameStore } from './store'
import { MAX_ORBIT, ringPeriodForType, ringTypeForBeat, syncWindowFor } from './logic'
import { paletteForWave, shakeFor, shakeOffset, spawnParticles, stepParticles } from './effects'
import type { EffectKind, Particle } from './effects'
import type { RingType } from './logic'

export const PERFECT_RING_WINDOW = 0.04

export interface OrbitView {
  time: number
  angle: number
  ring: number
  synced: boolean
  target: number
  wavePos: number
  ringType: RingType
  perfect: boolean
  offset: number
  particles: Particle[]
  shakeX: number
  shakeY: number
}

export const SYNC_WINDOW = 0.12

export function isSynced(ring: number, type: RingType = 'normal'): boolean {
  if (type === 'fake') return Math.abs(ring - 0.5) < SYNC_WINDOW
  return Math.abs(ring - 0.5) < syncWindowFor(type)
}

export function isPerfectRing(ring: number, type: RingType): boolean {
  return type !== 'fake' && Math.abs(ring - 0.5) < PERFECT_RING_WINDOW
}

export function useGameLoop(): OrbitView {
  const status = useGameStore((s) => s.game.status)
  const combo = useGameStore((s) => s.game.combo)
  const orbit = useGameStore((s) => s.game.orbit)
  const wave = useGameStore((s) => s.game.wave)
  const ringType = useGameStore((s) => s.game.ringType)
  const mode = useGameStore((s) => s.game.mode)
  const palette = paletteForWave(wave)
  const [view, setView] = useState<OrbitView>({
    time: 0,
    angle: 0,
    ring: 0.5,
    synced: false,
    target: MAX_ORBIT,
    wavePos: 0,
    ringType: 'normal',
    perfect: false,
    offset: 0,
    particles: [],
    shakeX: 0,
    shakeY: 0,
  })

  // Значения живут в ref, чтобы кадровый цикл не перезапускался.
  const live = useRef({ combo, orbit, status, wave, ringType, mode })
  live.current = { combo, orbit, status, wave, ringType, mode }

  // Отвечен ли текущий импульс: точный тап ставит true, иначе по завершении
  // импульса фиксируется промах (потеря жизни и сброс вниз).
  const answered = useRef(false)
  const beatCount = useRef(0)
  const particles = useRef<Particle[]>([])
  const paletteRef = useRef(palette)
  paletteRef.current = palette
  const shake = useRef({ strength: 0, until: 0, seed: 0 })

  useEffect(() => {
    const unsubscribe = useGameStore.subscribe((state, prev) => {
      if (prev.messageId !== state.messageId) {
        answered.current = true
        if (prev.eventSeq !== state.eventSeq && state.game.status === 'playing') {
          const kind: EffectKind = state.eventKind
          const perfect = kind === 'perfect'
          const now = performance.now()
          shake.current = {
            strength: shakeFor(kind, perfect),
            until: now + 260,
            seed: state.eventSeq,
          }
          const spawned = spawnParticles(kind, 160, 160, paletteRef.current, state.eventSeq)
          particles.current = [...particles.current, ...spawned].slice(-48)
        }
      }
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    let frame = 0
    let beat = 0
    let last = performance.now()
    let sinceBeat = 0

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      beat += dt
      sinceBeat += dt

      if (live.current.status === 'playing' && live.current.mode === 'timed') {
        useGameStore.getState().tick(dt)
      }

      const period = ringPeriodForType(live.current.wave, live.current.combo, live.current.ringType)

      if (sinceBeat >= period) {
        // Поглощает излишек времени, чтобы рост скорости не накапливал долг.
        sinceBeat %= period
        if (live.current.status === 'playing') {
          beatCount.current += 1
          useGameStore.getState().setRingType(ringTypeForBeat(beatCount.current, live.current.wave))
        }
        // В испытании пропуск импульса не отнимает жизнь, только сбрасывает серию.
        if (live.current.status === 'playing' && !answered.current) {
          if (live.current.mode !== 'timed') useGameStore.getState().tap(false)
        }
        answered.current = false
      }

      const phase = sinceBeat / period
      const ring = Math.sin(phase * Math.PI)
      const target = Math.min(MAX_ORBIT, live.current.orbit + 1)
      const angle = beat * (0.6 + live.current.combo * 0.05)
      // Волна-полоса спускается сверху вниз синхронно с импульсом кольца.
      const wavePos = sinceBeat / period

      particles.current = stepParticles(particles.current, dt)
      let shakeX = 0
      let shakeY = 0
      if (shake.current.strength > 0) {
        if (now < shake.current.until) {
          const decay = (shake.current.until - now) / 260
          const offset = shakeOffset(shake.current.strength * decay, shake.current.seed + now * 0.05)
          shakeX = offset.x
          shakeY = offset.y
        } else {
          shake.current.strength = 0
        }
      }

      const type = live.current.ringType
      setView({
        time: beat,
        angle,
        ring,
        synced: isSynced(ring, type) && type !== 'fake',
        target,
        wavePos,
        ringType: type,
        perfect: isPerfectRing(ring, type),
        offset: ring - 0.5,
        particles: particles.current,
        shakeX,
        shakeY,
      })
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return view
}
