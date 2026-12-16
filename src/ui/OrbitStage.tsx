import { useEffect, useRef, useState } from 'react'
import { MAX_ORBIT } from '../game/logic'
import type { RingType } from '../game/logic'
import type { OrbitView } from '../game/useGameLoop'
import { stageSize } from '../game/layout'

const SIZE = 320
const CX = SIZE / 2
const CY = SIZE / 2
const MIN_R = 38
const MAX_R = 150

export function orbitRadius(index: number): number {
  return MIN_R + ((MAX_R - MIN_R) * index) / MAX_ORBIT
}

interface Props {
  view: OrbitView
  orbit: number
  synced: boolean
  status: string
  ringType?: RingType
}

export function OrbitStage({ view, orbit, synced, status, ringType = 'normal' }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<number>(0)

  useEffect(() => {
    const element = wrapRef.current
    if (!element) return
    const measure = () => {
      const rect = element.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        const pad = Math.max(24, Math.min(rect.width, rect.height) * 0.06)
        setSize(Math.floor(stageSize(rect.width, rect.height, pad)))
      }
    }
    measure()
    const raf = requestAnimationFrame(measure)
    const onResize = () => measure()
    window.addEventListener('resize', onResize)
    window.addEventListener('orientationchange', onResize)
    let observer: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure)
      observer.observe(element)
    }
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('orientationchange', onResize)
      observer?.disconnect()
    }
  }, [])

  const satelliteR = orbitRadius(orbit) * (0.92 + view.ring * 0.08)
  const sx = CX + Math.cos(view.angle) * satelliteR
  const sy = CY + Math.sin(view.angle) * satelliteR
  const activeR = orbitRadius(view.target) * (0.92 + view.ring * 0.08)
  const good = synced && status === 'playing' && ringType !== 'fake' && view.ringType !== 'fake'
  const type = view.ringType ?? ringType
  const perfect = good && view.perfect

  return (
    <div
      ref={wrapRef}
      className="stage-box"
      style={size ? { width: `${size}px`, height: `${size}px` } : undefined}
    >
      <svg
        className="stage"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label="Орбитальная арена"
        data-synced={good ? 'yes' : 'no'}
      >
        <defs>
          <radialGradient id="core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff4c2" />
            <stop offset="55%" stopColor="#ffb347" />
            <stop offset="100%" stopColor="#ff5f6d" />
          </radialGradient>
        </defs>

        {Array.from({ length: MAX_ORBIT + 1 }, (_, i) => (
          <circle
            key={i}
            className={`orbit${i === orbit ? ' orbit-active' : ''}`}
            cx={CX}
            cy={CY}
            r={orbitRadius(i)}
          />
        ))}

        <circle
          className={`ring ring-${type}${good ? ' ring-hot' : ''}${perfect ? ' ring-perfect' : ''}${type === 'fake' ? ' ring-fake' : ''}`}
          cx={CX}
          cy={CY}
          r={activeR}
          strokeWidth={perfect ? 6 : good ? 5 : type === 'heavy' ? 4 : 3}
          strokeDasharray={type === 'fake' ? '6 8' : undefined}
        />

        <circle className="core" cx={CX} cy={CY} r={16} fill="url(#core)" />
        <circle className="satellite" cx={sx} cy={sy} r={7} />
      </svg>
    </div>
  )
}
