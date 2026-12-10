import type { AccessoryItem, BookingPayload, BookingResult, CatalogPage, EquipmentType, Filial, OrderStatus, PartItem, PopularModel, PriceBrand, PriceDetails, PriceModel } from './types'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://service.mobiplyus.ru/publicApi').replace(/\/$/, '')
const ACCESSORIES_PATH = import.meta.env.VITE_ACCESSORIES_API_PATH || '/accessories'

interface RequestOptions {
  method?: 'GET' | 'POST'
  params?: Record<string, string | number | boolean | null | undefined>
  body?: unknown
}

interface CatalogParams {
  [key: string]: string | number | boolean | null | undefined
  filial_id?: number
  q?: string
  limit?: number
  offset?: number
}

export class ApiError extends Error {
  readonly status: number
  readonly payload: unknown

  constructor(message: string, status = 0, payload: unknown = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

async function request<TResponse>(path: string, { method = 'GET', params, body }: RequestOptions = {}): Promise<TResponse> {
  const url = new URL(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
    })
  }

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'omit',
    })
  } catch {
    throw new ApiError('Не удалось связаться с сервером. Проверьте подключение к интернету.')
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new ApiError('Сервер вернул ответ в неизвестном формате.', response.status)
  }

  const result = payload as { success?: boolean; message?: string } | null
  if (!response.ok || result?.success === false) {
    throw new ApiError(result?.message || 'Не удалось выполнить запрос.', response.status, payload)
  }
  return payload as TResponse
}

export const api = {
  ping: () => request<{ success: boolean; service?: string; version?: string }>('/ping'),
  getEquipmentTypes: () => request<{ success: boolean; items: EquipmentType[] }>('/equipmentTypes'),
  getFilials: () => request<{ success: boolean; items: Filial[] }>('/filials'),
  getPopularModels: () => request<{ success: boolean; items: PopularModel[] }>('/popularModels'),
  getPriceBrands: (equipmentType: string | number) => request<{ success: boolean; items: PriceBrand[] }>('/priceBrands', { params: { equipment_type: equipmentType } }),
  getPriceModels: (equipmentType: string | number, brandId: string | number, params: { q?: string; limit?: number; offset?: number } = {}) => request<CatalogPage<PriceModel>>('/priceModels', { params: { equipment_type: equipmentType, brand_id: brandId, ...params } }),
  getPriceDetails: (modelId: string | number) => request<{ success: boolean; item: PriceDetails }>('/priceDetails', { params: { model_id: modelId } }),
  checkOrderStatus: (orderNumber: string, phone: string) => request<{ success: boolean; order: OrderStatus }>('/orderStatus', {
    method: 'POST',
    body: { order_number: orderNumber.trim(), phone: phone.trim() },
  }),
  createBooking: (payload: BookingPayload) => request<{ success: boolean; booking: BookingResult }>('/createBooking', { method: 'POST', body: payload }),
  getAccessories: (params: CatalogParams = {}) => request<CatalogPage<AccessoryItem> & { demo?: boolean }>(ACCESSORIES_PATH, { params }),
  getParts: (params: CatalogParams = {}) => request<CatalogPage<PartItem>>('/catalogParts', { params }),
}

export const demoAccessories: AccessoryItem[] = [
  { id: 'demo-1', name: 'Кабель USB‑C — USB‑C', brand: 'mobi+', category: 'Кабели', price: 690, stock: 7, filial: 'Центральный', address: 'ул. Ленина, 12', color: 'Лаванда' },
  { id: 'demo-2', name: 'Защитное стекло iPhone 15', brand: 'Hoco', category: 'Защита', price: 490, stock: 12, filial: 'Титова 1', address: 'ул. Титова, 1', color: 'Прозрачный' },
  { id: 'demo-3', name: 'Блок питания 20W USB‑C', brand: 'Apple', category: 'Зарядные устройства', price: 2490, stock: 3, filial: 'Мичурина', address: 'ул. Мичурина, 8', color: 'Белый' },
  { id: 'demo-4', name: 'Чехол Soft Touch', brand: 'mobi+', category: 'Чехлы', price: 990, stock: 5, filial: 'Центральный', address: 'ул. Ленина, 12', color: 'Графит' },
  { id: 'demo-5', name: 'Наушники Bluetooth', brand: 'Xiaomi', category: 'Наушники', price: 3190, stock: 2, filial: 'Титова 1', address: 'ул. Титова, 1', color: 'Чёрный' },
]
