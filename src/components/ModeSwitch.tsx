type ModeSwitchProps = {
  mode: 'notes' | 'quiz'
  tone: 'paper' | 'dark'
  onNotes: () => void
  onQuiz: () => void
  showQuiz?: boolean
}

export function ModeSwitch({ mode, tone, onNotes, onQuiz, showQuiz = true }: ModeSwitchProps) {
  return (
    <div className={`switch switch-${tone}`} role="tablist" aria-label="Режим">
      <button
        type="button"
        role="tab"
        aria-selected={mode === 'notes'}
        className={mode === 'notes' ? 'is-on' : ''}
        onClick={onNotes}
      >
        Конспект
      </button>
      {showQuiz ? (
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'quiz'}
          className={mode === 'quiz' ? 'is-on' : ''}
          onClick={onQuiz}
        >
          Тест
        </button>
      ) : null}
    </div>
  )
}
