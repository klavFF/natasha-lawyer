import { buyerRisks } from './buyerRisks'
import { chapter01 } from './chapter01'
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
  companiesLaw,
  decree1,
  law150,
  plenumRegistration,
]

export function materialsFor(weekId: string) {
  return chapters.filter((item) => item.weekId === weekId)
}

export function materialGroups(weekId: string) {
  const groups: { label?: string; items: StudyChapter[] }[] = []
  for (const item of materialsFor(weekId)) {
    const last = groups[groups.length - 1]
    if (last && last.label === item.group) last.items.push(item)
    else groups.push({ label: item.group, items: [item] })
  }
  return groups
}

export function materialFor(weekId: string, materialId?: string) {
  const list = materialsFor(weekId)
  if (!materialId) return list[0]
  return list.find((item) => item.id === materialId)
}

export function chapterFor(weekId: string) {
  return materialsFor(weekId)[0]
}
