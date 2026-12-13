import { materialGroups, materialsFor } from '../content'
import { pad, weeks } from '../model'

type OverviewProps = {
  onNotes: (id: string, materialId?: string) => void
  onQuiz: (id: string, materialId?: string) => void
}

export function Overview({ onNotes, onQuiz }: OverviewProps) {
  return (
    <div className="overview">
      <section className="cards" aria-label="Темы">
        {weeks.map((week) => {
          const materials = materialsFor(week.id)
          const title = week.title ?? materials[0]?.title ?? 'Тема не назначена'
          if (materials.length > 0) {
            const visible = materialGroups(week.id)
            const folded = materialGroups(week.id, true)
            const foldedCount = folded.reduce((sum, group) => sum + group.items.length, 0)
            return (
              <article key={week.id} className="card card-stack">
                <div className="card-open">
                  <span className="card-num">{pad(week.n)}</span>
                  <span className="card-title">{title}</span>
                </div>
                <ul className="card-materials">
                  {visible.map((group) => (
                    <li key={group.label ?? 'plain'} className="card-block">
                      {group.label ? <p className="card-group">{group.label}</p> : null}
                      <ul className="card-materials">
                        {group.items.map((material) => (
                          <li key={material.id} className="card-material">
                            <span>{material.title}</span>
                            <button type="button" onClick={() => onNotes(week.id, material.id)}>
                              Конспект
                            </button>
                            {material.hasQuiz === false ? null : (
                              <button type="button" onClick={() => onQuiz(week.id, material.id)}>
                                Тест
                              </button>
                            )}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
                {foldedCount > 0 ? (
                  <details className="shelf shelf-card">
                    <summary className="shelf-summary">Остальные материалы · {foldedCount}</summary>
                    <ul className="card-materials">
                      {folded.map((group) => (
                        <li key={group.label ?? 'plain'} className="card-block">
                          {group.label ? <p className="card-group">{group.label}</p> : null}
                          <ul className="card-materials">
                            {group.items.map((material) => (
                              <li key={material.id} className="card-material">
                                <span>{material.title}</span>
                                <button type="button" onClick={() => onNotes(week.id, material.id)}>
                                  Конспект
                                </button>
                                {material.hasQuiz === false ? null : (
                                  <button type="button" onClick={() => onQuiz(week.id, material.id)}>
                                    Тест
                                  </button>
                                )}
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </article>
            )
          }
          return (
            <article key={week.id} className="card">
              <button type="button" className="card-open" onClick={() => onNotes(week.id)}>
                <span className="card-num">{pad(week.n)}</span>
                <span className="card-title">{title}</span>
              </button>
              <div className="card-actions">
                <button type="button" onClick={() => onNotes(week.id)}>
                  Конспект
                </button>
                <button type="button" onClick={() => onQuiz(week.id)}>
                  Тест
                </button>
              </div>
            </article>
          )
        })}
      </section>
      <div className="mascot">
        <img className="mascot-say" src={`${import.meta.env.BASE_URL}oga-say.png`} alt="У тебя всё получится" />
        <img className="mascot-dog" src={`${import.meta.env.BASE_URL}oga-study.png`} alt="" />
      </div>
    </div>
  )
}
