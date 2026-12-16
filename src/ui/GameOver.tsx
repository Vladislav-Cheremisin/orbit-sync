interface Props {
  score: number
  maxCombo: number
  best: number
  perfect?: number
  onRestart: () => void
}

export function GameOver({ score, maxCombo, best, perfect = 0, onRestart }: Props) {
  return (
    <div className="overlay" role="dialog" aria-label="Игра окончена">
      <div className="panel">
        <h1>Игра окончена</h1>
        <p className="lead">Спутник потерял синхронизацию с кольцом.</p>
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
          Играть снова
        </button>
      </div>
    </div>
  )
}
