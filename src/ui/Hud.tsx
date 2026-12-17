import { MAX_LIVES, multiplier, RING_LABELS, waveFor } from '../game/logic'
import type { RingType } from '../game/logic'

interface Props {
  score: number
  combo: number
  orbit: number
  lives: number
  target: number
  wave: number
  ringType: RingType
  perfect: number
  onToggleMute: () => void
  muted: boolean
  mode?: 'classic' | 'timed'
  timeLeft?: number
}

export function Hud({
  score,
  combo,
  orbit,
  lives,
  target,
  wave,
  ringType,
  perfect,
  onToggleMute,
  muted,
  mode = 'classic',
  timeLeft = 0,
}: Props) {
  return (
    <header className="hud">
      <div className="hud-cell">
        <span className="hud-label">Очки</span>
        <span className="hud-value" data-testid="score">
          {score}
        </span>
      </div>
      <div className="hud-cell">
        <span className="hud-label">Серия</span>
        <span className="hud-value" data-testid="combo">
          {combo} · x{multiplier(combo)}
        </span>
      </div>
      <div className="hud-cell">
        <span className="hud-label">Орбита</span>
        <span className="hud-value">
          {orbit} → {target}
        </span>
      </div>
      <div className="hud-cell">
        <span className="hud-label">Волна</span>
        <span className="hud-value" data-testid="wave-info">
          {wave + 1} · x{waveFor(wave).speed.toFixed(2)}
        </span>
      </div>
      <div className="hud-cell">
        <span className="hud-label">Кольцо</span>
        <span className={`hud-value ring-kind ring-${ringType}`} data-testid="ring-type">
          {RING_LABELS[ringType]}
        </span>
      </div>
      <div className="hud-cell">
        <span className="hud-label">Идеал</span>
        <span className="hud-value" data-testid="perfect-count">
          {perfect}
        </span>
      </div>
      {mode === 'timed' ? (
        <div className="hud-cell">
          <span className="hud-label">Время</span>
          <span className="hud-value" data-testid="timer">
            {Math.ceil(timeLeft)}с
          </span>
        </div>
      ) : (
        <div className="hud-cell">
          <span className="hud-label">Жизни</span>
          <span className="hud-value" data-testid="lives">
            {'♥'.repeat(lives)}
            {'♡'.repeat(Math.max(0, MAX_LIVES - lives))}
          </span>
        </div>
      )}
      <button
        type="button"
        className="hud-mute"
        aria-label={muted ? 'Включить звук' : 'Выключить звук'}
        aria-pressed={muted}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onToggleMute}
      >
        {muted ? 'Тишина' : 'Звук'}
      </button>
    </header>
  )
}
