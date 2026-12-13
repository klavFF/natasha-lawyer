import { useEffect, useState } from 'react'
import { loadMaterial, materialFor, peekMaterial } from './index'
import type { StudyChapter } from './types'

export function useMaterial(weekId: string, materialId?: string) {
  const info = materialFor(weekId, materialId)
  const id = info?.id
  const [attempt, setAttempt] = useState(0)
  const [chapter, setChapter] = useState<StudyChapter | null>(() => (id ? peekMaterial(id) ?? null : null))
  const [phase, setPhase] = useState<'idle' | 'loading' | 'ready' | 'error'>(() => {
    if (!id) return 'idle'
    return peekMaterial(id) ? 'ready' : 'loading'
  })

  useEffect(() => {
    if (!id) return
    const cached = peekMaterial(id)
    if (cached) {
      setChapter(cached)
      setPhase('ready')
      return
    }

    let alive = true
    setChapter(null)
    setPhase('loading')
    loadMaterial(id).then(
      (next) => {
        if (!alive) return
        setChapter(next)
        setPhase('ready')
      },
      () => {
        if (alive) setPhase('error')
      },
    )
    return () => {
      alive = false
    }
  }, [id, attempt])

  return {
    info,
    chapter: phase === 'ready' ? chapter : null,
    phase,
    retry: () => setAttempt((value) => value + 1),
  }
}
