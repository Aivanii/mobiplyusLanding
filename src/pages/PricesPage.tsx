import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { EquipmentType, PriceBrand, PriceDetails, PriceModel, PriceRow } from '../lib/types'
import {
  CalendarDays, Check, Info, LoaderCircle, Search, SlidersHorizontal,
} from 'lucide-react'
import { api } from '../lib/api'
import { getErrorMessage, money } from '../lib/utils'
import BrandMark from '../components/BrandMark'
import { BRAND_ICON_URL } from '../lib/branding'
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

function isFeaturedType(name: string) {
  return /смартфон|телефон|ноутбук|macbook|laptop/i.test(name)
}

function featuredBrandRank(name: string) {
  const brand = name.trim().toLowerCase().replace(/ё/g, 'е')
  const priority = ['apple', 'samsung', 'tecno', 'infinix']
  return priority.findIndex((item) => brand.includes(item))
}

function isFeaturedBrand(name: string) {
  return featuredBrandRank(name) !== -1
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
  const [wizardStep, setWizardStep] = useState(1)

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
        if (requested) setWizardStep(2)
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
          setWizardStep(3)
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
            setWizardStep(3)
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
        behavior: (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(hover: none) and (pointer: coarse)').matches) ? 'auto' : 'smooth',
        block: 'start',
        inline: 'nearest',
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [selectedModel, details, loading.details])

  const selectedTypeName = types.find((type) => String(type.id) === selectedType)?.name || ''
  const selectedBrandName = brands.find((brand) => String(brand.id) === selectedBrand)?.name || ''
  const selectedModelItem = models.find((model) => String(model.id) === selectedModel)
  const selectedModelName = selectedModelItem?.name || ''
  const selectedModelImage = selectedModelItem?.image_url || details?.image_url || null
  const selectedModelSmallImage = selectedModelItem?.image_thumb_url || details?.image_thumb_url || selectedModelImage
  const selectedModelPreviewImage = selectedModelItem?.image_preview_url || details?.image_preview_url || selectedModelImage

  const filteredTypes = useMemo(() => {
    const query = typeSearch.trim().toLowerCase()
    return query ? types.filter((type) => type.name.toLowerCase().includes(query)) : types
  }, [types, typeSearch])

  const filteredBrands = useMemo(() => {
    const query = brandSearch.trim().toLowerCase()
    return query ? brands.filter((brand) => brand.name.toLowerCase().includes(query)) : brands
  }, [brands, brandSearch])

  const typeGroups = useMemo(() => {
    const ordered = [...filteredTypes].sort((a, b) => Number(isFeaturedType(b.name)) - Number(isFeaturedType(a.name)))
    const featured = ordered.filter((type) => isFeaturedType(type.name)).slice(0, 2)
    const featuredIds = new Set(featured.map((type) => String(type.id)))

    return {
      featured,
      regular: ordered.filter((type) => !featuredIds.has(String(type.id))),
    }
  }, [filteredTypes])

  const brandGroups = useMemo(() => {
    const ordered = [...filteredBrands].sort((a, b) => {
      const rankA = featuredBrandRank(a.name)
      const rankB = featuredBrandRank(b.name)
      return (rankA === -1 ? 99 : rankA) - (rankB === -1 ? 99 : rankB)
    })
    const indexed = ordered.map((brand, index) => ({ brand, index }))
    const featured = indexed.filter(({ brand }) => isFeaturedBrand(brand.name)).slice(0, 4)
    const featuredIds = new Set(featured.map(({ brand }) => String(brand.id)))

    return {
      featured,
      regular: indexed.filter(({ brand }) => !featuredIds.has(String(brand.id))),
    }
  }, [filteredBrands])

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
    setWizardStep(2)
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
    setWizardStep(3)
    setError('')
  }

  const backToType = () => {
    setSelectedBrand('')
    setSelectedModel('')
    setDetails(null)
    setBrandSearch('')
    setModelSearch('')
    setModelQuery('')
    setTypeSearch('')
    setWizardStep(1)
    setError('')
  }

  const backToBrands = () => {
    setSelectedModel('')
    setDetails(null)
    setModelSearch('')
    setModelQuery('')
    setSearch('')
    setWizardStep(2)
    setError('')
  }

  const chooseModel = (model: PriceModel) => {
    trackEvent('click', '/prices', 'price_model')
    setSelectedModel(String(model.id))
    setWizardStep(3)
    setError('')
  }

  const changeModel = () => {
    setSelectedModel('')
    setDetails(null)
    setModelSearch('')
    setModelQuery('')
    setSearch('')
    setWizardStep(3)
  }

  return (
    <div className={`inner-page page-container price-page `}>
      <PageIntro title="Цены на ремонт" description="Выберите тип устройства, бренд и модель, чтобы посмотреть доступные работы и их стоимость." />

      <div className="price-disclaimer" role="note">
        <Info size={18} aria-hidden="true" />
        <p><strong>Обратите внимание.</strong> Цены ориентировочные и не являются публичной офертой. Итоговая стоимость зависит от состояния устройства и результатов диагностики. Перед ремонтом мастер согласует с вами стоимость работ.</p>
      </div>

      <section className="price-explorer price-explorer-single">
        <div className="explorer-sidebar repair-wizard">
          <div className="repair-wizard-heading">
            <div>
              <span className="repair-wizard-eyebrow">Подбор устройства</span>
              <h2>Выберите устройство</h2>
            </div>
            <span className="repair-wizard-count">Шаг {wizardStep} из 3</span>
          </div>

          <nav className="price-stepper" aria-label="Этапы выбора устройства">
            <button type="button" className={wizardStep === 1 ? 'is-current' : selectedType ? 'is-done' : ''} onClick={backToType}>
              <span className="price-step-number">{selectedType ? <Check size={14} /> : '1'}</span>
              <span className="price-step-copy"><strong>Тип устройства</strong><small>{selectedTypeName || 'Выберите категорию'}</small></span>
            </button>
            <span className="price-step-connector" />
            <button type="button" className={wizardStep === 2 ? 'is-current' : selectedBrand ? 'is-done' : ''} onClick={() => selectedType && backToBrands()} disabled={!selectedType}>
              <span className="price-step-number">{selectedBrand ? <Check size={14} /> : '2'}</span>
              <span className="price-step-copy"><strong>Бренд</strong><small>{selectedBrandName || 'Выберите бренд'}</small></span>
            </button>
            <span className="price-step-connector" />
            <button type="button" className={wizardStep === 3 ? 'is-current' : selectedModel ? 'is-done' : ''} onClick={changeModel} disabled={!selectedBrand}>
              <span className="price-step-number">{selectedModel ? <Check size={14} /> : '3'}</span>
              <span className="price-step-copy"><strong>Модель</strong><small>{selectedModelName || 'Выберите модель'}</small></span>
            </button>
          </nav>

          {wizardStep === 1 && (
            <div className="repair-wizard-stage repair-wizard-start">
              <div className="price-stage-heading">
                <span className="price-stage-kicker">Этап 1</span>
                <h3>Какое устройство нужно отремонтировать?</h3>
                <p>Сначала выберите категорию техники — затем мы покажем подходящие бренды и модели.</p>
              </div>
              <label className="brand-picker-search repair-wizard-search repair-type-inline-search">
                <Search size={16} />
                <input value={typeSearch} onChange={(event) => setTypeSearch(event.target.value)} placeholder="Найти тип устройства" />
              </label>
              {loading.types ? <LoadingLine label="Загружаем типы устройств" /> : (
                <div className="repair-type-grid repair-type-grid-inline repair-type-grid-groups">
                  {!!typeGroups.featured.length && (
                    <div className={`repair-type-featured-row ${typeGroups.featured.length === 1 ? 'is-single' : ''}`}>
                      {typeGroups.featured.map((type) => (
                        <button key={type.id} type="button" className={`repair-type-card is-featured ${String(type.id) === selectedType ? 'is-selected' : ''}`} onClick={() => chooseType(type)}>
                          <span className="repair-type-card-icon"><svg className="device-type-icon" viewBox="0 0 24 24" aria-hidden="true"><use href={equipmentIconHref(type.name)} /></svg></span>
                          <strong>{type.name}</strong>
                        </button>
                      ))}
                    </div>
                  )}
                  {!!typeGroups.regular.length && (
                    <div className="repair-type-regular-grid">
                      {typeGroups.regular.map((type) => (
                        <button key={type.id} type="button" className={`repair-type-card ${String(type.id) === selectedType ? 'is-selected' : ''}`} onClick={() => chooseType(type)}>
                          <span className="repair-type-card-icon"><svg className="device-type-icon" viewBox="0 0 24 24" aria-hidden="true"><use href={equipmentIconHref(type.name)} /></svg></span>
                          <strong>{type.name}</strong>
                        </button>
                      ))}
                    </div>
                  )}
                  {!filteredTypes.length && <div className="custom-picker-empty">Тип устройства не найден</div>}
                </div>
              )}
              {error && <FormError>{error}</FormError>}
            </div>
          )}

          {wizardStep === 2 && (
            <div className="repair-wizard-stage">
              <button type="button" className="repair-wizard-back" onClick={backToType}>
                <span className="repair-wizard-back-step">Шаг 1</span><span>Изменить тип устройства</span>
              </button>
              <div className="price-stage-heading">
                <span className="price-stage-kicker">Этап 2</span>
                <h3>Какого бренда ваше устройство?</h3>
                <p>Выберите производителя из списка или воспользуйтесь поиском.</p>
              </div>
              {loading.brands ? <LoadingLine label="Загружаем бренды" /> : brands.length ? (
                <>
                  <label className="brand-picker-search repair-wizard-search">
                    <Search size={16} />
                    <input value={brandSearch} onChange={(event) => setBrandSearch(event.target.value)} placeholder="Найти бренд" />
                  </label>
                  <div className="brand-picker repair-brand-grid repair-brand-grid-groups">
                    {!!brandGroups.featured.length && (
                      <div className="repair-brand-featured-row">
                        {brandGroups.featured.map(({ brand, index }) => (
                          <button
                            key={brand.id}
                            type="button"
                            className={`brand-choice repair-brand-choice is-featured ${String(brand.id) === selectedBrand ? 'is-selected' : ''}`}
                            onClick={() => chooseBrand(brand)}
                          >
                            <BrandMark name={brand.name} index={index} logoUrl={brand.logo_url} />
                            <span>{brand.name}</span>
                            {String(brand.id) === selectedBrand && <Check size={15} />}
                          </button>
                        ))}
                      </div>
                    )}
                    {!!brandGroups.regular.length && (
                      <div className="repair-brand-regular-grid">
                        {brandGroups.regular.map(({ brand, index }) => (
                          <button
                            key={brand.id}
                            type="button"
                            className={`brand-choice repair-brand-choice ${String(brand.id) === selectedBrand ? 'is-selected' : ''}`}
                            onClick={() => chooseBrand(brand)}
                          >
                            <BrandMark name={brand.name} index={index} logoUrl={brand.logo_url} />
                            <span>{brand.name}</span>
                            {String(brand.id) === selectedBrand && <Check size={15} />}
                          </button>
                        ))}
                      </div>
                    )}
                    {!filteredBrands.length && <div className="custom-picker-empty">Бренд не найден</div>}
                  </div>
                </>
              ) : <div className="picker-placeholder">{selectedType ? 'Для этого типа пока нет брендов в прайсе.' : 'Сначала выберите тип устройства.'}</div>}
            </div>
          )}

          {wizardStep === 3 && (
            <div className="repair-wizard-stage">
              <button type="button" className="repair-wizard-back" onClick={backToBrands}>
                <span className="repair-wizard-back-step">Шаг 2</span><span>Изменить бренд</span>
              </button>
              {selectedModel ? (
                <div className="repair-wizard-selected">
                  <span className="repair-wizard-selected-label">Выбранная модель</span>
                  <div className="repair-wizard-selected-model">
                    <span className="repair-model-option-image repair-model-option-image--selected">
                      {selectedModelSmallImage ? (
                        <img
                          src={selectedModelSmallImage}
                          alt={selectedModelName || (details ? details.model : 'Фотография модели')}
                          loading="lazy"
                          decoding="async"
                          onError={(event) => { event.currentTarget.style.display = 'none' }}
                        />
                      ) : (
                        <img className="repair-model-company-fallback" src={BRAND_ICON_URL} alt="Моби+" />
                      )}
                    </span>
                    <strong>{selectedModelName || (details ? details.model : 'Загружаем модель…')}</strong>
                  </div>
                  {loading.details && <LoadingLine label="Загружаем прайс" />}
                  <button type="button" className="repair-wizard-change" onClick={changeModel}>Изменить модель</button>
                </div>
              ) : (
                <>
                  <div className="price-stage-heading">
                    <span className="price-stage-kicker">Этап 3</span>
                    <h3>Уточните модель устройства</h3>
                    <p>Введите название модели или выберите её из списка.</p>
                  </div>
                  <label className="custom-picker-search repair-wizard-search">
                    <Search size={16} />
                    <input value={modelSearch} onChange={(event) => setModelSearch(event.target.value)} placeholder="Поиск модели" />
                  </label>
                  <div className="repair-model-list">
                    {loading.models ? <div className="custom-picker-empty"><LoaderCircle className="spin" size={18} /> Загружаем модели…</div> : models.length ? models.map((model) => (
                      <button key={model.id} type="button" className="repair-model-option" onClick={() => chooseModel(model)}>
                        <span className="repair-model-option-image">
                          {model.image_url ? (
                            <img
                              src={model.image_thumb_url || model.image_url}
                              alt={model.name}
                              loading="lazy"
                              decoding="async"
                              onError={(event) => { event.currentTarget.style.display = 'none' }}
                            />
                          ) : (
                            <img className="repair-model-company-fallback" src={BRAND_ICON_URL} alt="Моби+" />
                          )}
                        </span>
                        <span className="repair-model-option-copy"><strong>{model.name}</strong><small>Модель устройства</small></span>
                        <span className="repair-model-option-action">Выбрать</span>
                      </button>
                    )) : <div className="custom-picker-empty">Модели не найдены</div>}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <div className="price-results">
          {selectedModel ? (
            <div className="price-model-overview">
              <span className="price-model-overview__image">
                {selectedModelPreviewImage ? (
                  <img
                    src={selectedModelPreviewImage}
                    alt={details ? `${details.brand} ${details.model}` : selectedModelName}
                    loading="lazy"
                    decoding="async"
                    onError={(event) => { event.currentTarget.style.display = 'none' }}
                  />
                ) : (
                  <img className="repair-model-company-fallback" src={BRAND_ICON_URL} alt="Моби+" />
                )}
              </span>
              <div className="price-model-overview__copy">
                <span className="price-results-kicker">Прайс-лист</span>
                <h3>{details ? `${details.brand} ${details.model}` : selectedModelName || 'Загружаем модель…'}</h3>
                <p>{details ? 'Доступные услуги и актуальные цены для выбранной модели.' : 'Загружаем модель и её прайс-лист.'}</p>
              </div>
            </div>
          ) : (
            <div className="results-top"><div><span className="price-results-kicker">Прайс-лист</span><h3>Стоимость ремонта</h3><p>После выбора модели здесь появится список работ и их стоимость.</p></div></div>
          )}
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
                    <div key={`${row.key}-${index}`} className="price-row">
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
                    </div>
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
