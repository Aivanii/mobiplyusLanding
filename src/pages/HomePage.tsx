import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { ArrowUpRight, BatteryCharging, CalendarDays, ClipboardCheck, Package, Search, Smartphone, Wrench } from 'lucide-react'
import { api } from '../lib/api'
import type { PriceBrand } from '../lib/types'
import BrandMark from '../components/BrandMark'
import { trackEvent } from '../lib/analytics'

interface ServiceAction { title: string; description: string; to: string; icon: LucideIcon }

interface PopularModel {
  id: string
  brand: string
  model: string
  description: string
  image: string
}

const popularModels: PopularModel[] = [
  {
    id: 'apple-iphone-18-pro-max',
    brand: 'Apple',
    model: 'iPhone 18 Pro Max',
    description: 'Большой экран · Pro-камера',
    image: 'https://api.priceinkenya.com/media/153139/conversions/iphone-18-pro---pro-max-a-original.webp',
  },
  {
    id: 'apple-iphone-duo',
    brand: 'Apple',
    model: 'iPhone Duo',
    description: 'Первый складной iPhone',
    image: 'https://www.apple.com/newsroom/images/2026/09/apple-unveils-iphone-duo/article/Apple-iPhone-Duo-colors-260909_big.jpg.large.jpg',
  },
  {
    id: 'samsung-galaxy-z-fold8',
    brand: 'Samsung',
    model: 'Z Fold8',
    description: 'Большой складной экран',
    image: 'https://shop.samsung.com/ie/images/products/30619/39368/2000x2000/H8Mid512.webp',
  },
  {
    id: 'samsung-galaxy-s26-ultra',
    brand: 'Samsung',
    model: 'S26 Ultra',
    description: 'Флагманская камера и дисплей',
    image: 'https://smartkoshk.com/cdn/shop/files/uk-galaxy-s26-ultra-s948-577114-sm-s948bzkgeub-550747263.png?v=1772052040&width=1920',
  },
  {
    id: 'xiaomi-17-ultra',
    brand: 'Xiaomi',
    model: '17 Ultra',
    description: 'Оптика Leica · флагманская серия',
    image: 'https://cdn5.elipso.hr/elipsowebmedia/images/full/A_169060.jpg',
  },
  {
    id: 'google-pixel-11-pro',
    brand: 'Google Pixel',
    model: '11 Pro',
    description: 'Камера и Google Gemini',
    image: 'https://www.videotron.com/sites/default/files/styles/cropped_small/public/image/google-pixel-11-pro-obsidian-front-and-back.png?itok=EGhv6fmc',
  },
]

const actions: ServiceAction[] = [
  { title: 'Запись онлайн', description: 'Выберите филиал и удобное время для ремонта.', to: '/booking', icon: CalendarDays },
  { title: 'Проверить заказ', description: 'Посмотрите текущий статус ремонта.', to: '/status', icon: ClipboardCheck },
  { title: 'Цены на ремонт', description: 'Выберите модель и узнайте стоимость работ.', to: '/prices', icon: Wrench },
  { title: 'Аксессуары', description: 'Посмотрите товары и наличие в филиалах.', to: '/accessories', icon: Package },
  { title: 'Запчасти', description: 'Уточните наличие детали для вашей модели.', to: '/parts', icon: BatteryCharging },
]

export default function HomePage() {
  const [brandLogos, setBrandLogos] = useState<PriceBrand[]>([])

  useEffect(() => {
    let alive = true
    api.getPriceBrands(1).then((result) => {
      if (alive) setBrandLogos(result.items || [])
    }).catch(() => undefined)
    return () => { alive = false }
  }, [])

  const logoByBrand = useMemo(() => brandLogos, [brandLogos])

  return (
    <>
      <section className="home-hero page-container">
        <motion.div className="home-hero-copy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
          <h1>Ремонт техники в <em>Моби+.</em></h1>
          <p className="home-hero-description">
            Ремонтируем смартфоны и другую технику. Проводим диагностику,
            заранее согласуем стоимость и проверяем устройство перед выдачей.
          </p>
          <div className="home-hero-actions">
            <Link to="/booking" className="home-primary-button" onClick={() => trackEvent('click', '/', 'booking')}>Записаться на ремонт <ArrowUpRight size={18} /></Link>
            <Link to="/status" className="home-secondary-link" onClick={() => trackEvent('click', '/', 'status')}>Проверить заказ</Link>
          </div>
        </motion.div>

        <div className="home-hero-art">
          <div className="home-repair-summary">
            <h2>Как проходит ремонт</h2>
            <div className="home-summary-list">
              <div className="home-summary-row">
                <span className="home-summary-icon"><Search size={22} /></span>
                <span><b>Диагностика</b><span>Находим причину неисправности.</span></span>
              </div>
              <div className="home-summary-row">
                <span className="home-summary-icon"><ClipboardCheck size={22} /></span>
                <span><b>Согласование</b><span>Сообщаем стоимость до начала работ.</span></span>
              </div>
              <div className="home-summary-row">
                <span className="home-summary-icon"><Smartphone size={22} /></span>
                <span><b>Проверка</b><span>Проверяем устройство перед выдачей.</span></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-actions-section page-container">
        <div className="home-section-heading"><h2>Что вам нужно?</h2></div>
        <div className="home-actions-grid">
          {actions.map(({ title, description, to, icon: Icon }, index) => (
            <motion.div key={to} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .1 }} transition={{ duration: .2, delay: index * .02 }}>
              <Link
                to={to}
                className="home-action-card"
                onClick={() => trackEvent('click', '/', to === '/booking' ? 'booking' : to === '/status' ? 'status' : to.slice(1))}
              >
                <span className="home-action-icon"><Icon size={25} /></span>
                <span className="home-action-copy"><strong>{title}</strong><span>{description}</span></span>
                <span className="home-action-arrow"><ArrowUpRight size={20} /></span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="home-popular-section page-container">
        <div className="home-section-heading">
          <div><h2>Популярные модели</h2><p>Выберите устройство и сразу перейдите к стоимости ремонта.</p></div>
          <Link to="/prices" className="home-popular-all">Все цены <ArrowUpRight size={17} /></Link>
        </div>
        <div className="home-popular-grid">
          {popularModels.map((item, index) => (
            <motion.div
              className="home-popular-item"
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.34, delay: index * 0.045, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                to={`/prices?type=1&brand=${encodeURIComponent(item.brand)}&model=${encodeURIComponent(item.model)}`}
                className="home-popular-card"
                onClick={() => trackEvent('click', '/', 'price_model')}
              >
                <span className="home-popular-image">
                  <img
                    src={item.image}
                    alt={item.brand + ' ' + item.model}
                    loading="lazy"
                    decoding="async"
                    onLoad={(event) => event.currentTarget.classList.add('is-loaded')}
                    onError={(event) => event.currentTarget.classList.add('is-loaded')}
                  />
                  <span className="home-popular-brand"><BrandMark name={item.brand} logoUrl={logoByBrand.find((brand) => item.brand.toLowerCase().includes(brand.name.toLowerCase()) || brand.name.toLowerCase().includes(item.brand.toLowerCase()))?.logo_url} />{item.brand}</span>
                </span>
                <span className="home-popular-copy">
                  <strong>{item.brand === 'Samsung' ? 'Galaxy ' + item.model : item.brand === 'Apple' ? item.model : item.brand + ' ' + item.model}</strong>
                  <span>{item.description}</span>
                </span>
                <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
              </Link>
            </motion.div>
          ))}
        </div>
        <p className="home-popular-source">Фотографии устройств взяты с официальных страниц производителей.</p>
      </section>

      <section className="home-bottom-cta page-container">
        <div><h2>Нужна помощь с устройством?</h2><p>Оставьте заявку — мы свяжемся с вами.</p></div>
        <Link to="/booking" className="home-primary-button" onClick={() => trackEvent('click', '/', 'booking')}>Записаться в сервис <ArrowUpRight size={18} /></Link>
      </section>
    </>
  )
}
