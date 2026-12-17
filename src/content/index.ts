import type { StudyChapter } from './types'

export type MaterialInfo = {
  id: string
  weekId: string
  title: string
  group?: string
  folded?: boolean
  hasQuiz?: boolean
}

type Entry = {
  info: Omit<MaterialInfo, 'folded'>
  load: () => Promise<StudyChapter>
}

// В главе 3 на виду закон об обществах и Пленум № 10. Остальное свёрнуто, но остаётся в приложении.
const parked = new Set([
  'eve-core',
  'eve-forms',
  'eve-companies',
  'eve-register',
  'gk4',
  'decree1',
  'law150',
])

// Названия здесь нужны меню до загрузки текста. Они совпадают с полями в модулях глав.
const entries: Entry[] = [
  {
    info: { id: 'sale', weekId: 'week-01', title: 'Купля-продажа' },
    load: () => import('./chapter01').then((module) => module.chapter01),
  },
  {
    info: { id: 'buyer', weekId: 'week-01', title: 'Риски покупателя' },
    load: () => import('./buyerRisks').then((module) => module.buyerRisks),
  },
  {
    info: { id: 'supplier', weekId: 'week-01', title: 'Риски поставщика' },
    load: () => import('./supplierRisks').then((module) => module.supplierRisks),
  },
  {
    info: { id: 'lease', weekId: 'week-02', title: 'Аренда' },
    load: () => import('./lease').then((module) => module.lease),
  },
  {
    info: { id: 'plenum', weekId: 'week-02', title: 'Пленум № 12' },
    load: () => import('./plenumLease').then((module) => module.plenumLease),
  },
  {
    info: { id: 'basics', weekId: 'week-02', title: 'Основные положения' },
    load: () => import('./leaseBasics').then((module) => module.leaseBasics),
  },
  {
    info: { id: 'eve-core', weekId: 'week-03', title: 'Пн · каркас', group: 'За 4 вечера' },
    load: () => import('./fourEvenings').then((module) => module.eveningCore),
  },
  {
    info: { id: 'eve-forms', weekId: 'week-03', title: 'Вт · формы', group: 'За 4 вечера' },
    load: () => import('./fourEvenings').then((module) => module.eveningForms),
  },
  {
    info: { id: 'eve-companies', weekId: 'week-03', title: 'Ср · общества', group: 'За 4 вечера' },
    load: () => import('./fourEvenings').then((module) => module.eveningCompanies),
  },
  {
    info: { id: 'eve-register', weekId: 'week-03', title: 'Чт · регистрация', group: 'За 4 вечера' },
    load: () => import('./fourEvenings').then((module) => module.eveningRegister),
  },
  {
    info: { id: 'gk4', weekId: 'week-03', title: 'ГК, глава 4', group: 'Полные документы' },
    load: () => import('./gkChapter4').then((module) => module.gkChapter4),
  },
  {
    info: { id: 'brief-companies', weekId: 'week-03', title: 'Закон кратко', group: 'Кратко' },
    load: () => import('./briefWeek3').then((module) => module.briefCompanies),
  },
  {
    info: { id: 'brief-plenum', weekId: 'week-03', title: 'Пленум кратко', group: 'Кратко' },
    load: () => import('./briefWeek3').then((module) => module.briefPlenum),
  },
  {
    info: { id: 'companies', weekId: 'week-03', title: 'Закон об обществах', group: 'Полные документы' },
    load: () => import('./companiesLaw').then((module) => module.companiesLaw),
  },
  {
    info: { id: 'decree1', weekId: 'week-03', title: 'Декрет № 1', group: 'Полные документы' },
    load: () => import('./decree1').then((module) => module.decree1),
  },
  {
    info: { id: 'law150', weekId: 'week-03', title: 'Закон № 150-З', group: 'Полные документы' },
    load: () => import('./law150').then((module) => module.law150),
  },
  {
    info: { id: 'plenum10', weekId: 'week-03', title: 'Пленум № 10', group: 'Полные документы' },
    load: () => import('./plenumRegistration').then((module) => module.plenumRegistration),
  },
  {
    info: { id: 'contract', weekId: 'week-04', title: 'Договор' },
    load: () => import('./contractGeneral').then((module) => module.contractGeneral),
  },
  {
    info: { id: 'podryad', weekId: 'week-05', title: 'Подряд' },
    load: () => import('./workContract').then((module) => module.workContract),
  },
  {
    info: { id: 'podryad-brief', weekId: 'week-05', title: 'Подряд кратко', hasQuiz: false },
    load: () => import('./workContractBrief').then((module) => module.workContractBrief),
  },
  {
    info: { id: 'podryad-topics', weekId: 'week-05', title: 'Конспект по темам', hasQuiz: false },
    load: () => import('./workContractTopics').then((module) => module.workContractTopics),
  },
]

const materials: MaterialInfo[] = entries.map((entry) => ({
  ...entry.info,
  folded: parked.has(entry.info.id) ? true : undefined,
}))

const loaders = new Map(entries.map((entry) => [entry.info.id, entry.load]))
const ready = new Map<string, StudyChapter>()
const inflight = new Map<string, Promise<StudyChapter>>()

export function materialsFor(weekId: string) {
  return materials.filter((item) => item.weekId === weekId)
}

export function materialGroups(weekId: string, folded = false) {
  const groups: { label?: string; items: MaterialInfo[] }[] = []
  for (const item of materialsFor(weekId)) {
    if (Boolean(item.folded) !== folded) continue
    const last = groups[groups.length - 1]
    if (last && last.label === item.group) last.items.push(item)
    else groups.push({ label: item.group, items: [item] })
  }
  return groups
}

export function defaultMaterial(weekId: string) {
  const list = materialsFor(weekId)
  return list.find((item) => !item.folded) ?? list[0]
}

export function materialFor(weekId: string, materialId?: string) {
  if (!materialId) return defaultMaterial(weekId)
  return materialsFor(weekId).find((item) => item.id === materialId)
}

export function chapterFor(weekId: string) {
  return defaultMaterial(weekId)
}

export function peekMaterial(id: string) {
  return ready.get(id)
}

export function loadMaterial(id: string) {
  const hit = ready.get(id)
  if (hit) return Promise.resolve(hit)
  const current = inflight.get(id)
  if (current) return current

  const load = loaders.get(id)
  if (!load) return Promise.reject(new Error(`Нет материала ${id}`))

  const pending = load()
    .then((chapter) => {
      const info = materials.find((item) => item.id === id)
      if (import.meta.env.DEV && info && (info.title !== chapter.title || info.weekId !== chapter.weekId)) {
        console.warn(`Каталог и модуль расходятся: ${id}`)
      }
      const next = info?.folded ? { ...chapter, folded: true } : chapter
      ready.set(id, next)
      return next
    })
    .finally(() => {
      inflight.delete(id)
    })

  inflight.set(id, pending)
  return pending
}
