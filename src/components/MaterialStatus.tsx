type MaterialStatusProps = {
  phase: 'loading' | 'error'
  onRetry: () => void
}

export function MaterialStatus({ phase, onRetry }: MaterialStatusProps) {
  if (phase === 'loading') {
    return (
      <p className="material-loading" role="status">
        Загрузка
      </p>
    )
  }

  return (
    <div className="material-loading" role="alert">
      <p>Материал не открылся</p>
      <button type="button" onClick={onRetry}>
        Повторить
      </button>
    </div>
  )
}
