import { useEffect, useState } from 'react'
import { Quiz } from './components/Quiz'
import { Notes } from './components/Notes'
import { Overview } from './components/Overview'
import { Sidebar } from './components/Sidebar'
import { defaultMaterial, materialsFor } from './content'
import { weeks, type View } from './model'

type Route = {
  view: View
  weekId: string
  materialId: string
  quizPart: string
}

function readRoute(): Route {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const week = weeks.find((item) => item.id === parts[0])
  const fallback = { view: 'overview' as const, weekId: week?.id ?? weeks[0].id, materialId: '', quizPart: '' }
  if (!week) return fallback

  const materials = materialsFor(week.id)
  const known = new Set(materials.map((item) => item.id))

  if (known.has(parts[1]) && (parts[2] === 'notes' || parts[2] === 'quiz')) {
    return {
      view: parts[2],
      weekId: week.id,
      materialId: parts[1],
      quizPart: parts[2] === 'quiz' ? parts[3] ?? '' : '',
    }
  }

  if (parts[1] === 'notes' || parts[1] === 'quiz') {
    return {
      view: parts[1],
      weekId: week.id,
      materialId: defaultMaterial(week.id)?.id ?? '',
      quizPart: parts[1] === 'quiz' ? parts[2] ?? '' : '',
    }
  }

  return fallback
}

function writeRoute(view: View, weekId: string, materialId?: string, quizPart?: string) {
  if (view === 'overview') {
    if (window.location.hash !== '#/' && window.location.hash !== '#' && window.location.hash !== '') {
      window.location.hash = '#/'
    }
    return
  }
  const id = materialId || defaultMaterial(weekId)?.id
  const part = view === 'quiz' && quizPart ? `/${quizPart}` : ''
  const next = id ? `#/${weekId}/${id}/${view}${part}` : `#/${weekId}/${view}${part}`
  if (window.location.hash !== next) {
    window.location.hash = next
  }
}

export function App() {
  const [route, setRoute] = useState<Route>(readRoute)
  const week = weeks.find((item) => item.id === route.weekId) ?? weeks[0]

  useEffect(() => {
    const onHash = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const openOverview = () => writeRoute('overview', week.id)
  const openNotes = (id: string, materialId?: string) => writeRoute('notes', id, materialId)
  const openQuiz = (id: string, materialId?: string, quizPart?: string) =>
    writeRoute('quiz', id, materialId, quizPart)

  return (
    <div className={`shell view-${route.view}`}>
      <Sidebar
        view={route.view}
        weekId={week.id}
        materialId={route.materialId}
        onOverview={openOverview}
        onNotes={openNotes}
        onQuiz={openQuiz}
      />
      <main className="main">
        <div className="stage" key={`${route.view}-${week.id}-${route.materialId}-${route.quizPart}`}>
          {route.view === 'overview' && <Overview onNotes={openNotes} onQuiz={openQuiz} />}
          {route.view === 'notes' && (
            <Notes
              week={week}
              materialId={route.materialId}
              onOverview={openOverview}
              onQuiz={() => openQuiz(week.id, route.materialId)}
            />
          )}
          {route.view === 'quiz' && (
            <Quiz
              week={week}
              materialId={route.materialId}
              quizPart={route.quizPart}
              onOverview={openOverview}
              onNotes={() => openNotes(week.id, route.materialId)}
              onOpenPart={(partId) => openQuiz(week.id, route.materialId, partId)}
              onParts={() => openQuiz(week.id, route.materialId)}
            />
          )}
        </div>
      </main>
    </div>
  )
}
