import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, Smartphone } from 'lucide-react'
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
    id: 'apple-iphone-18-pro-max',
    brand: 'Apple',
    model: 'iPhone 18 Pro Max',
    description: 'Большой экран · Pro-камера',
    image_url: 'https://api.priceinkenya.com/media/153139/conversions/iphone-18-pro---pro-max-a-original.webp',
  },
  {
    id: 'apple-iphone-duo',
    brand: 'Apple',
    model: 'iPhone Duo',
    description: 'Первый складной iPhone',
    image_url: 'https://www.apple.com/newsroom/images/2026/09/apple-unveils-iphone-duo/article/Apple-iPhone-Duo-colors-260909_big.jpg.large.jpg',
  },
  {
    id: 'samsung-galaxy-z-fold8',
    brand: 'Samsung',
    model: 'Z Fold8',
    description: 'Большой складной экран',
    image_url: 'https://shop.samsung.com/ie/images/products/30619/39368/2000x2000/H8Mid512.webp',
  },
  {
    id: 'samsung-galaxy-s26-ultra',
    brand: 'Samsung',
    model: 'S26 Ultra',
    description: 'Флагманская камера и дисплей',
    image_url: 'https://smartkoshk.com/cdn/shop/files/uk-galaxy-s26-ultra-s948-577114-sm-s948bzkgeub-550747263.png?v=1772052040&width=1920',
  },
  {
    id: 'xiaomi-17-ultra',
    brand: 'Xiaomi',
    model: '17 Ultra',
    description: 'Оптика Leica · флагманская серия',
    image_url: 'https://www.proshop.dk/Images/915x900/3446346_0a0dfa48ebc3.png',
  },
  {
    id: 'google-pixel-11-pro',
    brand: 'Google Pixel',
    model: '11 Pro',
    description: 'Камера и Google Gemini',
    image_url: 'https://www.powerplanetonline.com/cdnassets/products/108501/google-pixel-11-pro-fog-principal_l.webp',
  },
]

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
        </div>

        <figure className="home-hero-visual">
          <img
            src="https://images.unsplash.com/photo-1550041473-d296a3a8a18a?auto=format&fit=crop&fm=jpg&q=85&w=1900"
            alt="Мастер аккуратно ремонтирует смартфон на рабочем месте"
            fetchPriority="high"
          />
          <figcaption>
            <span>Внимание к деталям</span>
            <span>Каждое устройство проходит проверку</span>
          </figcaption>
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
          <p>Запись, проверка заказа, цены и каталоги — без лишних переходов.</p>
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
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.brand + ' ' + item.model}
                    loading="lazy"
                    decoding="async"
                    onLoad={(event) => event.currentTarget.classList.add('is-loaded')}
                    onError={(event) => { event.currentTarget.style.display = 'none' }}
                  />
                ) : <span className="home-popular-image-fallback"><Smartphone size={34} /></span>}
              </span>
              <span className="home-popular-copy">
                <span className="home-popular-brand">{item.brand}</span>
                <strong>{item.brand === 'Samsung' ? 'Galaxy ' + item.model : item.brand === 'Apple' ? item.model : item.brand + ' ' + item.model}</strong>
                <span>{item.description}</span>
              </span>
              <span className="home-popular-arrow"><ArrowUpRight size={19} /></span>
            </Link>
          ))}
        </div>
        </div>
      </section>

      <section className="home-workshop-band">
        <div className="home-workshop-section page-container">
        <div className="home-workshop-visual">
          <img
            src="https://images.unsplash.com/photo-1746005718007-2cc042848478?auto=format&fit=crop&fm=jpg&q=85&w=1600"
            alt="Разобранный смартфон и компоненты на рабочем столе мастера"
            loading="lazy"
          />
          <span>Работа с устройством — шаг за шагом</span>
        </div>
        <div className="home-workshop-copy">
          <p className="home-kicker">Как проходит ремонт</p>
          <h2>Понятный процесс. Никаких сюрпризов.</h2>
          <p className="home-workshop-lead">
            Вы понимаете, что происходит с устройством: от приёма до проверки готового ремонта.
          </p>
          <ol className="home-repair-steps">
            {repairSteps.map((step) => (
              <li key={step.number}>
                <span>{step.number}</span>
                <div><strong>{step.title}</strong><p>{step.description}</p></div>
              </li>
            ))}
          </ol>
          <Link to="/booking" className="home-text-link" onClick={() => trackEvent('click', '/', 'booking_process')}>
            Записаться в сервис <ArrowUpRight size={18} />
          </Link>
        </div>
        </div>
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
