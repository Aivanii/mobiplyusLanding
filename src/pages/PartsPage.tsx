import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ChevronDown, MapPin, PackageSearch, Phone, Search, Wrench } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Filial, PartItem } from '../lib/types'
import { api } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import { filterPublicFilials } from '../lib/publicData'
import { FormError, PageIntro } from '../components/SiteShell'

const PAGE_SIZE = 24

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
    if (loadingMore || !hasMore) return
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
        const knownIds = new Set(current.map((item) => String(item.id)))
        return current.concat(nextItems.filter((item) => !knownIds.has(String(item.id))))
      })
      setOffset(result.next_offset ?? (offset + nextItems.length))
      setHasMore(Boolean(result.has_more))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось загрузить следующую страницу каталога.'))
    } finally {
      setLoadingMore(false)
    }
  }

  const availableBranches = useMemo(() => filterPublicFilials(branches), [branches])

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
            <span className="parts-catalog-count">{items.length ? 'Показано: ' + items.length : 'Актуальные остатки'}</span>
          </div>
          <div className="stock-controls">
            <label className="stock-search">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Название запчасти" />
            </label>
            <label className="stock-branch-select">
              <MapPin size={15} />
              <select value={branch} onChange={(event) => setBranch(event.target.value)}>
                <option value="all">Все филиалы</option>
                {availableBranches.map((item) => <option key={item.id} value={String(item.id)}>{item.name}</option>)}
              </select>
              <ChevronDown size={14} />
            </label>
          </div>
        </div>

        {error && <FormError>{error}</FormError>}

        {loading ? (
          <div className="stock-loading"><div /><span>Загружаем запчасти</span></div>
        ) : items.length ? (
          <>
            <div className="stock-grid">
              {items.map((item, index) => (
                <motion.article
                  className="stock-card"
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: .3, delay: Math.min(index * .025, .2) }}
                >
                  <div className={'stock-product-art stock-product-art--' + (index % 4)}>
                    <div className="stock-product-icon"><Wrench size={34} strokeWidth={1.35} /></div>
                  </div>
                  <div className="stock-card-body">
                    <div className="stock-card-brand"><span>Запчасть</span></div>
                    <h3>{item.name}</h3>
                    <div className="stock-card-price-row">
                      <b>{money(item.price)}</b>
                      <span className="stock-available"><i />В наличии: {item.stock}</span>
                    </div>
                    <div className="stock-card-branch">
                      <MapPin size={16} />
                      <span>
                        <b>{item.filial || 'Филиал не указан'}</b>
                        <small>{item.address || 'Уточняйте адрес у сотрудников'}</small>
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
            {hasMore && (
              <div className="catalog-more">
                <button type="button" className="catalog-more-button" onClick={loadMore} disabled={loadingMore}>
                  {loadingMore ? 'Загружаем…' : 'Показать ещё запчасти'}
                </button>
              </div>
            )}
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

      <section className="parts-branches">
        <h2>Контакты филиалов</h2>
        {availableBranches.length ? (
          <div className="parts-branch-grid">
            {availableBranches.map((item) => (
              <article className="parts-branch-card" key={item.id}>
                <div className="parts-branch-name"><MapPin size={19} /><h3>{item.name}</h3></div>
                {item.address && <p>{item.address}</p>}
                {item.phone ? (
                  <a className="parts-branch-phone" href={'tel:' + item.phone}>
                    <Phone size={17} /> {item.phone}
                  </a>
                ) : (
                  <Link className="parts-branch-phone" to="/booking">Оставить заявку</Link>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="parts-loading">Контакты филиалов пока недоступны.</div>
        )}
      </section>
    </div>
  )
}
