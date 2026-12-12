import type { AccessoryItem, EquipmentType, Filial } from './types'

const hiddenBranchNames = new Set([
  'новый филиал',
  'новый',
  'цех - продажи',
  'цех продажи',
  'продажи',
  'мега',
  'цех - мичурина',
  'цех мичурина',
  'мичурина',
  'горский',
  'маркса',
  'титова',
])

const normalizeName = (value: unknown) =>
  String(value || '').toLocaleLowerCase('ru').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim()

export function isHiddenPublicFilial(name: unknown): boolean {
  const normalized = normalizeName(name)
  return hiddenBranchNames.has(normalized)
    || /^цех\s*-?\s*(продажи|мичурина)$/.test(normalized)
}

export function filterPublicFilials<T extends Filial>(filials: T[]): T[] {
  return filials.filter((filial) => !isHiddenPublicFilial(filial.name))
}

export function cleanEquipmentTypeName(name: unknown): string {
  return String(name || '').replace(/^\s*\d+\s*(?:[.)\-–—:]\s*|\s+)/, '').trim()
}

export function normalizeEquipmentTypes(items: EquipmentType[]): EquipmentType[] {
  return items
    .map((item) => ({ ...item, name: cleanEquipmentTypeName(item.name) }))
    .filter((item) => item.name && !/^\d+$/.test(item.name))
}

function cleanCategoryName(value: unknown): string {
  return String(value || '').replace(/^\s*\d+\s*(?:[.)\-–—:]\s*|\s+)/, '').trim()
}

export function getAccessoryCategory(item: AccessoryItem): string {
  const candidates = [item.category, item.accessory_type]
    .map(cleanCategoryName)
    .filter((name) => name && !/^\d+$/.test(name))

  return candidates[0] || 'Другое'
}
