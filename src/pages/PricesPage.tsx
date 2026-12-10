import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { EquipmentType, PriceBrand, PriceDetails, PriceModel, PriceRow } from '../lib/types'
import { motion } from 'framer-motion'
import {
  CalendarDays, Check, ChevronDown, ChevronUp, LoaderCircle, Search, SlidersHorizontal, Smartphone, X,
} from 'lucide-react'
import { api } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import BrandMark from '../components/BrandMark'
import { FormError, LoadingLine, PageIntro } from '../components/SiteShell'
import { normalizeEquipmentTypes } from '../lib/publicData'
import { trackEvent } from '../lib/analytics'

const sampleTypes: EquipmentType[] = [
  { id: 1, name: 'Смартфоны' }, { id: 2, name: 'Планшеты' }, { id: 3, name: 'Ноутбуки' }, { id: 4, name: 'Часы' },
]

const equipmentIconRules: Array<[RegExp, string]> = [
  [/телефон|смартфон|mobile phone/, 'phone'],
  [/ноутбук|laptop|macbook/, 'laptop'],
  [/планшет|tablet|ipad/, 'tablet'],
  [/смарт.?часы|часы|smartwatch|watch/, 'smartwatch'],
  [/джойстик|геймпад|gamepad/, 'gamepad'],
  [/игровая консоль|консоль|playstation|xbox|игров/, 'console'],
  [/видеорегистратор|dash.?cam/, 'dashcam'],
  [/автогаджет/, 'autogadget'],
  [/автомагнитола|car radio/, 'carradio'],
  [/радар.?детектор/, 'radar'],
  [/artway/, 'artway'],
  [/брелок/, 'keyfob'],
  [/автозвук/, 'caraudio'],
  [/парктроник/, 'parktronic'],
  [/камера.*задн|задн.*камера/, 'rearcamera'],
  [/автосигнализац/, 'alarm'],
  [/obd/, 'obd'],
  [/gps/, 'gps'],
  [/видеонаблюдение транспорта|транспорта.*видеонаблюдение/, 'vehiclesurveillance'],
  [/пусковые устройст/, 'starter'],
  [/инвертор/, 'inverter'],
  [/компрессор/, 'compressor'],
  [/преобразователь/, 'converter'],
  [/блок управления/, 'controlunit'],
  [/пульт и ключи|пульт.*ключ/, 'remotekey'],
  [/навигатор/, 'navigator'],
  [/фотоаппарат/, 'camera'],
  [/персональный компьютер|настольный компьютер|^пк$|компьютер/, 'desktop'],
  [/телевизор/, 'tv'],
  [/наушник|гарнитур/, 'headphones'],
  [/аудиосистема/, 'audio'],
  [/монитор/, 'monitor'],
  [/принтер/, 'printer'],
  [/картридж/, 'cartridge'],
  [/моноблок/, 'monoblock'],
  [/другое/, 'other'],
  [/видеокамера/, 'videocamera'],
  [/проектор/, 'projector'],
  [/саундбар/, 'soundbar'],
  [/усилитель/, 'amplifier'],
  [/электронная книга/, 'ebook'],
  [/роутер/, 'router'],
  [/модем/, 'modem'],
  [/сетевое оборудование/, 'network'],
  [/источник бесперебойного питания|\bups\b/, 'ups'],
  [/клавиатура/, 'keyboard'],
  [/мышь/, 'mouse'],
  [/веб.?камера/, 'webcam'],
  [/микрофон/, 'microphone'],
  [/плоттер/, 'plotter'],
  [/термопринтер/, 'thermalprinter'],
  [/pos.?оборудование|\bpos\b/, 'pos'],
  [/кассовое оборудование/, 'cashregister'],
  [/шредер/, 'shredder'],
  [/паяльная станция/, 'solder'],
  [/ламинатор/, 'laminator'],
  [/электросамокат/, 'scooter'],
  [/квадрокоптер/, 'drone'],
  [/домофон/, 'intercom'],
  [/система видеонаблюдения/, 'surveillance'],
  [/смарт.?тв приставка/, 'tvbox'],
  [/игрушка/, 'toy'],
  [/экшен.?камера/, 'actioncamera'],
  [/робот.?пылесос/, 'vacuum'],
  [/утюг/, 'iron'],
  [/видеокарта/, 'gpu'],
  [/жесткий диск|жёсткий диск|hdd/, 'hdd'],
  [/ssd накопитель|\bssd\b/, 'ssd'],
  [/внешний диск/, 'externaldrive'],
  [/карта памяти|microsd|mmc/, 'memorycard'],
  [/usb флешка|флеш.?накопитель|флешка/, 'usb'],
  [/медицинское оборудование/, 'medical'],
  [/машинка для стрижки/, 'clipper'],
  [/плата электронная|электронная плата/, 'circuitboard'],
  [/пульт дистанционного управления|пульт управления/, 'remote'],
  [/гирлянда/, 'garland'],
  [/блок питания/, 'powersupply'],
  [/авто.?тематика|автомобил|автооборудование/, 'car'],
];

function equipmentIcon(name: string) {
  const value = String(name || '').toLocaleLowerCase('ru').trim();
  return equipmentIconRules.find(([pattern]) => pattern.test(value))?.[1] || 'other';
}

function equipmentIconHref(name: string) {
  return `${import.meta.env.BASE_URL}device-types/sprite.svg#${equipmentIcon(name)}`;
}

export default function PricesPage() {
  const [searchParams] = useSearchParams()
  const requestedType = searchParams.get('type') || ''
  const requestedBrand = searchParams.get('brand') || ''
  const requestedModel = searchParams.get('model') || ''
  const presetBrandApplied = useRef(false)
  const presetModelApplied = useRef(false)
  const priceTableRef = useRef<HTMLDivElement | null>(null)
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
  const [typeSearch, setTypeSearch] = useState('')
  const [brandSearch, setBrandSearch] = useState('')
  const [modelSearch, setModelSearch] = useState(() => requestedModel)
  const [modelQuery, setModelQuery] = useState(() => requestedModel.trim())
  const [typePickerOpen, setTypePickerOpen] = useState(false)
  const [modelPickerOpen, setModelPickerOpen] = useState(Boolean(requestedModel))

  useEffect(() => {
    let alive = true
    api.getEquipmentTypes().then((result) => {
      if (!alive) return
      const items = normalizeEquipmentTypes(result.items || [])
      const nextTypes = items.length ? items : sampleTypes
      setTypes(nextTypes)
      if (requestedType) {
        const requested = nextTypes.find((item) => String(item.id) === requestedType)
        setSelectedType(requested ? String(requested.id) : '')
      }
    }).catch((err) => {
      if (!alive) return
      setTypes(sampleTypes)
      setSelectedType('')
      setError(getErrorMessage(err, 'Не удалось загрузить данные прайса.'))
    }).finally(() => alive && setLoading((value) => ({ ...value, types: false })))
    return () => { alive = false }
  }, [requestedType])

  useEffect(() => {
    if (!selectedType) {
      setBrands([])
      setSelectedBrand('')
      setSelectedModel('')
      setDetails(null)
      return
    }

    let alive = true
    setBrands([])
    setModels([])
    setSelectedBrand('')
    setSelectedModel('')
    setDetails(null)
    setLoading((value) => ({ ...value, brands: true }))
    api.getPriceBrands(selectedType).then((result) => {
      if (!alive) return
      const items = result.items || []
      setBrands(items)
      if (!presetBrandApplied.current && requestedBrand && selectedType === requestedType) {
        const requested = items.find((item) => item.name.toLowerCase() === requestedBrand.toLowerCase())
          || items.find((item) => item.name.toLowerCase().includes(requestedBrand.toLowerCase()))
        if (requested) {
          setSelectedBrand(String(requested.id))
          setModelPickerOpen(true)
        }
        presetBrandApplied.current = true
      }
    }).catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить данные прайса.')))
      .finally(() => alive && setLoading((value) => ({ ...value, brands: false })))
    return () => { alive = false }
  }, [selectedType, requestedBrand, requestedType])

  useEffect(() => {
    const timer = window.setTimeout(() => setModelQuery(modelSearch.trim()), 320)
    return () => window.clearTimeout(timer)
  }, [modelSearch])

  useEffect(() => {
    if (!selectedType || !selectedBrand) {
      setModels([])
      return
    }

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
          const requested = items.find((item) => item.name.toLowerCase() === requestedModel.toLowerCase())
            || items.find((item) => item.name.toLowerCase().includes(requestedModel.toLowerCase()))
          if (requested) {
            setSelectedModel(String(requested.id))
            setModelPickerOpen(false)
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
    setLoading((value) => ({ ...value, details: true }))
    api.getPriceDetails(selectedModel).then((result) => {
      if (alive) setDetails(result.item)
    }).catch((err) => alive && setError(getErrorMessage(err, 'Не удалось загрузить данные прайса.')))
      .finally(() => alive && setLoading((value) => ({ ...value, details: false })))
    return () => { alive = false }
  }, [selectedModel])

  useEffect(() => {
    if (!selectedModel || !details || loading.details) return
    const frame = window.requestAnimationFrame(() => {
      priceTableRef.current?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
        inline: 'nearest',
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [selectedModel, details, loading.details])

  const selectedTypeName = types.find((type) => String(type.id) === selectedType)?.name || ''
  const selectedBrandName = brands.find((brand) => String(brand.id) === selectedBrand)?.name || ''
  const selectedModelName = models.find((model) => String(model.id) === selectedModel)?.name || ''
  const selectedTypeIcon = equipmentIcon(selectedTypeName)

  const filteredTypes = useMemo(() => {
    const query = typeSearch.trim().toLowerCase()
    return query ? types.filter((type) => type.name.toLowerCase().includes(query)) : types
  }, [types, typeSearch])

  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLowerCase()
    return query ? brands.filter((brand) => brand.name.toLowerCase().includes(query)) : brands
  }, [brands, brandSearch])

  const visiblePrices = useMemo<PriceRow[]>(() => {
    const prices = details?.prices || []
    const query = search.trim().toLowerCase()
    return query ? prices.filter((row) => row.service?.toLowerCase().includes(query)) : prices
  }, [details, search])

  const chooseType = (type: EquipmentType) => {
    trackEvent('click', '/prices', 'price_type')
    setSelectedType(String(type.id))
    setSelectedBrand('')
    setSelectedModel('')
    setDetails(null)
    setTypeSearch('')
    setBrandSearch('')
    setModelSearch('')
    setModelQuery('')
    setTypePickerOpen(false)
    setModelPickerOpen(false)
    setError('')
  }

  const chooseBrand = (brand: PriceBrand) => {
    trackEvent('click', '/prices', 'price_brand')
    setSelectedBrand(String(brand.id))
    setBrandSearch('')
    setModelSearch('')
    setModelQuery('')
    setSelectedModel('')
    setDetails(null)
    setModelPickerOpen(true)
    setError('')
  }

  const clearBrand = () => {
    setSelectedBrand('')
    setBrandSearch('')
    setModelSearch('')
    setModelQuery('')
    setSelectedModel('')
    setModels([])
    setDetails(null)
    setModelPickerOpen(false)
    setError('')
  }

  const chooseModel = (model: PriceModel) => {
    trackEvent('click', '/prices', 'price_model')
    setSelectedModel(String(model.id))
    setModelPickerOpen(false)
    setError('')
  }

  return (
    <div className={`inner-page page-container price-page `}>
      <PageIntro title="Цены на ремонт" description="Выберите тип устройства, бренд и модель, чтобы посмотреть доступные работы и их стоимость." />

      <section className="price-explorer">
        <div className="explorer-sidebar">
          <h2>Выберите устройство</h2>

          <div className={`field custom-device-field ${typePickerOpen ? 'is-open' : ''}`}>
            <span className="field-label">Тип устройства</span>
            <button type="button" className={`custom-picker-trigger ${typePickerOpen ? 'is-open' : ''}`} onClick={() => { setTypePickerOpen((open) => !open); setModelPickerOpen(false) }} disabled={loading.types}>
              <span className="custom-picker-leading"><svg className="device-type-icon" viewBox="0 0 24 24" aria-hidden="true"><use href={equipmentIconHref(selectedTypeName)} /></svg></span>
              <span className="custom-picker-value">{selectedTypeName || (loading.types ? 'Загружаем устройства…' : 'Выберите тип устройства')}</span>
              {typePickerOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            {typePickerOpen && (
              <div className="custom-picker-panel">
                <label className="custom-picker-search">
                  <Search size={16} />
                  <input value={typeSearch} onChange={(event) => setTypeSearch(event.target.value)} placeholder="Найти устройство" autoFocus />
                </label>
                <div className="custom-picker-options">
                  {filteredTypes.map((type) => {
                    return (
                      <button key={type.id} type="button" className={`custom-picker-option ${String(type.id) === selectedType ? 'is-selected' : ''}`} onClick={() => chooseType(type)}>
                        <span className="custom-picker-option-icon"><svg className="device-type-icon" viewBox="0 0 24 24" aria-hidden="true"><use href={equipmentIconHref(type.name)} /></svg></span>
                        <span>{type.name}</span>
                        {String(type.id) === selectedType && <Check size={16} />}
                      </button>
                    )
                  })}
                  {!filteredTypes.length && <div className="custom-picker-empty">Ничего не найдено</div>}
                </div>
              </div>
            )}
          </div>

          <div className="field">
            <span className="field-label">Бренд</span>
            {loading.brands ? <LoadingLine label="Загружаем бренды" /> : selectedBrand ? (
              <button type="button" className="selected-brand-pill" onClick={clearBrand} aria-label="Убрать выбранный бренд">
                <BrandMark name={selectedBrandName} large logoUrl={brands.find((brand) => String(brand.id) === selectedBrand)?.logo_url} />
                <span>{selectedBrandName || 'Выбранный бренд'}</span>
                <X size={17} />
              </button>
            ) : brands.length ? (
              <>
                <label className="brand-picker-search">
                  <Search size={16} />
                  <input value={brandSearch} onChange={(event) => setBrandSearch(event.target.value)} placeholder="Найти бренд" />
                </label>
                <div className="brand-picker">
                  {filteredBrands.map((brand, index) => (
                    <button key={brand.id} type="button" className="brand-choice" onClick={() => chooseBrand(brand)}>
                      <BrandMark name={brand.name} index={index} logoUrl={brand.logo_url} />
                      <span>{brand.name}</span>
                    </button>
                  ))}
                  {!filteredBrands.length && <div className="custom-picker-empty">Бренд не найден</div>}
                </div>
              </>
            ) : <div className="picker-placeholder">{selectedType ? 'Для этого типа пока нет брендов в прайсе.' : 'Сначала выберите тип устройства.'}</div>}
          </div>

          <div className={`field custom-device-field ${modelPickerOpen ? 'is-open' : ''}`}>
            <span className="field-label">Модель</span>
            <button type="button" className={`custom-picker-trigger ${modelPickerOpen ? 'is-open' : ''}`} onClick={() => { setModelPickerOpen((open) => !open); setTypePickerOpen(false) }} disabled={!selectedBrand}>
              <span className="custom-picker-leading"><Smartphone size={19} /></span>
              <span className="custom-picker-value">{selectedModelName || (loading.models ? 'Загружаем модели…' : 'Выберите модель')}</span>
              {modelPickerOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            {modelPickerOpen && selectedBrand && (
              <div className="custom-picker-panel model-picker-panel">
                <label className="custom-picker-search">
                  <Search size={16} />
                  <input value={modelSearch} onChange={(event) => setModelSearch(event.target.value)} placeholder="Найти модель" autoFocus />
                </label>
                <div className="custom-picker-options model-picker-options">
                  {loading.models ? <div className="custom-picker-empty"><LoaderCircle className="spin" size={18} /> Загружаем модели…</div> : models.length ? models.map((model) => (
                    <button key={model.id} type="button" className={`custom-picker-option ${String(model.id) === selectedModel ? 'is-selected' : ''}`} onClick={() => chooseModel(model)}>
                      <span>{model.name}</span>
                      {String(model.id) === selectedModel && <Check size={16} />}
                    </button>
                  )) : <div className="custom-picker-empty">Модели не найдены</div>}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="price-results">
          <div className="results-top"><div><h3>{details ? `${details.brand} ${details.model}` : 'Стоимость работ'}</h3></div></div>
          {error && <FormError>{error}</FormError>}
          {loading.details ? <div className="price-loading"><LoaderCircle className="spin" size={24} /><span>Собираем актуальные цены...</span></div> : details ? (
            <>
              <div className="price-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Найти услугу в списке" /><SlidersHorizontal size={15} /></div>
              <div className="price-table-wrap" ref={priceTableRef}>
                {visiblePrices.length ? <div className="price-table">{visiblePrices.map((row, index) => {
                  const bookingParams = new URLSearchParams({
                    type: selectedType,
                    brand_id: selectedBrand,
                    model_id: selectedModel,
                    model: `${details.brand} ${details.model}`,
                    fault: row.service,
                  })
                  return (
                    <motion.div key={`${row.key}-${index}`} className="price-row" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3, delay: Math.min(index * .025, .24) }}>
                      <div className="price-row-name">{row.service}</div>
                      <div className="price-row-cost">{money(row.price)}</div>
                      <Link
                        className="price-row-booking"
                        to={`/booking?${bookingParams.toString()}`}
                        onClick={() => trackEvent('click', '/prices', 'price_booking')}
                        aria-label={`Записаться: ${row.service}, ${details.brand} ${details.model}`}
                      >
                        <CalendarDays size={18} /><span>Записаться</span>
                      </Link>
                    </motion.div>
                  )
                })}</div> : <div className="no-prices">Ничего не найдено. Попробуйте изменить запрос.</div>}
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
