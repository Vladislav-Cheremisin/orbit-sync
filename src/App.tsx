import { useCallback, useRef } from 'react'
import './App.css'
import { waveFor } from './game/logic'
import { useGameStore } from './game/store'
import { useGameLoop } from './game/useGameLoop'
import { OrbitStage } from './ui/OrbitStage'
import { Hud } from './ui/Hud'
import { Rules } from './ui/Rules'
import { GameOver } from './ui/GameOver'

function App() {
  const game = useGameStore((s) => s.game)
  const message = useGameStore((s) => s.message)
  const messageId = useGameStore((s) => s.messageId)
  const tap = useGameStore((s) => s.tap)
  const start = useGameStore((s) => s.start)
  const restart = useGameStore((s) => s.restart)
  const wave = useGameStore((s) => s.game.wave)
  const muted = useGameStore((s) => s.muted)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const view = useGameLoop()

  const live = useRef({ status: game.status, tap, synced: view.synced })
  live.current = { status: game.status, tap, synced: view.synced }

  const handleTap = useCallback(() => {
    if (live.current.status === 'playing') live.current.tap(live.current.synced)
  }, [])

  return (
    <main
      className="app"
      onPointerDown={(e) => {
        e.preventDefault()
        handleTap()
      }}
    >
      <Hud
        score={game.score}
        combo={game.combo}
        orbit={game.orbit}
        lives={game.lives}
        target={view.target}
        wave={wave}
        muted={muted}
        onToggleMute={toggleMute}
      />

      <div className="stage-wrap">
        {game.status === 'playing' && (
          <div
            className="wave-band"
            data-testid="wave"
            data-wave={wave}
            style={{ top: `${(view.wavePos * 100).toFixed(1)}%` }}
          >
            <span className="wave-label">
              {wave + 1} · x{waveFor(wave).speed.toFixed(2)}
            </span>
          </div>
        )}
        <OrbitStage
          view={view}
          orbit={game.orbit}
          synced={view.synced}
          status={game.status}
        />
        {game.status === 'playing' && (
          <p key={messageId} className="toast" aria-live="polite">
            {message}
          </p>
        )}
      </div>

      {game.status === 'playing' && (
        <button
          type="button"
          className="btn btn-tap"
          onPointerDown={(e) => {
            e.stopPropagation()
            handleTap()
          }}
        >
          СИНХРО
        </button>
      )}

      {game.status === 'ready' && <Rules onStart={start} />}
      {game.status === 'over' && (
        <GameOver
          score={game.score}
          maxCombo={game.maxCombo}
          best={game.best}
          onRestart={restart}
        />
      )}
    </main>
  )
}

export default App
