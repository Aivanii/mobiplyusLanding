import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react'

interface StockPhotoGalleryProps {
  images?: string[]
  name: string
  fallback: ReactNode
  className: string
}

export default function StockPhotoGallery({ images, name, fallback, className }: StockPhotoGalleryProps) {
  const validImages = useMemo(
    () => (images || []).filter((url) => typeof url === 'string' && /^https?:\/\//i.test(url)),
    [images],
  )
  const [activeIndex, setActiveIndex] = useState(0)
  const [loadedUrl, setLoadedUrl] = useState('')
  const [failedUrls, setFailedUrls] = useState<string[]>([])
  const activeUrl = validImages[activeIndex]
  const activeFailed = Boolean(activeUrl && failedUrls.includes(activeUrl))
  const activeLoaded = Boolean(activeUrl && loadedUrl === activeUrl)

  useEffect(() => {
    setActiveIndex(0)
    setLoadedUrl('')
    setFailedUrls([])
  }, [validImages.join('|')])

  const showPrevious = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    setActiveIndex((current) => (current - 1 + validImages.length) % validImages.length)
  }

  const showNext = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    setActiveIndex((current) => (current + 1) % validImages.length)
  }

  const chooseImage = (event: MouseEvent<HTMLButtonElement>, index: number) => {
    event.stopPropagation()
    setActiveIndex(index)
  }

  if (!validImages.length) {
    return <div className={className + ' stock-photo-gallery stock-photo-gallery--empty'}>{fallback}</div>
  }

  return (
    <div className={className + ' stock-photo-gallery'} aria-label={'Фотографии товара: ' + name}>
      <div className="stock-photo-stage">
        {activeUrl && !activeFailed ? (
          <>
            <img
              key={activeUrl}
              src={activeUrl}
              alt={name}
              loading="lazy"
              decoding="async"
              className={activeLoaded ? 'is-loaded' : 'is-loading'}
              onLoad={() => setLoadedUrl(activeUrl)}
              onError={() => {
                setFailedUrls((current) => current.includes(activeUrl) ? current : current.concat(activeUrl))
                setLoadedUrl((current) => current === activeUrl ? '' : current)
              }}
            />
            {!activeLoaded && (
              <div className="stock-photo-loading-state" aria-label="Загружаем фотографию">
                <span className="stock-photo-loading-shimmer" />
              </div>
            )}
          </>
        ) : activeFailed ? (
          <div className="stock-photo-unavailable">
            <ImageOff size={28} />
            <span>Фото недоступно</span>
          </div>
        ) : fallback}
      </div>

      {validImages.length > 1 && (
        <>
          <button type="button" className="stock-photo-arrow stock-photo-arrow--left" onClick={showPrevious} aria-label="Предыдущая фотография">
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="stock-photo-arrow stock-photo-arrow--right" onClick={showNext} aria-label="Следующая фотография">
            <ChevronRight size={18} />
          </button>
          <span className="stock-photo-counter">{activeIndex + 1} / {validImages.length}</span>
          <div className="stock-photo-dots" aria-label="Фотографии товара">
            {validImages.map((url, index) => (
              <button
                key={url + index}
                type="button"
                className={index === activeIndex ? 'is-active' : ''}
                onClick={(event) => chooseImage(event, index)}
                aria-label={'Фото ' + (index + 1)}
                aria-current={index === activeIndex ? 'true' : undefined}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
