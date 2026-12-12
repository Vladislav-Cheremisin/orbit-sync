import { MAX_ORBIT } from '../game/logic'
import type { OrbitView } from '../game/useGameLoop'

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
}

export function OrbitStage({ view, orbit, synced, status }: Props) {
  const satelliteR = orbitRadius(orbit) * (0.92 + view.ring * 0.08)
  const sx = CX + Math.cos(view.angle) * satelliteR
  const sy = CY + Math.sin(view.angle) * satelliteR
  const activeR = orbitRadius(view.target) * (0.92 + view.ring * 0.08)
  const good = synced && status === 'playing'

  return (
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
        className={`ring${good ? ' ring-hot' : ''}`}
        cx={CX}
        cy={CY}
        r={activeR}
        strokeWidth={good ? 5 : 3}
      />

      <circle className="core" cx={CX} cy={CY} r={16} fill="url(#core)" />
      <circle className="satellite" cx={sx} cy={sy} r={7} />
    </svg>
  )
}
