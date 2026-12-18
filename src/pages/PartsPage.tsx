import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin, PackageSearch, Search, Wrench } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Filial, PartItem } from '../lib/types'
import { api } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import { filterPublicFilials } from '../lib/publicData'
import { CustomSelect, FormError, PageIntro } from '../components/SiteShell'
import StockPhotoGallery from '../components/StockPhotoGallery'
import StockProductModal from '../components/StockProductModal'
import { catalogItemKey, groupCatalogItems } from '../lib/stock'

const PAGE_SIZE = 24


interface PartCardProps { item: PartItem; index: number }

function PartCard({ item, index }: PartCardProps) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const openDetails = () => setDetailsOpen(true)

  return (
    <>
      <motion.article
        className="stock-card stock-card--interactive"
        key={String(item.filial_id) + ':' + String(item.id)}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -3 }}
        whileTap={{ scale: .995 }}
        transition={{ duration: .28, delay: Math.min(index * .025, .2) }}
        role="group"
        tabIndex={0}
        aria-label={'Открыть карточку запчасти: ' + item.name}
        onClick={openDetails}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openDetails()
          }
        }}
      >
        <StockPhotoGallery
          className={'stock-product-art stock-product-art--' + (index % 4)}
          images={item.images}
          name={item.name}
          fallback={<div className="stock-product-icon"><Wrench size={34} strokeWidth={1.35} /></div>}
        />
        <div className="stock-card-body">
          <div className="stock-card-brand"><span>Запчасть</span></div>
          <h3>{item.name}</h3>
          <div className="stock-card-price-row">
            <b>{money(item.price)}</b>
            <span className="stock-available"><i />В наличии: {item.stock}</span>
          </div>
          <div className="stock-card-branch">
            <MapPin size={16} />
            {item.stock_locations?.length ? (
              <span className="stock-card-branch-locations">
                {item.stock_locations.slice(0, 2).map((location) => (
                  <span className="stock-card-branch-location" key={String(location.filial_id ?? location.filial)}>
                    <b>{location.filial} · {location.stock} шт.</b>
                    {location.address && <small>{location.address}</small>}
                  </span>
                ))}
                {item.stock_locations.length > 2 && <small className="stock-card-branch-more">… ещё {item.stock_locations.length - 2}</small>}
              </span>
            ) : (
              <span><b>{item.filial || 'Филиал не указан'}</b><small>{item.address || 'Уточняйте адрес у сотрудников'}</small></span>
            )}
          </div>
        </div>
      </motion.article>
      {detailsOpen && <StockProductModal item={item} onClose={() => setDetailsOpen(false)} />}
    </>
  )
}

export default function PartsPage() {
  const [branches, setBranches] = useState<Filial[]>([])
  const [items, setItems] = useState<PartItem[]>([])
  const [branch, setBranch] = useState('all')
  const [search, setSearch] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState('')
  const loadMoreTrigger = useRef<HTMLDivElement | null>(null)
  const loadingMoreLock = useRef(false)

  useEffect(() => {
    let alive = true
    api.getFilials()
      .then((result) => {
        if (alive) setBranches(filterPublicFilials(result.items || []))
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setActiveSearch(search.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    setItems([])
    setOffset(0)
    setHasMore(false)

    api.getParts({
      limit: PAGE_SIZE,
      offset: 0,
      filial_id: branch === 'all' ? undefined : Number(branch),
      q: activeSearch || undefined,
    }).then((result) => {
      if (!alive) return
      setItems(result.items || [])
      setOffset(result.next_offset ?? (result.items || []).length)
      setHasMore(Boolean(result.has_more))
    }).catch((requestError) => {
      if (alive) setError(getErrorMessage(requestError, 'Не удалось загрузить каталог запчастей.'))
    }).finally(() => {
      if (alive) setLoading(false)
    })

    return () => { alive = false }
  }, [branch, activeSearch])

  const loadMore = async () => {
    if (loadingMoreLock.current || loadingMore || !hasMore) return
    loadingMoreLock.current = true
    setLoadingMore(true)
    setError('')
    try {
      const result = await api.getParts({
        limit: PAGE_SIZE,
        offset,
        filial_id: branch === 'all' ? undefined : Number(branch),
        q: activeSearch || undefined,
      })
      const nextItems = result.items || []
      setItems((current) => {
        const knownIds = new Set(current.map((item) => String(item.filial_id) + ':' + String(item.id)))
        return current.concat(nextItems.filter((item) => !knownIds.has(String(item.filial_id) + ':' + String(item.id))))
      })
      setOffset(result.next_offset ?? (offset + nextItems.length))
      setHasMore(Boolean(result.has_more))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось загрузить следующую страницу каталога.'))
    } finally {
      loadingMoreLock.current = false
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    const target = loadMoreTrigger.current
    if (!target || !hasMore || loading || loadingMore || error) return
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void loadMore()
    }, { rootMargin: '420px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasMore, loading, loadingMore, error, offset, branch, activeSearch])

  const availableBranches = useMemo(() => filterPublicFilials(branches), [branches])
  const visibleItems = useMemo(() => branch === 'all' ? groupCatalogItems(items) : items, [items, branch])

  return (
    <div className="inner-page page-container parts-page">
      <PageIntro
        title="Запчасти"
        description="Запчасти, подготовленные к продаже в филиалах. Выберите нужную деталь и уточните наличие перед поездкой."
      />

      <section className="parts-intro-card">
        <div>
          <h2>Подбор и продажа запчастей</h2>
          <p>Показываем складские остатки и стоимость из сервиса. Для проверки совместимости с вашей моделью устройства можно оставить заявку.</p>
        </div>
        <Link to="/booking" className="button button-primary">
          Оставить заявку <ArrowUpRight size={18} />
        </Link>
      </section>

      <section className="parts-catalog">
        <div className="stock-toolbar">
          <div className="stock-toolbar-title">
            <h2>Каталог запчастей</h2>
            <span className="parts-catalog-count">{items.length ? 'Показано: ' + visibleItems.length : 'Актуальные остатки'}</span>
          </div>
          <div className="stock-controls">
            <label className="stock-search">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Название запчасти" />
            </label>
            <div className="stock-branch-select">
              <CustomSelect value={branch} onChange={setBranch} leading={<MapPin size={15} />} options={[{ value: "all", label: "Все филиалы" }, ...availableBranches.map((item) => ({ value: String(item.id), label: item.name }))]} />
            </div>
          </div>
        </div>

        {error && <FormError>{error}</FormError>}

        {loading ? (
          <div className="stock-loading"><div /><span>Загружаем запчасти</span></div>
        ) : visibleItems.length ? (
          <>
            <div className="stock-grid">
              {visibleItems.map((item, index) => (
                <PartCard key={catalogItemKey(item)} item={item} index={index} />
              ))}
            </div>
            {hasMore && <div ref={loadMoreTrigger} className="catalog-scroll-trigger" aria-live="polite">{loadingMore && <span>Загружаем ещё запчасти…</span>}</div>}
          </>
        ) : (
          <div className="stock-empty-state">
            <div className="stock-empty-art"><PackageSearch size={32} /></div>
            <h3>{error ? 'Не удалось загрузить каталог' : 'Подходящих запчастей пока нет'}</h3>
            <p>{activeSearch ? 'Попробуйте изменить поисковый запрос или выбрать другой филиал.' : 'Сейчас нет запчастей, подготовленных к продаже, с доступным остатком.'}</p>
            <Link to="/booking" className="button button-primary">Уточнить наличие <ArrowUpRight size={16} /></Link>
          </div>
        )}
      </section>

      <p className="stock-bottom-note">Остатки меняются в течение дня. Перед поездкой рекомендуем уточнить наличие детали у сотрудников.</p>

    </div>
  )
}
