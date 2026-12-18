import { useEffect, useMemo, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { AccessoryItem, Filial } from '../lib/types'
import { motion } from 'framer-motion'
import { ArrowUpRight, BatteryCharging, Cable, CircleAlert, Headphones, MapPin, Search, Shield, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, demoAccessories } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import { CustomSelect, FormError, PageIntro } from '../components/SiteShell'
import StockPhotoGallery from '../components/StockPhotoGallery'
import StockProductModal from '../components/StockProductModal'
import { filterPublicFilials, getAccessoryCategory, isHiddenPublicFilial } from '../lib/publicData'
import { catalogItemKey, groupCatalogItems } from '../lib/stock'

const PAGE_SIZE = 24
const icons: Record<string, LucideIcon> = { 'Кабели': Cable, 'Зарядные устройства': BatteryCharging, 'Защита': Shield, 'Наушники': Headphones, 'Чехлы': ShoppingBag }
const demoMode = import.meta.env.VITE_DEMO_DATA === 'true'

interface StockCardProps { item: AccessoryItem; index: number }

function StockCard({ item, index }: StockCardProps) {
  const Icon = icons[getAccessoryCategory(item)] || ShoppingBag
  const [detailsOpen, setDetailsOpen] = useState(false)
  const openDetails = () => setDetailsOpen(true)
  return (
    <>
    <motion.article
      className="stock-card stock-card--interactive"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: .995 }}
      transition={{ duration: .28, delay: Math.min(index * .025, .2) }}
      role="group"
      tabIndex={0}
      aria-label={'Открыть карточку товара: ' + item.name}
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
        fallback={<div className="stock-product-icon"><Icon size={34} strokeWidth={1.35} /></div>}
      />
      <div className="stock-card-body">
        <div className="stock-card-brand">{item.brand && <span>{item.brand}</span>}{item.brand && item.color && <span className="stock-card-separator">•</span>}{item.color && <span>{item.color}</span>}</div>
        <h3>{item.name}</h3>
        <div className="stock-card-price-row">
          <b>{money(item.price)}</b>
          <span className={Number(item.stock) > 0 ? 'stock-available' : 'stock-empty'}><i />{Number(item.stock) > 0 ? 'В наличии: ' + item.stock : 'Нет в наличии'}</span>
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
            <span><b>{item.filial || item.branch || 'Филиал не указан'}</b><small>{item.address || item.filial_address || 'Уточняйте адрес у сотрудников'}</small></span>
          )}
        </div>
      </div>
    </motion.article>
    {detailsOpen && <StockProductModal item={item} onClose={() => setDetailsOpen(false)} />}
    </>
  )
}

export default function AccessoriesPage() {
  const [items, setItems] = useState<AccessoryItem[]>([])
  const [branches, setBranches] = useState<Filial[]>([])
  const [branch, setBranch] = useState('all')
  const [category, setCategory] = useState('Все')
  const [search, setSearch] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [filtering, setFiltering] = useState(false)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [demo, setDemo] = useState(false)
  const [apiError, setApiError] = useState('')
  const loadMoreTrigger = useRef<HTMLDivElement | null>(null)
  const loadingMoreLock = useRef(false)
  const filterTimer = useRef<number | null>(null)
  const beginFilterTransition = (duration = 200) => {
    setFiltering(true)
    if (filterTimer.current !== null) window.clearTimeout(filterTimer.current)
    filterTimer.current = window.setTimeout(() => {
      filterTimer.current = null
      setFiltering(false)
    }, duration)
  }

  useEffect(() => () => {
    if (filterTimer.current !== null) window.clearTimeout(filterTimer.current)
  }, [])

  useEffect(() => {
    let alive = true
    api.getFilials()
      .then((result) => alive && setBranches(result.items || []))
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
    setFiltering(true)
    if (filterTimer.current !== null) {
      window.clearTimeout(filterTimer.current)
      filterTimer.current = null
    }
    setApiError('')
    setItems([])
    setOffset(0)
    setHasMore(false)

    api.getAccessories({
      limit: PAGE_SIZE,
      offset: 0,
      filial_id: branch === 'all' ? undefined : Number(branch),
      q: activeSearch || undefined,
    }).then((result) => {
      if (!alive) return
      const rows = result.items || []
      setDemo(Boolean(result.demo))
      if (rows.length) {
        setItems(rows)
      } else if (demoMode && branch === 'all' && !activeSearch) {
        setItems(demoAccessories)
        setDemo(true)
      } else {
        setItems([])
      }
      setOffset(result.next_offset ?? rows.length)
      setHasMore(Boolean(result.has_more))
    }).catch((error) => {
      if (!alive) return
      setApiError(getErrorMessage(error, 'Не удалось загрузить наличие аксессуаров.'))
      if (demoMode && branch === 'all' && !activeSearch) {
        setItems(demoAccessories)
        setDemo(true)
      }
    }).finally(() => {
      if (!alive) return
      setLoading(false)
      setFiltering(false)
    })

    return () => { alive = false }
  }, [branch, activeSearch])

  const availableBranches = useMemo(() => filterPublicFilials(branches), [branches])
  const hiddenBranchIds = useMemo(() => new Set(branches.filter((item) => isHiddenPublicFilial(item.name)).map((item) => String(item.id))), [branches])
  const catalogItems = useMemo<AccessoryItem[]>(() => items.filter((item) => !/запчаст|запасная часть/i.test((item.name || '') + ' ' + (item.category || '') + ' ' + (item.accessory_type || ''))), [items])
  const categories = useMemo<string[]>(() => ['Все', ...new Set(catalogItems.map((item) => getAccessoryCategory(item)))], [catalogItems])
  const visibleItems = useMemo<AccessoryItem[]>(() => {
    const filtered = catalogItems.filter((item) => {
      const itemBranch = String(item.filial_id ?? item.branch_id ?? '')
      const mappedBranch = branches.find((entry) => String(entry.id) === itemBranch)
      const itemBranchName = String(item.filial ?? item.branch ?? mappedBranch?.name ?? '')
      if (isHiddenPublicFilial(itemBranchName) || hiddenBranchIds.has(itemBranch)) return false
      const selectedBranch = availableBranches.find((entry) => String(entry.id) === branch)
      const matchesBranch = branch === 'all' || itemBranch === branch || (selectedBranch && itemBranchName === selectedBranch.name)
      const matchesCategory = category === 'Все' || getAccessoryCategory(item) === category
      const query = activeSearch.trim().toLowerCase()
      const matchesSearch = !query || [item.name, item.brand, item.category, item.accessory_type, itemBranchName].some((value) => String(value || '').toLowerCase().includes(query))
      return matchesBranch && matchesCategory && matchesSearch
    })
    return branch === 'all' ? groupCatalogItems(filtered) : filtered
  }, [catalogItems, branches, availableBranches, hiddenBranchIds, branch, category, activeSearch])

  const loadMore = async () => {
    if (loadingMoreLock.current || loadingMore || !hasMore || demo) return
    loadingMoreLock.current = true
    setLoadingMore(true)
    setApiError('')
    try {
      const result = await api.getAccessories({
        limit: PAGE_SIZE,
        offset,
        filial_id: branch === 'all' ? undefined : Number(branch),
        q: activeSearch || undefined,
      })
      const nextItems = result.items || []
      setItems((current) => {
        const known = new Set(current.map((item) => String(item.filial_id ?? item.branch_id ?? '') + ':' + String(item.id)))
        return current.concat(nextItems.filter((item) => !known.has(String(item.filial_id ?? item.branch_id ?? '') + ':' + String(item.id))))
      })
      setOffset(result.next_offset ?? (offset + nextItems.length))
      setHasMore(Boolean(result.has_more))
    } catch (error) {
      setApiError(getErrorMessage(error, 'Не удалось загрузить следующую страницу каталога.'))
    } finally {
      loadingMoreLock.current = false
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    const target = loadMoreTrigger.current
    if (!target || !hasMore || loading || loadingMore || demo || apiError) return
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void loadMore()
    }, { rootMargin: '420px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [hasMore, loading, loadingMore, demo, apiError, offset, branch, activeSearch])

  return (
    <div className="inner-page page-container">
      <PageIntro title="Аксессуары" description="Посмотрите цены и наличие аксессуаров в доступных филиалах." />

      <section className="stock-toolbar">
        <div className="stock-toolbar-title"><h2>Каталог аксессуаров</h2><Link to="/parts" className="stock-parts-link">Нужны запчасти?</Link></div>
        <div className="stock-controls">
          <label className="stock-search"><Search size={16} /><input value={search} onChange={(event) => { beginFilterTransition(420); setSearch(event.target.value) }} placeholder="Название или бренд" /></label>
          <div className="stock-branch-select"><CustomSelect value={branch} onChange={(value) => { beginFilterTransition(220); setBranch(value) }} leading={<MapPin size={15} />} options={[{ value: "all", label: "Все филиалы" }, ...availableBranches.map((item) => ({ value: String(item.id), label: item.name }))]} /></div>
        </div>
      </section>

      <div className="category-filter" role="group" aria-label="Категории товаров">
        <span className="category-filter-label">Категория товара</span>
        {categories.map((name) => <button key={name} type="button" className={category === name ? 'is-active' : ''} onClick={() => { if (name !== category) { beginFilterTransition(); setCategory(name) } }}>{name}</button>)}
      </div>

      {demo && <div className="stock-demo-warning"><CircleAlert size={16} /><span><b>Демонстрационные данные.</b> Они показывают внешний вид каталога и не отражают реальные цены и остатки.</span></div>}
      {apiError && !demo && <FormError>{apiError}</FormError>}

      {loading || filtering ? (
        <div className="stock-loading" role="status" aria-live="polite"><div /><span>Обновляем каталог аксессуаров</span></div>
      ) : visibleItems.length ? (
        <>
          <div className="stock-grid">
            {visibleItems.map((item, index) => <StockCard key={catalogItemKey(item)} item={item} index={index} />)}
          </div>
        </>
      ) : (
        <div className="stock-empty-state">
          <h3>{items.length ? 'Ничего не нашлось.' : apiError ? 'Не удалось загрузить наличие.' : 'Пока нет доступных аксессуаров.'}</h3>
          <p>{items.length ? 'Попробуйте другой запрос, категорию или филиал.' : apiError ? 'Проверьте соединение с сервером и доступность складского каталога.' : 'Сейчас в филиалах нет доступных для продажи аксессуаров.'}</p>
          <Link to="/booking" className="button button-primary">Записаться в сервис <ArrowUpRight size={16} /></Link>
        </div>
      )}

      {hasMore && !demo && <div ref={loadMoreTrigger} className="catalog-scroll-trigger" aria-live="polite">{loadingMore && <span>Загружаем ещё аксессуары…</span>}</div>}

      <p className="stock-bottom-note">Наличие может меняться в течение дня. Перед поездкой рекомендуем уточнить товар в выбранном филиале.</p>
    </div>
  )
}
