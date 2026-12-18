import { useCallback, useRef } from 'react'
import type { CSSProperties } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import './App.css'
import { waveFor } from './game/logic'
import { paletteForWave } from './game/effects'
import { classifyGesture, isUpSwipe, type SwipeInput } from './game/input'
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
  const startMode = useGameStore((s) => s.startMode)
  const newRecord = useGameStore((s) => s.newRecord)
  const records = useGameStore((s) => s.records)
  const wave = useGameStore((s) => s.game.wave)
  const muted = useGameStore((s) => s.muted)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const view = useGameLoop()
  const palette = paletteForWave(wave)

  const live = useRef({ status: game.status, tap, synced: view.synced, offset: view.offset, perfect: view.perfect })
  live.current = { status: game.status, tap, synced: view.synced, offset: view.offset, perfect: view.perfect }

  const gesture = useRef<{ pointerId: number; start: SwipeInput } | null>(null)

  const fire = useCallback((upSwipe: boolean) => {
    if (live.current.status === 'playing') {
      const synced = live.current.synced || upSwipe
      const opts = synced && live.current.perfect ? { offset: live.current.offset, perfect: true } : undefined
      live.current.tap(synced, opts)
    }
  }, [])

  const handlePointerDown = useCallback((e: ReactPointerEvent) => {
    gesture.current = {
      pointerId: e.pointerId,
      start: { x: e.clientX, y: e.clientY, time: e.timeStamp },
    }
  }, [])

  const finish = useCallback(
    (pointerId: number, x: number, y: number, time: number) => {
      const active = gesture.current
      gesture.current = null
      if (!active || active.pointerId !== pointerId) return
      const end: SwipeInput = { x, y, time }
      const kind = classifyGesture(active.start, end)
      fire(kind === 'swipe' && isUpSwipe(active.start, end))
    },
    [fire],
  )

  const handlePointerUp = useCallback(
    (e: ReactPointerEvent) => {
      finish(e.pointerId, e.clientX, e.clientY, e.timeStamp)
    },
    [finish],
  )

  return (
    <main
      className="app"
      data-palette={palette.name}
      style={{ '--accent': palette.accent, '--bg-game': palette.background } as CSSProperties}
      onPointerDown={(e) => {
        e.preventDefault()
        handlePointerDown(e)
      }}
      onPointerUp={handlePointerUp}
      onPointerLeave={(e) => {
        const active = gesture.current
        if (active && active.pointerId === e.pointerId) {
          finish(e.pointerId, e.clientX, e.clientY, e.timeStamp)
        }
      }}
      onPointerCancel={() => {
        gesture.current = null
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
        ringType={game.ringType}
        perfect={game.perfect}
        mode={game.mode}
        timeLeft={game.timeLeft}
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
          ringType={game.ringType}
          palette={palette}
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
            handlePointerDown(e)
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            gesture.current = null
          }}
        >
          СИНХРО
        </button>
      )}

      {game.status === 'ready' && (
        <Rules onStart={start} onStartTimed={() => startMode('timed')} />
      )}
      {game.status === 'over' && (
        <GameOver
          score={game.score}
          maxCombo={game.maxCombo}
          perfect={game.perfect}
          onRestart={restart}
          mode={game.mode}
          newRecord={newRecord}
          best={game.mode === 'timed' ? Math.max(records.bestTimed, game.score) : game.best}
        />
      )}
    </main>
  )
}

export default App
