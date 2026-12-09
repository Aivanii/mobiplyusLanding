import { useEffect, useMemo, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { AccessoryItem, Filial } from '../lib/types'
import { motion } from 'framer-motion'
import { ArrowUpRight, BatteryCharging, Cable, ChevronDown, CircleAlert, Headphones, MapPin, Search, Shield, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, demoAccessories } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import { FormError, PageIntro } from '../components/SiteShell'

const icons: Record<string, LucideIcon> = { 'Кабели': Cable, 'Зарядные устройства': BatteryCharging, 'Защита': Shield, 'Наушники': Headphones, 'Чехлы': ShoppingBag }
const demoMode = import.meta.env.VITE_DEMO_DATA === 'true'

const hiddenBranchNames = new Set([
  'Новый филиал',
  'ЦЕХ - Продажи',
  'Мега',
  'ЦЕХ - Мичурина',
  'Горский',
  'Маркса',
].map((name) => name.toLocaleLowerCase('ru').replace(/\s+/g, ' ').trim()))

const normalizeBranchName = (name: unknown) => String(name || '').toLocaleLowerCase('ru').replace(/\s+/g, ' ').trim()
const isHiddenBranch = (name: unknown) => hiddenBranchNames.has(normalizeBranchName(name))

interface StockCardProps { item: AccessoryItem; index: number }

function StockCard({ item, index }: StockCardProps) {
  const Icon = icons[item.category || ''] || ShoppingBag
  return (
    <motion.article className="stock-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45, delay: index * .045 }}>
      <div className={`stock-product-art stock-product-art--${index % 4}`}>
        <div className="stock-product-icon"><Icon size={34} strokeWidth={1.35} /></div>
      </div>
      <div className="stock-card-body">
        {(item.brand || item.color) && <div className="stock-card-brand">{item.brand && <span>{item.brand}</span>}{item.brand && item.color && <span className="stock-card-separator">•</span>}{item.color && <span>{item.color}</span>}</div>}
        <h3>{item.name}</h3>
        <div className="stock-card-price-row"><b>{money(item.price)}</b><span className={Number(item.stock) > 0 ? 'stock-available' : 'stock-empty'}><i />{Number(item.stock) > 0 ? `В наличии: ${item.stock}` : 'Нет в наличии'}</span></div>
        <div className="stock-card-branch"><MapPin size={16} /><span><b>{item.filial || item.branch || 'Филиал не указан'}</b><small>{item.address || item.filial_address || 'Уточняйте адрес у сотрудников'}</small></span></div>
      </div>
    </motion.article>
  )
}

export default function AccessoriesPage() {
  const [items, setItems] = useState<AccessoryItem[]>([])
  const [branches, setBranches] = useState<Filial[]>([])
  const [branch, setBranch] = useState('all')
  const [category, setCategory] = useState('Все')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [demo, setDemo] = useState(false)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    let alive = true
    Promise.all([api.getAccessories(), api.getFilials().catch(() => ({ items: [] }))]).then(([stock, branchResult]) => {
      if (!alive) return
      const rows = stock.items || []
      setBranches(branchResult.items || [])
      if (rows.length) {
        setItems(rows)
        setDemo(Boolean(stock.demo))
      } else if (demoMode) {
        setItems(demoAccessories)
        setDemo(true)
      } else {
        setItems([])
        setDemo(Boolean(stock.demo))
      }
    }).catch((error) => {
      if (!alive) return
      setApiError(getErrorMessage(error, 'Не удалось загрузить наличие аксессуаров.'))
      if (demoMode) {
        setItems(demoAccessories)
        setDemo(true)
      }
      api.getFilials().then((result) => alive && setBranches(result.items || [])).catch(() => {})
    }).finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  const availableBranches = useMemo(() => branches.filter((item) => !isHiddenBranch(item.name)), [branches])
  const hiddenBranchIds = useMemo(() => new Set(branches.filter((item) => isHiddenBranch(item.name)).map((item) => String(item.id))), [branches])
  const catalogItems = useMemo<AccessoryItem[]>(() => items.filter((item) => !/запчаст/i.test(`${item.category || ''} ${item.accessory_type || ''}`)), [items])
  const categories = useMemo<string[]>(() => ['Все', ...new Set(catalogItems.map((item) => item.category).filter((name): name is string => Boolean(name)))], [catalogItems])
  const visibleItems = useMemo<AccessoryItem[]>(() => catalogItems.filter((item) => {
    const itemBranch = String(item.filial_id ?? item.branch_id ?? '')
    const mappedBranch = branches.find((entry) => String(entry.id) === itemBranch)
    const itemBranchName = String(item.filial ?? item.branch ?? mappedBranch?.name ?? '')
    if (isHiddenBranch(itemBranchName) || hiddenBranchIds.has(itemBranch)) return false
    const selectedBranch = availableBranches.find((entry) => String(entry.id) === branch)
    const matchesBranch = branch === 'all' || itemBranch === branch || (selectedBranch && itemBranchName === selectedBranch.name)
    const matchesCategory = category === 'Все' || item.category === category
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || [item.name, item.brand, item.category, itemBranchName].some((value) => String(value || '').toLowerCase().includes(query))
    return matchesBranch && matchesCategory && matchesSearch
  }), [catalogItems, branches, availableBranches, hiddenBranchIds, branch, category, search])

  return (
    <div className="inner-page page-container">
      <PageIntro index="03" eyebrow="МАГАЗИН РЯДОМ С ВАМИ" title={<>Нужное —<br /><em>уже рядом.</em></>} description="Посмотрите аксессуары, стоимость и наличие в наших точках. Выберите филиал, чтобы не ехать наугад." />

      <section className="stock-toolbar">
        <div className="stock-toolbar-title"><h2>Каталог аксессуаров</h2></div>
        <div className="stock-controls">
          <label className="stock-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Название или бренд" /></label>
          <label className="stock-branch-select"><MapPin size={15} /><select value={branch} onChange={(e) => setBranch(e.target.value)}><option value="all">Все филиалы</option>{availableBranches.map((item) => <option key={item.id} value={String(item.id)}>{item.name}</option>)}{availableBranches.length === 0 && <option value="all">Филиалы пока недоступны</option>}</select><ChevronDown size={14} /></label>
        </div>
      </section>

      <div className="category-filter" role="group" aria-label="Категории товаров">
        <span className="category-filter-label">Категория товара</span>
        {categories.map((name) => <button key={name} type="button" className={category === name ? 'is-active' : ''} onClick={() => setCategory(name)}>{name}</button>)}
      </div>

      {demo && <div className="stock-demo-warning"><CircleAlert size={16} /><span><b>Демонстрационные данные.</b> Они показывают внешний вид каталога и не отражают реальные цены и остатки.</span></div>}
      {apiError && !demo && <FormError>{apiError}</FormError>}

      {loading ? <div className="stock-loading"><div /><span>Загружаем наличие в филиалах</span></div> : visibleItems.length ? <div className="stock-grid">{visibleItems.map((item, index) => <StockCard key={item.id ?? `${item.name}-${index}`} item={item} index={index} />)}</div> : (
        <div className="stock-empty"><div className="stock-empty-art"><div /><div /><div /></div><h3>{items.length ? 'Ничего не нашлось.' : apiError ? 'Не удалось загрузить наличие.' : 'Пока нет доступных аксессуаров.'}</h3><p>{items.length ? 'Попробуйте другой запрос или выберите другой филиал.' : apiError ? 'Проверьте соединение с сервером и доступность складского каталога.' : 'Сейчас в филиалах нет доступных для продажи аксессуаров.'}</p><Link to="/booking" className="button button-primary">Записаться в сервис <ArrowUpRight size={16} /></Link></div>
      )}

      <p className="stock-bottom-note">Наличие может меняться в течение дня. Перед поездкой рекомендуем уточнить товар в выбранном филиале.</p>
    </div>
  )
}
