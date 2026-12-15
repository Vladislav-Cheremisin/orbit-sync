interface Props {
  onStart: () => void
}

export function Rules({ onStart }: Props) {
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
        </ul>
        <button type="button" className="btn btn-primary" onClick={onStart}>
          Играть
        </button>
      </div>
    </div>
  )
}
