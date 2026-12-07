import { briefCompanies, briefPlenum } from './briefWeek3'
import { buyerRisks } from './buyerRisks'
import { chapter01 } from './chapter01'
import { contractGeneral } from './contractGeneral'
import { companiesLaw } from './companiesLaw'
import { decree1 } from './decree1'
import { eveningCompanies, eveningCore, eveningForms, eveningRegister } from './fourEvenings'
import { gkChapter4 } from './gkChapter4'
import { law150 } from './law150'
import { lease } from './lease'
import { leaseBasics } from './leaseBasics'
import { plenumLease } from './plenumLease'
import { plenumRegistration } from './plenumRegistration'
import { supplierRisks } from './supplierRisks'
import type { StudyChapter } from './types'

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

const chapters: StudyChapter[] = [
  chapter01,
  buyerRisks,
  supplierRisks,
  lease,
  plenumLease,
  leaseBasics,
  eveningCore,
  eveningForms,
  eveningCompanies,
  eveningRegister,
  gkChapter4,
  briefCompanies,
  briefPlenum,
  companiesLaw,
  decree1,
  law150,
  plenumRegistration,
  contractGeneral,
].map((item) => (parked.has(item.id) ? { ...item, folded: true } : item))

export function materialsFor(weekId: string) {
  return chapters.filter((item) => item.weekId === weekId)
}

export function materialGroups(weekId: string, folded = false) {
  const groups: { label?: string; items: StudyChapter[] }[] = []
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
