import { useState } from 'react'
import { useMaterial } from '../content/useMaterial'
import type { QuizPart, StudyChapter } from '../content/types'
import { type Week } from '../model'
import { LiveQuiz } from './LiveQuiz'
import { MaterialStatus } from './MaterialStatus'
import { ModeSwitch } from './ModeSwitch'

type QuizProps = {
  week: Week
  materialId?: string
  quizPart: string
  onOverview: () => void
  onNotes: () => void
  onOpenPart: (partId: string) => void
  onParts: () => void
}

const doneKey = (chapterId: string) => `lawyer-study:quiz-parts:${chapterId}`

function articleNumber(article: string) {
  const match = article.match(/(\d+)/)
  return match ? Number(match[1]) : 0
}

function questionsIn(chapter: StudyChapter, part: QuizPart | 'all') {
  if (part === 'all') return chapter.questions
  if (part.pool === 'extra') return chapter.extraQuestions ?? []
  if (part.pool === 'more') return chapter.moreQuestions ?? []
  if (part.pool === 'deep') return chapter.deepQuestions ?? []
  return chapter.questions.filter((item) => {
    const number = articleNumber(item.article)
    return number >= part.from && number <= part.to
  })
}

function readDone(chapterId: string) {
  try {
    const raw = sessionStorage.getItem(doneKey(chapterId))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

function markDone(chapterId: string, partId: string) {
  try {
    const prev = readDone(chapterId)
    if (prev.includes(partId)) return
    sessionStorage.setItem(doneKey(chapterId), JSON.stringify([...prev, partId]))
  } catch {
    /* метка прохождения не обязательна для самого теста */
  }
}

function questionsLabel(count: number) {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return `${count} вопрос`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} вопроса`
  return `${count} вопросов`
}

export function Quiz(props: QuizProps) {
  const { info, chapter, phase, retry } = useMaterial(props.week.id, props.materialId)
  if (!info) return <MockQuiz {...props} />
  if (phase !== 'ready' || !chapter) {
    return <MaterialStatus phase={phase === 'error' ? 'error' : 'loading'} onRetry={retry} />
  }

  const parts = chapter.quizParts?.filter((item) => !item.pool)
  if ((!parts || parts.length === 0) && chapter.questions.length === 0) {
    return (
      <div className="material-loading">
        <p>У этого материала теста нет</p>
        <button type="button" onClick={props.onNotes}>
          К конспекту
        </button>
      </div>
    )
  }
  const extraParts = chapter.quizParts?.filter((item) => item.pool) ?? []
  if (!parts || parts.length === 0) {
    return <LiveQuiz chapter={chapter} onOverview={props.onOverview} onNotes={props.onNotes} />
  }

  const selected =
    props.quizPart === 'all' ? 'all' : [...parts, ...extraParts].find((item) => item.id === props.quizPart)
  if (!selected) {
    return (
      <PartList
        chapter={chapter}
        parts={parts}
        extraParts={extraParts}
        done={readDone(chapter.id)}
        onOverview={props.onOverview}
        onNotes={props.onNotes}
        onOpenPart={props.onOpenPart}
      />
    )
  }

  const questions = questionsIn(chapter, selected)
  const partTitle = selected === 'all' ? 'Все части подряд' : selected.title
  const partId = selected === 'all' ? '' : selected.id

  return (
    <LiveQuiz
      chapter={chapter}
      questions={questions}
      partTitle={partTitle}
      onOverview={props.onOverview}
      onNotes={props.onNotes}
      onParts={props.onParts}
      onFinished={partId ? () => markDone(chapter.id, partId) : undefined}
    />
  )
}

function PartList({
  chapter,
  parts,
  extraParts,
  done,
  onOverview,
  onNotes,
  onOpenPart,
}: {
  chapter: StudyChapter
  parts: QuizPart[]
  extraParts: QuizPart[]
  done: string[]
  onOverview: () => void
  onNotes: () => void
  onOpenPart: (partId: string) => void
}) {
  const paired = parts.length === 1 && extraParts.length > 0
  const rows = paired ? [...extraParts, ...parts] : parts

  return (
    <div className="quiz">
      <header className="quiz-top">
        <button type="button" className="back dark" onClick={onOverview}>
          Главная
        </button>
        <span className="quiz-kicker">{chapter.title}</span>
        <ModeSwitch mode="quiz" tone="dark" onNotes={onNotes} onQuiz={() => undefined} />
      </header>
      <div className="quiz-frame">
        <section className="part-card" aria-label="Части теста">
          <p className="eyebrow ink">{paired ? 'Тесты' : 'Тест по частям'}</p>
          <h1>{chapter.title}</h1>
          <p className="q-lead ink-lead">
            {paired
              ? extraParts.length > 2
                ? 'Три коротких теста от основы к более сложным вопросам и полный тест по всем статьям. Краткий конспект — отдельный материал.'
                : extraParts.length > 1
                  ? 'Два коротких теста и полный тест по всем статьям. Конспект один.'
                  : 'Короткий тест по самому важному и полный тест по всем статьям. Конспект один.'
              : `${questionsLabel(chapter.questions.length)} разбиты на пять частей. Конспект при этом один.`}
          </p>
          <ol className="part-list">
            {rows.map((part, index) => (
              <li key={part.id}>
                <button type="button" className="part-row" onClick={() => onOpenPart(part.id)}>
                  <span className="part-num">{index + 1}</span>
                  <span className="part-title">{part.title}</span>
                  <span className="part-meta">
                    {done.includes(part.id) ? <span className="part-done">Пройдено</span> : null}
                    <span>{questionsLabel(questionsIn(chapter, part).length)}</span>
                  </span>
                </button>
              </li>
            ))}
            {paired ? null : (
              <li>
                <button type="button" className="part-row part-row-all" onClick={() => onOpenPart('all')}>
                  <span className="part-num">Все</span>
                  <span className="part-title">Все части подряд</span>
                  <span className="part-meta">
                    <span>{questionsLabel(chapter.questions.length)}</span>
                  </span>
                </button>
              </li>
            )}
          </ol>
          {!paired && extraParts.length > 0 ? (
            <div className="part-extra">
              <p className="part-extra-label">Дополнительно</p>
              <p className="part-extra-note">Эти вопросы не входят в пять частей и не повторяют их. Блоки между собой тоже не повторяются.</p>
              {extraParts.map((part, index) => (
                <button key={part.id} type="button" className="part-row" onClick={() => onOpenPart(part.id)}>
                  <span className="part-num">{index + 1}</span>
                  <span className="part-title">{part.title}</span>
                  <span className="part-meta">
                    {done.includes(part.id) ? <span className="part-done">Пройдено</span> : null}
                    <span>{questionsLabel(questionsIn(chapter, part).length)}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </div>
  )
}

const letters = ['А', 'Б', 'В', 'Г']
const widths = ['78%', '52%', '66%', '44%']

function MockQuiz({ quizPart, onOverview, onNotes }: QuizProps) {
  const [screen, setScreen] = useState<'question' | 'result'>(quizPart === 'result' ? 'result' : 'question')
  const [selected, setSelected] = useState<number | null>(null)

  return (
    <div className="quiz">
      <header className="quiz-top">
        <button type="button" className="back dark" onClick={onOverview}>
          Главная
        </button>
        <span className="quiz-kicker">Тема не назначена</span>
        <ModeSwitch mode="quiz" tone="dark" onNotes={onNotes} onQuiz={() => undefined} />
      </header>

      <div className="quiz-frame">
        <div className="specimen-bar">
          <span>Макет экрана</span>
          <div className="switch switch-dark" role="tablist" aria-label="Экран макета">
            <button
              type="button"
              role="tab"
              aria-selected={screen === 'question'}
              className={screen === 'question' ? 'is-on' : ''}
              onClick={() => setScreen('question')}
            >
              Вопрос
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={screen === 'result'}
              className={screen === 'result' ? 'is-on' : ''}
              onClick={() => setScreen('result')}
            >
              Итог
            </button>
          </div>
        </div>

        {screen === 'question' ? (
          <section className="question-card" aria-label="Макет вопроса">
            <div className="ribbon">Вопросов нет</div>
            <p className="q-progress">
              <span>Вопрос</span>
              <b>— / —</b>
            </p>
            <h1>Формулировка</h1>
            <p className="q-lead">
              Текст вопроса, варианты и пояснение со ссылкой на конспект. Оболочка уже на месте,
              набор вопросов появится вместе с темой.
            </p>

            <div className="options" role="listbox" aria-label="Варианты ответа">
              {letters.map((letter, index) => (
                <button
                  key={letter}
                  type="button"
                  role="option"
                  aria-selected={selected === index}
                  className={`option ${selected === index ? 'is-selected' : ''}`}
                  onClick={() => setSelected(index)}
                >
                  <span className="letter">{letter}</span>
                  <span className="blank" style={{ maxWidth: widths[index] }} />
                </button>
              ))}
            </div>

            <div className="explain">
              <span>Пояснение</span>
              <p>После проверки здесь будет короткий разбор и ссылка на фрагмент конспекта.</p>
            </div>

            <div className="q-actions">
              <button type="button" className="btn" disabled>
                Проверить
              </button>
              <p>Проверка включится, когда у темы появятся вопросы.</p>
            </div>
          </section>
        ) : (
          <section className="result-card" aria-label="Макет итога">
            <div className="ribbon">Вопросов нет</div>
            <div className="result-layout">
              <div className="ring" aria-hidden="true">
                <span>—</span>
              </div>
              <div>
                <p className="eyebrow ink">Итог тренировки</p>
                <h1>Результат появится после попытки</h1>
                <p className="q-lead ink-lead">
                  Счёт, список ошибок и повтор только по ним. Сейчас показывать нечего: вопросов по
                  теме ещё нет.
                </p>
              </div>
            </div>
            <dl className="stats">
              <div>
                <dt>Верно</dt>
                <dd>—</dd>
              </div>
              <div>
                <dt>Ошибки</dt>
                <dd>—</dd>
              </div>
              <div>
                <dt>Всего</dt>
                <dd>—</dd>
              </div>
            </dl>
            <div className="miss">
              <span>Разбор ошибок</span>
              <p>Неверные ответы соберутся списком, каждый со ссылкой на место в конспекте.</p>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
