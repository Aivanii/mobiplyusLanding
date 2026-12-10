import { getBrandInitial } from '../lib/utils'

const tones = ['violet', 'mint', 'amber', 'rose', 'blue']
const assets = [
  { key: 'google pixel', file: 'google.svg' },
  { key: 'apple', file: 'apple.svg' },
  { key: 'samsung', file: 'samsung.svg' },
  { key: 'xiaomi', file: 'xiaomi.svg' },
  { key: 'huawei', file: 'huawei.svg' },
  { key: 'honor', file: 'honor.svg' },
  { key: 'realme', file: 'realme.svg' },
  { key: 'google', file: 'google.svg' },
  { key: 'oppo', file: 'oppo.svg' },
  { key: 'vivo', file: 'vivo.svg' },
  { key: 'oneplus', file: 'oneplus.svg' },
  { key: 'motorola', file: 'motorola.svg' },
  { key: 'nokia', file: 'nokia.svg' },
  { key: 'sony', file: 'sony.svg' },
  { key: 'asus', file: 'asus.svg' },
  { key: 'lenovo', file: 'lenovo.svg' },
  { key: 'lg', file: 'lg.svg' },
  { key: 'meizu', file: 'meizu.svg' },
  { key: 'panasonic', file: 'panasonic.svg' },
  { key: 'sharp', file: 'sharp.svg' },
]

interface BrandMarkProps { name: string; index?: number; large?: boolean; logoUrl?: string | null }

export default function BrandMark({ name, index = 0, large = false, logoUrl }: BrandMarkProps) {
  const tone = tones[index % tones.length]
  const normalized = String(name || '').toLowerCase().trim()
  const asset = assets.find(({ key }) => normalized.includes(key))
  return (
    <div className={`brand-mark brand-mark--${tone} ${large ? 'brand-mark--large' : ''}`} aria-label={name}>
      {logoUrl ? <img src={logoUrl} alt={`${name} logo`} loading="lazy" decoding="async" /> : asset ? <img src={`${import.meta.env.BASE_URL}brands/${asset.file}`} alt={`${name} logo`} /> : <span>{getBrandInitial(name)}</span>}
    </div>
  )
}
