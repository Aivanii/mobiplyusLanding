import type { AccessoryItem, PartItem, StockLocation } from './types'

type CatalogItem = AccessoryItem | PartItem

function normalize(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim().toLocaleLowerCase('ru').replace(/\s+/g, ' ')
}

function productIdentity(item: CatalogItem): string {
  return JSON.stringify([
    item.name,
    item.brand,
    item.model,
    item.sku,
    item.category,
    item.accessory_type,
    item.color,
    item.material,
    item.size_label || item.size,
    item.power_watts,
    item.compatible_equipment_type_name,
    item.compatible_brand,
    item.compatible_model,
    Number(item.price) || 0,
  ].map(normalize))
}

export function catalogItemKey(item: CatalogItem): string {
  return productIdentity(item)
}

export function groupCatalogItems<T extends CatalogItem>(items: T[]): T[] {
  const groups = new Map<string, { item: T; locations: Map<string, StockLocation> }>()

  items.forEach((item) => {
    const identity = productIdentity(item)
    let group = groups.get(identity)
    if (!group) {
      group = { item, locations: new Map<string, StockLocation>() }
      groups.set(identity, group)
    }

    const filialId = item.filial_id ?? item.branch_id
    const filial = String(item.filial || item.branch || (filialId !== undefined ? 'Филиал ' + filialId : 'Филиал не указан')).trim()
    const address = String(item.address || item.filial_address || '').trim()
    const locationKey = filialId !== undefined
      ? 'id:' + filialId
      : 'name:' + normalize(filial) + '|address:' + normalize(address)
    const stock = Math.max(0, Number(item.stock) || 0)
    const location = group.locations.get(locationKey)

    if (location) {
      location.stock += stock
    } else {
      group.locations.set(locationKey, {
        filial_id: filialId,
        filial,
        address,
        stock,
      })
    }
  })

  return Array.from(groups.values()).map(({ item, locations }) => {
    const stockLocations = Array.from(locations.values()).sort((a, b) => a.filial.localeCompare(b.filial, 'ru'))
    const totalStock = stockLocations.reduce((total, location) => total + location.stock, 0)
    return { ...item, stock: totalStock, stock_locations: stockLocations } as T
  })
}
