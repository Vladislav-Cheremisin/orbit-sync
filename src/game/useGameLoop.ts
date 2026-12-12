import { useEffect, useRef, useState } from 'react'
import { useGameStore } from './store'
import { MAX_ORBIT, speedFactor } from './logic'

export interface OrbitView {
  time: number
  angle: number
  ring: number
  synced: boolean
  target: number
}

const BASE_PERIOD = 1.6
export const SYNC_WINDOW = 0.12

export function isSynced(ring: number): boolean {
  return Math.abs(ring - 0.5) < SYNC_WINDOW
}

export function useGameLoop(): OrbitView {
  const status = useGameStore((s) => s.game.status)
  const combo = useGameStore((s) => s.game.combo)
  const orbit = useGameStore((s) => s.game.orbit)
  const [view, setView] = useState<OrbitView>({
    time: 0,
    angle: 0,
    ring: 0.5,
    synced: false,
    target: MAX_ORBIT,
  })

  // Значения живут в ref, чтобы кадровый цикл не перезапускался.
  const live = useRef({ combo, orbit, status })
  live.current = { combo, orbit, status }

  // Отвечен ли текущий импульс: точный тап ставит true, иначе по завершении
  // импульса фиксируется промах (потеря жизни и сброс вниз).
  const answered = useRef(false)

  useEffect(() => {
    const unsubscribe = useGameStore.subscribe((state, prev) => {
      if (prev.messageId !== state.messageId) answered.current = true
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

      const period = BASE_PERIOD / speedFactor(live.current.combo)

      if (sinceBeat >= period) {
        sinceBeat = 0
        if (live.current.status === 'playing' && !answered.current) {
          useGameStore.getState().tap(false)
        }
        answered.current = false
      }

      const phase = sinceBeat / period
      const ring = Math.sin(phase * Math.PI)
      const target = Math.min(MAX_ORBIT, live.current.orbit + 1)
      const angle = beat * (0.6 + live.current.combo * 0.05)

      setView({ time: beat, angle, ring, synced: isSynced(ring), target })
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  return view
}
