interface Props {
  score: number
  maxCombo: number
  best: number
  perfect?: number
  onRestart: () => void
  mode?: 'classic' | 'timed'
  newRecord?: boolean
}

export function GameOver({
  score,
  maxCombo,
  best,
  perfect = 0,
  onRestart,
  mode = 'classic',
  newRecord = false,
}: Props) {
  const timed = mode === 'timed'
  return (
    <div className="overlay" role="dialog" aria-label="Игра окончена">
      <div className="panel">
        <h1>{timed ? 'Испытание завершено' : 'Игра окончена'}</h1>
        <p className="lead">
          {timed
            ? 'Время вышло — полёт подошёл к концу.'
            : 'Спутник потерял синхронизацию с кольцом.'}
        </p>
        {newRecord && (
          <p className="new-record" data-testid="new-record">
            Новый рекорд!
          </p>
        )}
        <dl className="results">
          <div>
            <dt>Очки</dt>
            <dd data-testid="final-score">{score}</dd>
          </div>
          <div>
            <dt>Лучшая серия</dt>
            <dd>{maxCombo}</dd>
          </div>
          <div>
            <dt>Идеальные</dt>
            <dd data-testid="final-perfect">{perfect}</dd>
          </div>
          <div>
            <dt>Рекорд</dt>
            <dd data-testid="best-score">{best}</dd>
          </div>
        </dl>
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          {timed ? 'Ещё попытка' : 'Играть снова'}
        </button>
      </div>
    </div>
  )
}
