import { MAX_LIVES, multiplier } from '../game/logic'

interface Props {
  score: number
  combo: number
  orbit: number
  lives: number
  target: number
}

export function Hud({ score, combo, orbit, lives, target }: Props) {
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
        <span className="hud-label">Жизни</span>
        <span className="hud-value" data-testid="lives">
          {'♥'.repeat(lives)}
          {'♡'.repeat(Math.max(0, MAX_LIVES - lives))}
        </span>
      </div>
    </header>
  )
}
