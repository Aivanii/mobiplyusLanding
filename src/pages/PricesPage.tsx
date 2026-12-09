import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { EquipmentType, PriceBrand, PriceDetails, PriceModel, PriceRow } from '../lib/types'
import { motion } from 'framer-motion'
import { Check, ChevronDown, CircleAlert, LoaderCircle, Search, SlidersHorizontal } from 'lucide-react'
import { api } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import BrandMark from '../components/BrandMark'
import { FormError, LoadingLine, PageIntro } from '../components/SiteShell'
import { normalizeEquipmentTypes } from '../lib/publicData'

const sampleTypes: EquipmentType[] = [
  { id: 1, name: 'Смартфоны' }, { id: 2, name: 'Планшеты' }, { id: 3, name: 'Ноутбуки' }, { id: 4, name: 'Часы' },
]

export default function PricesPage() {
  const [searchParams] = useSearchParams()
  const requestedType = searchParams.get('type') || ''
  const requestedBrand = searchParams.get('brand') || ''
  const requestedModel = searchParams.get('model') || ''
  const presetBrandApplied = useRef(false)
  const presetModelApplied = useRef(false)
  const resultsRef = useRef<HTMLDivElement | null>(null)
  const [types, setTypes] = useState<EquipmentType[]>([])
  const [brands, setBrands] = useState<PriceBrand[]>([])
  const [models, setModels] = useState<PriceModel[]>([])
  const [selectedType, setSelectedType] = useState(() => requestedType)
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [details, setDetails] = useState<PriceDetails | null>(null)
  const [loading, setLoading] = useState({ types: true, brands: false, models: false, details: false })
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [modelSearch, setModelSearch] = useState(() => requestedModel)
  const [modelQuery, setModelQuery] = useState('')
  const [modelOffset, setModelOffset] = useState(0)
  const [hasMoreModels, setHasMoreModels] = useState(false)
  const [loadingMoreModels, setLoadingMoreModels] = useState(false)

  useEffect(() => {
    let alive = true
    api.getEquipmentTypes().then((result) => {
      if (!alive) return
      const items = normalizeEquipmentTypes(result.items || [])
      const nextTypes = items.length ? items : sampleTypes
      setTypes(nextTypes)
      if (nextTypes.length) {
        const requested = nextTypes.find((item) => String(item.id) === requestedType)
        setSelectedType(String(requested?.id ?? nextTypes[0].id))
      }
    }).catch((err) => {
      if (!alive) return
      setTypes(sampleTypes)
      setSelectedType(String(sampleTypes[0].id))
      setError(getErrorMessage(err, 'Не удалось загрузить данные прайса.'))
    }).finally(() => alive && setLoading((v) => ({ ...v, types: false })))
    return () => { alive = false }
  }, [requestedType])

  useEffect(() => {
    if (!selectedType) return
    let alive = true
    setBrands([]); setModels([]); setSelectedBrand(''); setSelectedModel(''); setDetails(null)
    setLoading((v) => ({ ...v, brands: true }))
    api.getPriceBrands(selectedType).then((result) => {
      if (!alive) return
      const items = result.items || []
      setBrands(items)
      if (!presetBrandApplied.current && requestedBrand && selectedType === requestedType) {
        const requested = items.find((item) => item.name.toLowerCase() === requestedBrand.toLowerCase()) || items.find((item) => item.name.toLowerCase().includes(requestedBrand.toLowerCase()))
        if (requested) setSelectedBrand(String(requested.id))
        presetBrandApplied.current = true
      }
    }).catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить данные прайса.'))).finally(() => alive && setLoading((v) => ({ ...v, brands: false })))
    return () => { alive = false }
  }, [selectedType, requestedBrand, requestedType])

  useEffect(() => {
    const timer = window.setTimeout(() => setModelQuery(modelSearch.trim()), 300)
    return () => window.clearTimeout(timer)
  }, [modelSearch])

  useEffect(() => {
    if (!selectedType || !selectedBrand) return
    let alive = true
    setModels([])
    setSelectedModel('')
    setDetails(null)
    setHasMoreModels(false)
    setModelOffset(0)
    setLoading((value) => ({ ...value, models: true }))
    api.getPriceModels(selectedType, selectedBrand, { q: modelQuery || undefined, limit: 30, offset: 0 })
      .then((result) => {
        if (!alive) return
        const items = result.items || []
        setModels(items)
        setHasMoreModels(Boolean(result.has_more))
        setModelOffset(result.next_offset ?? items.length)
        if (!presetModelApplied.current && requestedModel) {
          const requested = items.find((item) => item.name.toLowerCase() === requestedModel.toLowerCase()) || items.find((item) => item.name.toLowerCase().includes(requestedModel.toLowerCase()))
          if (requested) {
            setSelectedModel(String(requested.id))
            presetModelApplied.current = true
          }
        }
      })
      .catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить данные прайса.')))
      .finally(() => alive && setLoading((value) => ({ ...value, models: false })))
    return () => { alive = false }
  }, [selectedType, selectedBrand, modelQuery, requestedModel])

  useEffect(() => {
    if (!selectedModel) return
    let alive = true
    setDetails(null)
    setLoading((v) => ({ ...v, details: true }))
    api.getPriceDetails(selectedModel).then((result) => {
      if (alive) setDetails(result.item)
    }).catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить данные прайса.'))).finally(() => alive && setLoading((v) => ({ ...v, details: false })))
    return () => { alive = false }
  }, [selectedModel])

  useEffect(() => {
    if (!selectedModel || !details || !window.matchMedia('(max-width: 900px)').matches) return
    const timer = window.setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [selectedModel, details])

  const loadMoreModels = async () => {
    if (loadingMoreModels || !hasMoreModels || !selectedType || !selectedBrand) return
    setLoadingMoreModels(true)
    setError('')
    try {
      const result = await api.getPriceModels(selectedType, selectedBrand, {
        q: modelQuery || undefined,
        limit: 30,
        offset: modelOffset,
      })
      const nextItems = result.items || []
      setModels((current) => {
        const knownIds = new Set(current.map((item) => String(item.id)))
        return current.concat(nextItems.filter((item) => !knownIds.has(String(item.id))))
      })
      setModelOffset(result.next_offset ?? (modelOffset + nextItems.length))
      setHasMoreModels(Boolean(result.has_more))
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось загрузить следующую страницу моделей.'))
    } finally {
      setLoadingMoreModels(false)
    }
  }

  const visiblePrices = useMemo<PriceRow[]>(() => {
    const prices = details?.prices || []
    const query = search.trim().toLowerCase()
    return query ? prices.filter((row) => row.service?.toLowerCase().includes(query)) : prices
  }, [details, search])

  const chooseBrand = (brand: PriceBrand) => { setSelectedBrand(String(brand.id)); setError('') }
  const chooseType = (event: ChangeEvent<HTMLSelectElement>) => { setSelectedType(event.target.value); setError('') }

  return (
    <div className="inner-page page-container">
      <PageIntro title="Цены на ремонт" description="Выберите тип устройства, бренд и модель, чтобы посмотреть доступные работы и их стоимость." />

      <section className="price-explorer">
        <div className="explorer-sidebar">
          <h2>Выберите устройство</h2>
          <label className="field"><span className="field-label">Тип устройства</span><div className="select-wrap"><select value={selectedType} onChange={chooseType} disabled={loading.types}><option value="">Выберите тип</option>{types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}</select><ChevronDown size={16} /></div></label>
          <div className="field"><span className="field-label">Бренд</span>
            {loading.brands ? <LoadingLine label="Загружаем бренды" /> : brands.length ? <div className="brand-picker">{brands.map((brand, index) => <button key={brand.id} type="button" className={`brand-choice ${String(brand.id) === selectedBrand ? 'is-selected' : ''}`} onClick={() => chooseBrand(brand)}><BrandMark name={brand.name} index={index} /><span>{brand.name}</span>{String(brand.id) === selectedBrand && <Check size={14} />}</button>)}</div> : <div className="picker-placeholder">{selectedType ? 'Для этого типа пока нет брендов в прайсе.' : 'Сначала выберите тип устройства.'}</div>}
          </div>
          <div className="field">
            <span className="field-label">Модель</span>
            <div className="price-model-search">
              <Search size={16} />
              <input value={modelSearch} onChange={(event) => setModelSearch(event.target.value)} placeholder="Найти модель" disabled={!selectedBrand} />
            </div>
            <div className="select-wrap">
              <select value={selectedModel} onChange={(event) => { setSelectedModel(event.target.value); setError('') }} disabled={!selectedBrand || loading.models}>
                <option value="">{loading.models ? 'Загрузка моделей...' : 'Выберите модель'}</option>
                {models.map((model) => <option key={model.id} value={model.id}>{model.name}</option>)}
              </select>
              <ChevronDown size={16} />
            </div>
            {hasMoreModels && <button type="button" className="model-more-button" onClick={loadMoreModels} disabled={loadingMoreModels}>{loadingMoreModels ? 'Загружаем…' : 'Показать ещё модели'}</button>}
          </div>
        </div>

        <div className="price-results" ref={resultsRef}>
          <div className="results-top"><div><h3>{details ? `${details.brand} ${details.model}` : 'Стоимость работ'}</h3></div></div>
          {error && <FormError>{error}</FormError>}
          {loading.details ? <div className="price-loading"><LoaderCircle className="spin" size={24} /><span>Собираем актуальные цены...</span></div> : details ? (
            <>
              <div className="price-detail-meta"><div><span>Устройство</span><b>{details.brand} {details.model}</b></div><div><span>Тип устройства</span><b>{types.find((x) => String(x.id) === String(selectedType))?.name || 'Устройство'}</b></div></div>
              <div className="price-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Найти услугу в списке" /><SlidersHorizontal size={15} /></div>
              <div className="price-table-wrap">
                {visiblePrices.length ? <div className="price-table">{visiblePrices.map((row, index) => <motion.div key={`${row.key}-${index}`} className="price-row" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .025, .25) }}><div className="price-row-name">{row.service}</div><div className="price-row-cost">{money(row.price)}</div><div className="price-row-check"><Check size={14} /></div></motion.div>)}</div> : <div className="no-prices">Ничего не найдено. Попробуйте изменить запрос.</div>}
              </div>
              {details.info1 && <div className="price-note"><CircleAlert size={15} /><span>{details.info1}</span></div>}
              <p className="price-results-bottom">Стоимость указана в рублях. Итоговая стоимость зависит от диагностики и состояния устройства.</p>
            </>
          ) : (
            <div className="price-waiting"><h3>Выберите устройство</h3><p>Укажите тип устройства, бренд и модель. Здесь появятся работы и цены из прайс-листа сервиса.</p></div>
          )}
        </div>
      </section>

      <p className="price-bottom-note">Стоимость работ может измениться после диагностики. При необходимости запишитесь на приём.</p>
    </div>
  )
}
