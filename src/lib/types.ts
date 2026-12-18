export type Theme = 'light' | 'dark'
export type ThemeMode = 'system' | Theme
export interface EquipmentType { id: number; name: string; group?: string }
export interface Filial { id: number; name: string; address?: string; phone?: string; open?: string; close?: string }
export interface PriceBrand { id: number; name: string; logo_url?: string | null }
export interface PriceModel { id: number; name: string; image_url?: string | null; image_thumb_url?: string | null; image_preview_url?: string | null }
export interface PopularModel { id: number | string; brand: string; model: string; description: string; badge?: string; equipment_type?: number; image_url?: string | null; position?: number }
export interface PriceRow { service: string; key: string | number; price: number }
export interface PriceDetails { id?: number; equipment_type?: number; brand: string; model: string; image_url?: string | null; image_thumb_url?: string | null; image_preview_url?: string | null; info1?: string; info2?: string; link1?: string; link2?: string; prices: PriceRow[] }
export interface OrderStatus {
  number: string | number
  status: string
  equipment_type?: string | number
  equipment?: string
  filial?: string
  current_filial?: string
  starting_filial?: string
  moving_to?: string
  created_at?: string
  prepayment?: number
  estimated_cost?: number
  issued?: boolean
  issued_at?: string
  final_amount?: number | null
}
export interface BookingPayload { name: string; surname: string; phone: string; filial_id: number; equipment_type: number; device_model: string; fault: string; coming_date: string; info: string; website: string; personal_data_consent?: boolean; consent_version?: string; price_brand_id?: number; price_model_id?: number; analytics_visitor_id?: string; analytics_session_id?: string }
export interface BookingResult { id: number; status: string; filial: string; coming_date: string }
export interface CatalogPage<T> {
  success: boolean
  items: T[]
  count: number
  has_more?: boolean
  next_offset?: number
  demo?: boolean
}
export interface StockLocation {
  filial_id?: number
  filial: string
  address?: string
  stock: number
}
export interface CatalogNomenclature {
  stock_locations?: StockLocation[]
  model?: string
  sku?: string
  description?: string
  custom_attributes?: Array<{ name: string; value: string }>
  size?: number | string | null
  size_label?: string
  power_watts?: number | null
  compatible_equipment_type?: number
  compatible_equipment_type_name?: string
  compatible_brand?: string
  compatible_model?: string
}
export interface AccessoryItem extends CatalogNomenclature {
  id: number | string
  name: string
  brand?: string
  category?: string
  accessory_type?: string
  color?: string
  material?: string
  price: number
  stock: number
  filial_id?: number
  filial?: string
  branch?: string
  branch_id?: number
  address?: string
  filial_address?: string
  images?: string[]
}
export interface PartItem extends CatalogNomenclature {
  id: number
  name: string
  brand?: string
  category?: string
  accessory_type?: string
  color?: string
  material?: string
  price: number
  stock: number
  filial_id: number
  filial: string
  branch?: string
  branch_id?: number
  address?: string
  filial_address?: string
  images?: string[]
}
