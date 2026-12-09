import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

interface StockPhotoGalleryProps {
  images?: string[]
  name: string
  fallback: ReactNode
  className: string
}

export default function StockPhotoGallery({ images, name, fallback, className }: StockPhotoGalleryProps) {
  const validImages = (images || []).filter((url) => typeof url === 'string' && /^https?:\/\//i.test(url))
  const [activeIndex, setActiveIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const touchSwiped = useRef(false)

  const showPrevious = () => setActiveIndex((current) => (current - 1 + validImages.length) % validImages.length)
  const showNext = () => setActiveIndex((current) => (current + 1) % validImages.length)

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
      if (event.key === 'ArrowLeft' && validImages.length > 1) setActiveIndex((current) => (current - 1 + validImages.length) % validImages.length)
      if (event.key === 'ArrowRight' && validImages.length > 1) setActiveIndex((current) => (current + 1) % validImages.length)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, validImages.length])

  const handleTouchStart = (event: TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
    touchSwiped.current = false
  }

  const handleTouchEnd = (event: TouchEvent) => {
    if (touchStartX.current === null || validImages.length < 2) return
    const distance = event.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(distance) > 40) {
      touchSwiped.current = true
      if (distance > 0) showPrevious()
      else showNext()
    }
    touchStartX.current = null
  }

  if (!validImages.length) {
    return <div className={className + ' stock-photo-gallery stock-photo-gallery--empty'}>{fallback}</div>
  }

  return (
    <>
      <div className={className + ' stock-photo-gallery'}>
        <button
          type="button"
          className="stock-photo-main"
          onClick={() => {
            if (touchSwiped.current) {
              touchSwiped.current = false
              return
            }
            setIsOpen(true)
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          aria-label={'Открыть фотографии: ' + name}
        >
          <img src={validImages[activeIndex]} alt={name} loading="lazy" />
        </button>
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
                  onClick={() => setActiveIndex(index)}
                  aria-label={'Фото ' + (index + 1)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {isOpen && (
        <div className="stock-photo-lightbox" role="dialog" aria-modal="true" aria-label={'Фотографии: ' + name} onClick={() => setIsOpen(false)}>
          <button type="button" className="stock-photo-close" onClick={() => setIsOpen(false)} aria-label="Закрыть фотографии">
            <X size={23} />
          </button>
          {validImages.length > 1 && (
            <button type="button" className="stock-photo-lightbox-arrow stock-photo-lightbox-arrow--left" onClick={(event) => { event.stopPropagation(); showPrevious() }} aria-label="Предыдущая фотография">
              <ChevronLeft size={28} />
            </button>
          )}
          <div className="stock-photo-lightbox-content" onClick={(event) => event.stopPropagation()} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
            <img src={validImages[activeIndex]} alt={name} />
            <span>{name}</span>
            {validImages.length > 1 && <small>{activeIndex + 1} из {validImages.length}</small>}
          </div>
          {validImages.length > 1 && (
            <button type="button" className="stock-photo-lightbox-arrow stock-photo-lightbox-arrow--right" onClick={(event) => { event.stopPropagation(); showNext() }} aria-label="Следующая фотография">
              <ChevronRight size={28} />
            </button>
          )}
        </div>
      )}
    </>
  )
}
