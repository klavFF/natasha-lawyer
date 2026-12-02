export type StudySection = {
  id: string
  title: string
  points: string[]
}

export type StudyQuestion = {
  id: string
  prompt: string
  choices: [string, string, string, string]
  answer: 0 | 1 | 2 | 3
  explain: string
  article: string
}

export type QuizPart = {
  id: string
  title: string
  from: number
  to: number
}

export type StudyChapter = {
  id: string
  weekId: string
  title: string
  deck: string
  sourceFile: string
  sourceLabel: string
  group?: string
  quizParts?: QuizPart[]
  sections: StudySection[]
  questions: StudyQuestion[]
}
