import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, ImageOff, MapPin, X } from 'lucide-react'
import type { AccessoryItem, PartItem } from '../lib/types'
import { money } from '../lib/utils'

type CatalogProduct = AccessoryItem | PartItem

interface StockProductModalProps {
  item: CatalogProduct
  onClose: () => void
}

function cleanValue(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

export default function StockProductModal({ item, onClose }: StockProductModalProps) {
  const images = useMemo(
    () => (item.images || []).filter((url) => typeof url === 'string' && /^https?:\/\//i.test(url)),
    [item.images],
  )
  const [activeIndex, setActiveIndex] = useState(0)
  const [loadedUrl, setLoadedUrl] = useState('')
  const [failedUrls, setFailedUrls] = useState<string[]>([])
  const [isClosing, setIsClosing] = useState(false)
  const closeTimer = useRef<number | null>(null)
  const closingStarted = useRef(false)
  const requestClose = useCallback(() => {
    if (closingStarted.current) return
    closingStarted.current = true
    setIsClosing(true)
    closeTimer.current = window.setTimeout(onClose, 190)
  }, [onClose])
  const activeUrl = images[activeIndex]
  const activeFailed = Boolean(activeUrl && failedUrls.includes(activeUrl))
  const activeLoaded = Boolean(activeUrl && loadedUrl === activeUrl)
  const branchName = cleanValue(item.filial || item.branch)
  const branchAddress = cleanValue(item.address || item.filial_address)
  const stockValue = Number(item.stock)
  const stockLocations = item.stock_locations || []
  const compatible = [
    cleanValue(item.compatible_equipment_type_name),
    cleanValue(item.compatible_brand),
    cleanValue(item.compatible_model),
  ].filter(Boolean).join(' · ')
  const sizeValue = cleanValue(item.size_label || (typeof item.size === 'string' ? item.size : item.size ? String(item.size) : ''))
  const detailRows: Array<[string, string]> = [
    ['Раздел', cleanValue(item.category)],
    ['Тип', cleanValue(item.accessory_type)],
    ['Бренд', cleanValue(item.brand)],
    ['Модель / обозначение', cleanValue(item.model)],
    ['Цвет', cleanValue(item.color)],
    ['Материал', cleanValue(item.material)],
    ['Размер', sizeValue],
    ['Мощность', item.power_watts ? item.power_watts + ' Вт' : ''],
    ['Артикул', cleanValue(item.sku)],
    ['Совместимость', compatible],
  ]
  const details = detailRows.filter((entry): entry is [string, string] => Boolean(entry[1]))
  const customAttributes = item.custom_attributes || []

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') requestClose()
      if (event.key === 'ArrowLeft' && images.length > 1) {
        setActiveIndex((current) => (current - 1 + images.length) % images.length)
      }
      if (event.key === 'ArrowRight' && images.length > 1) {
        setActiveIndex((current) => (current + 1) % images.length)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [images.length, requestClose])

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
  }, [])

  useEffect(() => {
    setActiveIndex(0)
    setLoadedUrl('')
    setFailedUrls([])
  }, [images.join('|')])

  const showPrevious = () => setActiveIndex((current) => (current - 1 + images.length) % images.length)
  const showNext = () => setActiveIndex((current) => (current + 1) % images.length)

  return createPortal(
    <div className={isClosing ? "stock-product-modal is-closing" : "stock-product-modal"} role="presentation" onMouseDown={requestClose}>
      <section
        className="stock-product-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-product-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="stock-product-modal__header">
          <div className="stock-product-modal__heading">
            <span>{cleanValue(item.brand) || cleanValue(item.category) || 'Карточка товара'}</span>
            <h2 id="stock-product-modal-title">{item.name}</h2>
          </div>
          <button type="button" className="stock-product-modal__close" onClick={requestClose} aria-label="Закрыть карточку товара">
            <X size={22} />
          </button>
        </header>

        <div className="stock-product-modal__gallery">
          <div className="stock-product-modal__viewer">
            {activeUrl && !activeFailed ? (
              <>
                <img
                  key={activeUrl}
                  src={activeUrl}
                  alt={item.name}
                  className={activeLoaded ? 'is-loaded' : 'is-loading'}
                  loading="eager"
                  decoding="async"
                  onLoad={() => setLoadedUrl(activeUrl)}
                  onError={() => {
                    setFailedUrls((current) => current.includes(activeUrl) ? current : current.concat(activeUrl))
                    setLoadedUrl((current) => current === activeUrl ? '' : current)
                  }}
                />
                {!activeLoaded && (
                  <div className="stock-product-modal__image-loading">
                    <span />
                    <small>Загружаем фотографию</small>
                  </div>
                )}
              </>
            ) : (
              <div className="stock-product-modal__image-empty">
                <ImageOff size={34} />
                <span>{activeFailed ? 'Эта фотография недоступна' : 'Фотографии пока не добавлены'}</span>
              </div>
            )}
            {images.length > 1 && (
              <>
                <button type="button" className="stock-product-modal__arrow stock-product-modal__arrow--left" onClick={showPrevious} aria-label="Предыдущая фотография">
                  <ChevronLeft size={24} />
                </button>
                <button type="button" className="stock-product-modal__arrow stock-product-modal__arrow--right" onClick={showNext} aria-label="Следующая фотография">
                  <ChevronRight size={24} />
                </button>
                <span className="stock-product-modal__counter">{activeIndex + 1} / {images.length}</span>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="stock-product-modal__thumbnails" aria-label="Все фотографии товара">
              {images.map((url, index) => (
                <button
                  key={url + index}
                  type="button"
                  className={index === activeIndex ? 'is-active' : ''}
                  onClick={() => setActiveIndex(index)}
                  aria-label={'Открыть фотографию ' + (index + 1)}
                >
                  <img src={url} alt="" loading="lazy" />
                  {failedUrls.includes(url) && <span className="stock-product-modal__thumbnail-error"><ImageOff size={14} /></span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="stock-product-modal__information">
          <div className="stock-product-modal__summary">
            <div className="stock-product-modal__price">
              <small>Розничная цена</small>
              <strong>{money(item.price)}</strong>
            </div>
            <div className="stock-product-modal__stock">
              <small>Наличие</small>
              <strong className={stockValue > 0 ? 'is-available' : 'is-empty'}>
                {stockValue > 0 ? 'В наличии: ' + stockValue : 'Нет в наличии'}
              </strong>
            </div>
            {!stockLocations.length && branchName && (
              <div className="stock-product-modal__branch">
                <small>Филиал</small>
                <strong><MapPin size={15} />{branchName}</strong>
                {branchAddress && <span>{branchAddress}</span>}
              </div>
            )}
          </div>

          {stockLocations.length > 0 && (
            <section className="stock-product-modal__locations">
              <h3>Наличие по филиалам</h3>
              <div className="stock-product-modal__locations-list">
                {stockLocations.map((location, index) => (
                  <div className="stock-product-modal__location-row" key={String(location.filial_id ?? location.filial) + ':' + index}>
                    <div className="stock-product-modal__location-copy">
                      <strong><MapPin size={15} />{location.filial}</strong>
                      <span>{location.address || 'Адрес не указан'}</span>
                    </div>
                    <b className="stock-product-modal__location-quantity">{location.stock} шт.</b>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(details.length > 0 || customAttributes.length > 0) && (
            <section className="stock-product-modal__specifications">
              <h3>Характеристики номенклатуры</h3>
              <dl className="stock-product-modal__spec-list">
                {details.map(([label, value]) => (
                  <div className="stock-product-modal__spec-row" key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
                {customAttributes.map((attribute, index) => (
                  <div className="stock-product-modal__spec-row" key={attribute.name + index}>
                    <dt>{attribute.name}</dt>
                    <dd>{attribute.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {cleanValue(item.description) && (
            <section className="stock-product-modal__description">
              <h3>Описание</h3>
              <p>{item.description}</p>
            </section>
          )}
        </div>
      </section>
    </div>,
    document.body,
  )
}
