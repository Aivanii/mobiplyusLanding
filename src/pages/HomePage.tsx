import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Smartphone, Stethoscope } from 'lucide-react'
import { trackEvent } from '../lib/analytics'
import { api } from '../lib/api'
import type { PopularModel } from '../lib/types'

interface ServiceAction {
  number: string
  title: string
  description: string
  to: string
}

const fallbackPopularModels: PopularModel[] = [
  {
    id: '42',
    brand: 'Apple',
    model: 'iPhone 17 Pro Max A3296',
    description: '20 услуг с ценами',
    equipment_type: 1,
  },
  {
    id: '3037',
    brand: 'Samsung',
    model: 'Samsung Galaxy S25 Ultra (SM-S938)',
    description: '21 услуга с ценами',
    equipment_type: 1,
  },
  {
    id: '623',
    brand: 'Xiaomi',
    model: 'Xiaomi 15 Ultra (25010PN30G)',
    description: '24 услуги с ценами',
    equipment_type: 1,
  },
  {
    id: '712',
    brand: 'Xiaomi',
    model: 'Xiaomi Redmi Note 14 Pro 5G (24094RAD4G)',
    description: '24 услуги с ценами',
    equipment_type: 1,
  },
  {
    id: '262',
    brand: 'Realme',
    model: 'Realme 11 Pro+ 5G (RMX3741)',
    description: '24 услуги с ценами',
    equipment_type: 1,
  },
  {
    id: '598',
    brand: 'Vivo',
    model: 'Vivo Y36 4G (V2247)',
    description: '24 услуги с ценами',
    equipment_type: 1,
  },
]

function getPopularModelTitle(item: PopularModel) {
  const brand = item.brand.trim()
  let model = item.model.trim()

  if (brand && model.toLowerCase().startsWith((brand + ' ').toLowerCase())) {
    model = model.slice(brand.length).trim()
  }

  model = model.replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+A\d{4}$/, '')

  if (brand.toLowerCase() === 'samsung' && !/^galaxy\s/i.test(model)) {
    model = 'Galaxy ' + model
  }

  return model
}

const actions: ServiceAction[] = [
  { number: '01', title: 'Запись на ремонт', description: 'Выберите филиал и оставьте заявку.', to: '/booking' },
  { number: '02', title: 'Статус заказа', description: 'Посмотрите, на каком этапе ремонт.', to: '/status' },
  { number: '03', title: 'Цены на ремонт', description: 'Узнайте стоимость работ для своей модели.', to: '/prices' },
  { number: '04', title: 'Аксессуары', description: 'Посмотрите товары и наличие.', to: '/accessories' },
  { number: '05', title: 'Запчасти', description: 'Уточните наличие нужной детали.', to: '/parts' },
]

const repairSteps = [
  { number: '01', title: 'Принимаем устройство', description: 'Фиксируем обращение и описание неисправности.' },
  { number: '02', title: 'Проводим диагностику', description: 'Проверяем устройство и определяем причину поломки.' },
  { number: '03', title: 'Согласуем стоимость', description: 'Обсуждаем объём работ и стоимость до ремонта.' },
  { number: '04', title: 'Проверяем результат', description: 'Проверяем устройство перед выдачей.' },
]

export default function HomePage() {
  const [popularModels, setPopularModels] = useState<PopularModel[]>(fallbackPopularModels)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})

  useEffect(() => {
    let alive = true
    api.getPopularModels().then((result) => {
      if (alive && Array.isArray(result.items)) setPopularModels(result.items)
    }).catch(() => {
      // Keep the built-in cards visible if the CRM API is temporarily unavailable.
    })
    return () => { alive = false }
  }, [])

  return (
    <>
      <section className="home-hero page-container">
        <div className="home-hero-copy">
          <p className="home-eyebrow"><span /> Сервисные центры Моби+</p>
          <h1>Техника должна работать. <em>Мы позаботимся.</em></h1>
          <p className="home-hero-description">
            Ремонтируем смартфоны и другую технику. Сначала разбираемся в причине неисправности,
            затем согласуем стоимость и проверяем результат.
          </p>
          <div className="home-hero-actions">
            <Link to="/booking" className="home-primary-button" onClick={() => trackEvent('click', '/', 'booking')}>
              Записаться на ремонт <ArrowUpRight size={19} />
            </Link>
            <Link to="/prices" className="home-secondary-link" onClick={() => trackEvent('click', '/', 'prices')}>
              Посмотреть цены <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="diagnostic-promo diagnostic-promo--home">
            <span className="diagnostic-promo__icon"><Stethoscope size={21} /></span>
            <div className="diagnostic-promo__copy">
              <strong>Не уверены, что именно сломалось?</strong>
              <p>Запишитесь через сайт — диагностика будет бесплатной.</p>
            </div>
            <Link to="/booking" className="diagnostic-promo__link" onClick={() => trackEvent('click', '/', 'free_diagnostics_booking')}>Записаться</Link>
          </div>
        </div>

        <figure className="home-hero-visual">
          <img
            src="https://images.pexels.com/photos/6755148/pexels-photo-6755148.jpeg?auto=compress&cs=tinysrgb&w=1800"
            alt="Специалист ремонтирует электронную плату под микроскопом"
            fetchPriority="high"
          />
        </figure>
      </section>

      <section className="home-proof-strip page-container" aria-label="Наш подход к ремонту">
        <div className="home-proof-item">
          <span>01</span>
          <div><strong>Сначала диагностика</strong><p>Разбираемся в причине неисправности.</p></div>
        </div>
        <div className="home-proof-item">
          <span>02</span>
          <div><strong>Стоимость до начала работ</strong><p>Согласуем объём ремонта и цену заранее.</p></div>
        </div>
        <div className="home-proof-item">
          <span>03</span>
          <div><strong>Проверка перед выдачей</strong><p>Убеждаемся, что устройство работает корректно.</p></div>
        </div>
      </section>

      <section className="home-service-section page-container">
        <div className="home-section-intro">
          <div>
            <p className="home-kicker">Все возможности Mobi+</p>
            <h2>Выберите нужный раздел</h2>
          </div>
          <p>Запись, проверка заказа, цены и каталоги — в одном месте.</p>
        </div>
        <div className="home-service-list">
          {actions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="home-service-link"
              onClick={() => trackEvent('click', '/', action.to === '/booking' ? 'booking' : action.to === '/status' ? 'status' : action.to.slice(1))}
            >
              <span className="home-service-number">{action.number}</span>
              <span className="home-service-copy">
                <strong>{action.title}</strong>
                <span>{action.description}</span>
              </span>
              <ArrowUpRight size={19} className="home-service-arrow" />
            </Link>
          ))}
        </div>
      </section>

      <section className="home-popular-band">
        <div className="home-popular-section page-container">
        <div className="home-section-intro home-popular-heading">
          <div>
            <p className="home-kicker">Стоимость работ</p>
            <h2>Популярные модели</h2>
          </div>
          <Link to="/prices" className="home-popular-all" onClick={() => trackEvent('click', '/', 'all_prices')}>
            Все цены <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="home-popular-grid">
          {popularModels.map((item) => (
            <Link
              to={`/prices?type=${item.equipment_type || 1}&brand=${encodeURIComponent(item.brand)}&model=${encodeURIComponent(item.model)}`}
              className="home-popular-card"
              key={item.id}
              onClick={() => trackEvent('click', '/', 'price_model')}
            >
              <span className="home-popular-image">
                {item.image_url && !failedImages[String(item.id)] ? (
                  <img
                    src={item.image_url}
                    alt={item.brand + ' ' + getPopularModelTitle(item)}
                    loading="lazy"
                    decoding="async"
                    onLoad={(event) => event.currentTarget.classList.add('is-loaded')}
                    onError={() => setFailedImages((current) => ({ ...current, [String(item.id)]: true }))}
                  />
                ) : <span className="home-popular-image-fallback"><Smartphone size={34} /></span>}
              </span>
              <span className="home-popular-copy">
                <span className="home-popular-brand">{item.brand}</span>
                <strong>{getPopularModelTitle(item)}</strong>
                <span>{item.description}</span>
              </span>
              <span className="home-popular-arrow"><ArrowUpRight size={19} /></span>
            </Link>
          ))}
        </div>
        </div>
      </section>

      <section className="home-process-section page-container">
        <div className="home-section-intro">
          <div>
            <p className="home-kicker">Как проходит ремонт</p>
            <h2>Понятно на каждом этапе</h2>
          </div>
          <p>Сначала выясняем причину неисправности, затем согласуем работы и проверяем устройство.</p>
        </div>
        <ol className="home-process-grid">
          {repairSteps.map((step) => (
            <li key={step.number}>
              <span>{step.number}</span>
              <strong>{step.title}</strong>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-bottom-cta page-container">
        <div>
          <p className="home-kicker">Моби+</p>
          <h2>Нужна помощь с устройством?</h2>
          <p>Оставьте заявку — поможем разобраться с проблемой.</p>
        </div>
        <Link to="/booking" className="home-primary-button" onClick={() => trackEvent('click', '/', 'booking_cta')}>
          Записаться на ремонт <ArrowUpRight size={18} />
        </Link>
      </section>
    </>
  )
}
