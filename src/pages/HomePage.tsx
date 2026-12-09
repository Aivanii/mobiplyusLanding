import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { ArrowUpRight, BatteryCharging, CalendarDays, ClipboardCheck, Package, Search, Smartphone, Wrench } from 'lucide-react'

interface ServiceAction { title: string; description: string; to: string; icon: LucideIcon }

const actions: ServiceAction[] = [
  { title: 'Запись онлайн', description: 'Выберите филиал и удобное время для ремонта.', to: '/booking', icon: CalendarDays },
  { title: 'Проверить заказ', description: 'Посмотрите текущий статус ремонта.', to: '/status', icon: ClipboardCheck },
  { title: 'Цены на ремонт', description: 'Выберите модель и узнайте стоимость работ.', to: '/prices', icon: Wrench },
  { title: 'Аксессуары', description: 'Посмотрите товары и наличие в филиалах.', to: '/accessories', icon: Package },
  { title: 'Запчасти', description: 'Уточните наличие детали для вашей модели.', to: '/parts', icon: BatteryCharging },
]

export default function HomePage() {
  return (
    <>
      <section className="home-hero page-container">
        <motion.div className="home-hero-copy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
          <h1>Ремонт техники в <em>mobi+.</em></h1>
          <p className="home-hero-description">
            Ремонтируем смартфоны и другую технику. Проводим диагностику,
            заранее согласуем стоимость и проверяем устройство перед выдачей.
          </p>
          <div className="home-hero-actions">
            <Link to="/booking" className="home-primary-button">Записаться на ремонт <ArrowUpRight size={18} /></Link>
            <Link to="/status" className="home-secondary-link">Проверить заказ</Link>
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
              <Link to={to} className="home-action-card">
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
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Apple')}&model=${encodeURIComponent('iPhone 18 Pro Max')}`} className="home-popular-card" key="Apple-iPhone 18 Pro Max">
            <span className="home-popular-image">
              <img src="https://www.apple.com/newsroom/images/2026/09/apple-debuts-iphone-18-pro-and-iphone-18-pro-max/article/Apple-iPhone-18-Pro-2up-260909_inline.jpg.large.jpg" alt="Apple iPhone 18 Pro Max" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Apple</span>
            </span>
            <span className="home-popular-copy"><strong>iPhone 18 Pro Max</strong><span>Большой экран · Pro-камера</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Apple')}&model=${encodeURIComponent('iPhone Duo')}`} className="home-popular-card" key="Apple-iPhone Duo">
            <span className="home-popular-image">
              <img src="https://www.apple.com/newsroom/images/2026/09/apple-unveils-iphone-duo/article/Apple-iPhone-Duo-colors-260909_big.jpg.large.jpg" alt="Apple iPhone Duo" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Apple</span>
            </span>
            <span className="home-popular-copy"><strong>iPhone Duo</strong><span>Первый складной iPhone</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Samsung')}&model=${encodeURIComponent('Z Fold8')}`} className="home-popular-card" key="Samsung-Z Fold8">
            <span className="home-popular-image">
              <img src="https://images.samsung.com/us/smartphones/galaxy-z-fold8/images/galaxy-z-fold8-features-kv.jpg?imbypass=true" alt="Samsung Galaxy Z Fold8" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Samsung</span>
            </span>
            <span className="home-popular-copy"><strong>Galaxy Z Fold8</strong><span>Большой складной экран</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Samsung')}&model=${encodeURIComponent('S26 Ultra')}`} className="home-popular-card" key="Samsung-S26 Ultra">
            <span className="home-popular-image">
              <img src="https://images.samsung.com/is/image/samsung/assets/us/smartphones/galaxy-s26-ultra/images/galaxy-s26-ultra-features-kv-1.jpg?imbypass=true" alt="Samsung Galaxy S26 Ultra" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Samsung</span>
            </span>
            <span className="home-popular-copy"><strong>Galaxy S26 Ultra</strong><span>Флагманская камера и дисплей</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Xiaomi')}&model=${encodeURIComponent('17 Ultra')}`} className="home-popular-card" key="Xiaomi-17 Ultra">
            <span className="home-popular-image">
              <img src="https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-17-ultra/pc/gcdah302e2d613088f2aff7jf97a0bc8.jpg" alt="Xiaomi 17 Ultra" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Xiaomi</span>
            </span>
            <span className="home-popular-copy"><strong>Xiaomi 17 Ultra</strong><span>Оптика Leica · флагманская серия</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Google Pixel')}&model=${encodeURIComponent('11 Pro')}`} className="home-popular-card" key="Google Pixel-11 Pro">
            <span className="home-popular-image">
              <img src="https://lh3.googleusercontent.com/Ed-szEe7z9jmodaK1IemNAPPA1b-iW5eYZQRh2-NrsApMJx86Uvw0lpEJyRF7WkURLgjgOc07EMy4DZdRx_yDK1rHbzxrrtLF_iR%3Dw542-h678-rw-nu" alt="Google Pixel 11 Pro" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Google Pixel</span>
            </span>
            <span className="home-popular-copy"><strong>Google Pixel 11 Pro</strong><span>Камера и Google Gemini</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
        </div>
        <p className="home-popular-source">Фотографии устройств взяты с официальных страниц производителей.</p>
      </section>

      <section className="home-bottom-cta page-container">
        <div><h2>Нужна помощь с устройством?</h2><p>Оставьте заявку — мы свяжемся с вами.</p></div>
        <Link to="/booking" className="home-primary-button">Записаться в сервис <ArrowUpRight size={18} /></Link>
      </section>
    </>
  )
}
