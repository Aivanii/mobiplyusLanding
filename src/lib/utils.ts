export const money = (value: number | string | null | undefined): string => new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
}).format(Number(value) || 0)

export const getBrandInitial = (name = ''): string => {
  const normalized = name.toLowerCase()
  if (normalized.includes('apple')) return ''
  if (normalized.includes('samsung')) return 'S'
  if (normalized.includes('xiaomi')) return 'mi'
  if (normalized.includes('huawei')) return 'H'
  if (normalized.includes('honor')) return 'HONOR'
  if (normalized.includes('realme')) return 'R'
  if (normalized.includes('google')) return 'G'
  if (normalized.includes('motorola')) return 'M'
  return name.slice(0, 2).toUpperCase()
}

export const formatDate = (value?: string | null): string => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

export const getErrorMessage = (error: unknown, fallback: string): string => {
  return error instanceof Error && error.message ? error.message : fallback
}
