import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { EquipmentType, PriceBrand, PriceDetails, PriceModel, PriceRow } from '../lib/types'
import { motion } from 'framer-motion'
import { Check, ChevronDown, LoaderCircle, Search, SlidersHorizontal, X } from 'lucide-react'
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
  const [types, setTypes] = useState<EquipmentType[]>([])
  const [brands, setBrands] = useState<PriceBrand[]>([])
  const [models, setModels] = useState<PriceModel[]>([])
  const [selectedType, setSelectedType] = useState('')
  const [selectedBrand, setSelectedBrand] = useState('')
  const [selectedModel, setSelectedModel] = useState('')
  const [details, setDetails] = useState<PriceDetails | null>(null)
  const [loading, setLoading] = useState({ types: true, brands: false, models: false, details: false })
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [modelSearch, setModelSearch] = useState(() => requestedModel)
  const [modelQuery, setModelQuery] = useState('')

  useEffect(() => {
    let alive = true
    api.getEquipmentTypes().then((result) => {
      if (!alive) return
      const items = normalizeEquipmentTypes(result.items || [])
      const nextTypes = items.length ? items : sampleTypes
      setTypes(nextTypes)
      if (nextTypes.length) {
        const requested = nextTypes.find((item) => String(item.id) === requestedType)
        setSelectedType(requested ? String(requested.id) : '')
      }
    }).catch((err) => {
      if (!alive) return
      setTypes(sampleTypes)
      setSelectedType('')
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
    setLoading((value) => ({ ...value, models: true }))
    api.getPriceModels(selectedType, selectedBrand, { q: modelQuery || undefined, limit: 60, offset: 0 })
      .then((result) => {
        if (!alive) return
        const items = result.items || []
        setModels(items)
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
    if (!selectedModel || !details) return
    const timer = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 100)
    return () => window.clearTimeout(timer)
  }, [selectedModel, details])


  const visiblePrices = useMemo<PriceRow[]>(() => {
    const prices = details?.prices || []
    const query = search.trim().toLowerCase()
    return query ? prices.filter((row) => row.service?.toLowerCase().includes(query)) : prices
  }, [details, search])

  const chooseBrand = (brand: PriceBrand) => { setSelectedBrand(String(brand.id)); setModelSearch(''); setModelQuery(''); setSelectedModel(''); setDetails(null); setError('') }
  const clearBrand = () => { setSelectedBrand(''); setModelSearch(''); setModelQuery(''); setSelectedModel(''); setModels([]); setDetails(null); setError('') }
  const chooseType = (event: ChangeEvent<HTMLSelectElement>) => { setSelectedType(event.target.value); setError('') }

  return (
    <div className="inner-page page-container">
      <PageIntro title="Цены на ремонт" description="Выберите тип устройства, бренд и модель, чтобы посмотреть доступные работы и их стоимость." />

      <section className="price-explorer">
        <div className="explorer-sidebar">
          <h2>Выберите устройство</h2>
          <label className="field"><span className="field-label">Тип устройства</span><div className="select-wrap"><select value={selectedType} onChange={chooseType} disabled={loading.types}><option value="">Выберите тип</option>{types.map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}</select><ChevronDown size={16} /></div></label>
          <div className="field">
            <span className="field-label">Бренд</span>
            {loading.brands ? <LoadingLine label="Загружаем бренды" /> : selectedBrand ? (
              <button type="button" className="selected-brand-pill" onClick={clearBrand} aria-label="Убрать выбранный бренд">
                <BrandMark name={brands.find((brand) => String(brand.id) === selectedBrand)?.name || ''} index={brands.findIndex((brand) => String(brand.id) === selectedBrand)} />
                <span>{brands.find((brand) => String(brand.id) === selectedBrand)?.name || 'Выбранный бренд'}</span>
                <X size={17} />
              </button>
            ) : brands.length ? (
              <div className="brand-picker">
                {brands.map((brand, index) => (
                  <button key={brand.id} type="button" className="brand-choice" onClick={() => chooseBrand(brand)}>
                    <BrandMark name={brand.name} index={index} />
                    <span>{brand.name}</span>
                  </button>
                ))}
              </div>
            ) : <div className="picker-placeholder">{selectedType ? 'Для этого типа пока нет брендов в прайсе.' : 'Сначала выберите тип устройства.'}</div>}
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
          </div>
        </div>

        <div className="price-results">
          <div className="results-top"><div><h3>{details ? `${details.brand} ${details.model}` : 'Стоимость работ'}</h3></div></div>
          {error && <FormError>{error}</FormError>}
          {loading.details ? <div className="price-loading"><LoaderCircle className="spin" size={24} /><span>Собираем актуальные цены...</span></div> : details ? (
            <>
              <div className="price-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Найти услугу в списке" /><SlidersHorizontal size={15} /></div>
              <div className="price-table-wrap">
                {visiblePrices.length ? <div className="price-table">{visiblePrices.map((row, index) => <motion.div key={`${row.key}-${index}`} className="price-row" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .025, .25) }}><div className="price-row-name">{row.service}</div><div className="price-row-cost">{money(row.price)}</div><div className="price-row-check"><Check size={14} /></div></motion.div>)}</div> : <div className="no-prices">Ничего не найдено. Попробуйте изменить запрос.</div>}
              </div>
            </>
          ) : (
            <div className="price-waiting"><h3>Выберите устройство</h3><p>Укажите тип устройства, бренд и модель. Здесь появятся работы и цены из прайс-листа сервиса.</p></div>
          )}
        </div>
      </section>

    </div>
  )
}
