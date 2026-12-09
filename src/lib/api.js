const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://service.mobiplyus.ru/publicApi').replace(/\/$/, '')
const ACCESSORIES_PATH = import.meta.env.VITE_ACCESSORIES_API_PATH || '/accessories'

export class ApiError extends Error {
  constructor(message, status = 0, payload = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

async function request(path, { method = 'GET', params, body } = {}) {
  const url = new URL(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value)
    })
  }

  let response
  try {
    response = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'omit',
    })
  } catch {
    throw new ApiError('Не удалось связаться с сервером. Проверьте подключение к интернету.')
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    throw new ApiError('Сервер вернул ответ в неизвестном формате.', response.status)
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiError(payload?.message || 'Не удалось выполнить запрос.', response.status, payload)
  }

  return payload
}

export const api = {
  ping: () => request('/ping'),
  getEquipmentTypes: () => request('/equipmentTypes'),
  getFilials: () => request('/filials'),
  getPriceBrands: (equipmentType) => request('/priceBrands', { params: { equipment_type: equipmentType } }),
  getPriceModels: (equipmentType, brandId) => request('/priceModels', { params: { equipment_type: equipmentType, brand_id: brandId } }),
  getPriceDetails: (modelId) => request('/priceDetails', { params: { model_id: modelId } }),
  checkOrderStatus: (orderNumber, phone) => request('/orderStatus', {
    method: 'POST',
    body: { order_number: String(orderNumber).trim(), phone: String(phone).trim() },
  }),
  createBooking: (payload) => request('/createBooking', { method: 'POST', body: payload }),
  getAccessories: (params = {}) => request(ACCESSORIES_PATH, { params }),
}

export const demoAccessories = [
  { id: 'demo-1', name: 'Кабель USB‑C — USB‑C', brand: 'MobiPlus', category: 'Кабели', price: 690, stock: 7, filial: 'Центральный', address: 'ул. Ленина, 12', color: 'Лаванда' },
  { id: 'demo-2', name: 'Защитное стекло iPhone 15', brand: 'Hoco', category: 'Защита', price: 490, stock: 12, filial: 'Титова 1', address: 'ул. Титова, 1', color: 'Прозрачный' },
  { id: 'demo-3', name: 'Блок питания 20W USB‑C', brand: 'Apple', category: 'Зарядные устройства', price: 2490, stock: 3, filial: 'Мичурина', address: 'ул. Мичурина, 8', color: 'Белый' },
  { id: 'demo-4', name: 'Чехол Soft Touch', brand: 'MobiPlus', category: 'Чехлы', price: 990, stock: 5, filial: 'Центральный', address: 'ул. Ленина, 12', color: 'Графит' },
  { id: 'demo-5', name: 'Наушники Bluetooth', brand: 'Xiaomi', category: 'Наушники', price: 3190, stock: 2, filial: 'Титова 1', address: 'ул. Титова, 1', color: 'Чёрный' },
]
