export type Theme = 'light' | 'dark'
export type ThemeMode = 'system' | Theme
export interface EquipmentType { id: number; name: string; group?: string }
export interface Filial { id: number; name: string; address?: string; phone?: string; open?: string; close?: string }
export interface PriceBrand { id: number; name: string }
export interface PriceModel { id: number; name: string }
export interface PriceRow { service: string; key: string | number; price: number }
export interface PriceDetails { id?: number; equipment_type?: number; brand: string; model: string; info1?: string; info2?: string; link1?: string; link2?: string; prices: PriceRow[] }
export interface OrderStatus { number: string | number; status: string; equipment_type?: string | number; equipment?: string; filial?: string; created_at?: string }
export interface BookingPayload { name: string; surname: string; phone: string; filial_id: number; equipment_type: number; device_model: string; fault: string; coming_date: string; info: string; website: string; personal_data_consent?: boolean; consent_version?: string }
export interface BookingResult { id: number; status: string; filial: string; coming_date: string }
export interface AccessoryItem { id: number | string; name: string; brand?: string; category?: string; accessory_type?: string; color?: string; material?: string; price: number; stock: number; filial_id?: number; filial?: string; branch?: string; branch_id?: number; address?: string; filial_address?: string }
