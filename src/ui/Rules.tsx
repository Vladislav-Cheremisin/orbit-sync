interface Props {
  onStart: () => void
  onStartTimed?: () => void
}

export function Rules({ onStart, onStartTimed }: Props) {
  return (
    <div className="overlay" role="dialog" aria-label="Правила игры">
      <div className="panel">
        <h1>Орбитальный Резонанс</h1>
        <p className="lead">
          Спутник вращается вокруг ядра. Кольцо пульсирует — оно то сжимается к
          ядру, то расширяется.
        </p>
        <ul className="rules">
          <li>Тапни, кликни или сделай свайп вверх в момент сближения кольца — спутник прыгнет на орбиту выше.</li>
          <li>Жесты работают по всему экрану и на кнопке «СИНХРО» — физическая клавиатура не нужна.</li>
          <li>Ошибка или пропуск сбрасывает на нижнюю орбиту и отнимает жизнь.</li>
          <li>Три потери — и полёт окончен. Следи за сердцами на панели.</li>
          <li>Серия точных синхронизаций ускоряет игру и множит очки.</li>
          <li>Кольца бывают разными: быстрое пульсирует чаще, тяжёлое медленнее, а ложное нельзя ловить — оно только сбивает ритм.</li>
          <li>Попади точно в центр кольца — за идеальную синхронизацию дают бонусные очки.</li>
          <li>Режим «Испытание» — 60 секунд на максимум очков без потери жизней. Рекорды хранятся на устройстве.</li>
        </ul>
        <div className="mode-actions">
          <button type="button" className="btn btn-primary" onClick={onStart}>
            Играть
          </button>
          {onStartTimed && (
            <button type="button" className="btn btn-secondary" onClick={onStartTimed}>
              Испытание 60с
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
