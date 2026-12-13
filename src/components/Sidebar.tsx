import type { ReactNode } from 'react'
import { materialGroups, materialsFor, type MaterialInfo } from '../content'
import { pad, weeks, type View } from '../model'

type SidebarProps = {
  view: View
  weekId: string
  materialId: string
  onOverview: () => void
  onNotes: (id: string, materialId?: string) => void
  onQuiz: (id: string, materialId?: string) => void
}

type Group = { label?: string; items: MaterialInfo[] }

function MaterialTree({
  weekId,
  groups,
  open,
  materialId,
  view,
  onNotes,
  onQuiz,
}: {
  weekId: string
  groups: Group[]
  open: boolean
  materialId: string
  view: View
  onNotes: SidebarProps['onNotes']
  onQuiz: SidebarProps['onQuiz']
}) {
  return (
    <ul className="week-materials">
      {groups.map((group) => (
        <li key={group.label ?? 'plain'} className="material-block">
          {group.label ? <p className="material-group">{group.label}</p> : null}
          <ul className="week-materials">
            {group.items.map((material) => {
              const current = open && material.id === materialId
              return (
                <li key={material.id} className={current ? 'is-active' : ''}>
                  <button type="button" className="week-hit" onClick={() => onNotes(weekId, material.id)}>
                    <span className="week-title">{material.title}</span>
                  </button>
                  {material.hasQuiz === false ? null : (
                    <button
                      type="button"
                      className={`week-quiz ${current && view === 'quiz' ? 'is-on' : ''}`}
                      onClick={() => onQuiz(weekId, material.id)}
                    >
                      Тест
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </li>
      ))}
    </ul>
  )
}

function Shelf({ forceOpen, summary, children }: { forceOpen: boolean; summary: string; children: ReactNode }) {
  return (
    <details className="shelf" key={forceOpen ? 'open' : 'closed'} {...(forceOpen ? { open: true } : {})}>
      <summary className="shelf-summary">{summary}</summary>
      {children}
    </details>
  )
}

export function Sidebar({ view, weekId, materialId, onOverview, onNotes, onQuiz }: SidebarProps) {
  return (
    <aside className="sidebar">
      <nav className="side-nav" aria-label="Программа">
        <button
          type="button"
          className={`overview-link ${view === 'overview' ? 'is-active' : ''}`}
          aria-current={view === 'overview' ? 'page' : undefined}
          onClick={onOverview}
        >
          <span>Главная</span>
        </button>

        <p className="side-label">Темы</p>
        <ul className="week-list">
          {weeks.map((week) => {
            const materials = materialsFor(week.id)
            const open = week.id === weekId && view !== 'overview'
            if (materials.length > 0) {
              const visible = materialGroups(week.id)
              const folded = materialGroups(week.id, true)
              const forceShelf = open && folded.some((group) => group.items.some((item) => item.id === materialId))
              return (
                <li key={week.id} className="week-group">
                  <div className="week-hit">
                    <span className="week-num">{pad(week.n)}</span>
                    <span className="week-title">{week.title ?? materials[0].title}</span>
                  </div>
                  <MaterialTree
                    weekId={week.id}
                    groups={visible}
                    open={open}
                    materialId={materialId}
                    view={view}
                    onNotes={onNotes}
                    onQuiz={onQuiz}
                  />
                  {folded.length > 0 ? (
                    <Shelf forceOpen={forceShelf} summary={`Остальные материалы · ${folded.reduce((sum, group) => sum + group.items.length, 0)}`}>
                      <MaterialTree
                        weekId={week.id}
                        groups={folded}
                        open={open}
                        materialId={materialId}
                        view={view}
                        onNotes={onNotes}
                        onQuiz={onQuiz}
                      />
                    </Shelf>
                  ) : null}
                </li>
              )
            }
            return (
              <li key={week.id} className={open ? 'is-active' : ''}>
                <button type="button" className="week-hit" onClick={() => onNotes(week.id)}>
                  <span className="week-num">{pad(week.n)}</span>
                  <span className="week-title">{week.title ?? 'Тема не назначена'}</span>
                </button>
                <button
                  type="button"
                  className={`week-quiz ${view === 'quiz' && open ? 'is-on' : ''}`}
                  onClick={() => onQuiz(week.id)}
                >
                  Тест
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
