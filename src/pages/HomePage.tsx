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
              <img src="https://api.priceinkenya.com/media/153139/conversions/iphone-18-pro---pro-max-a-original.webp" alt="Apple iPhone 18 Pro Max" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Apple</span>
            </span>
            <span className="home-popular-copy"><strong>iPhone 18 Pro Max</strong><span>Большой экран · Pro-камера</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Apple')}&model=${encodeURIComponent('iPhone Duo')}`} className="home-popular-card" key="Apple-iPhone Duo">
            <span className="home-popular-image">
              <img src="https://www.pbtech.co.nz/imgprod/M/P/MPHAPP881001.jpg?h=687457154" alt="Apple iPhone Duo" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Apple</span>
            </span>
            <span className="home-popular-copy"><strong>iPhone Duo</strong><span>Первый складной iPhone</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Samsung')}&model=${encodeURIComponent('Z Fold8')}`} className="home-popular-card" key="Samsung-Z Fold8">
            <span className="home-popular-image">
              <img src="https://shop.samsung.com/ie/images/products/30619/39368/2000x2000/H8Mid512.webp" alt="Samsung Galaxy Z Fold8" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Samsung</span>
            </span>
            <span className="home-popular-copy"><strong>Galaxy Z Fold8</strong><span>Большой складной экран</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Samsung')}&model=${encodeURIComponent('S26 Ultra')}`} className="home-popular-card" key="Samsung-S26 Ultra">
            <span className="home-popular-image">
              <img src="https://smartkoshk.com/cdn/shop/files/uk-galaxy-s26-ultra-s948-577114-sm-s948bzkgeub-550747263.png?v=1772052040&width=1920" alt="Samsung Galaxy S26 Ultra" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Samsung</span>
            </span>
            <span className="home-popular-copy"><strong>Galaxy S26 Ultra</strong><span>Флагманская камера и дисплей</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Xiaomi')}&model=${encodeURIComponent('17 Ultra')}`} className="home-popular-card" key="Xiaomi-17 Ultra">
            <span className="home-popular-image">
              <img src="https://cdn5.elipso.hr/elipsowebmedia/images/full/A_169060.jpg" alt="Xiaomi 17 Ultra" loading="lazy" decoding="async" />
              <span className="home-popular-brand">Xiaomi</span>
            </span>
            <span className="home-popular-copy"><strong>Xiaomi 17 Ultra</strong><span>Оптика Leica · флагманская серия</span></span>
            <span className="home-popular-arrow"><ArrowUpRight size={20} /></span>
          </Link>
          <Link to={`/prices?type=1&brand=${encodeURIComponent('Google Pixel')}&model=${encodeURIComponent('11 Pro')}`} className="home-popular-card" key="Google Pixel-11 Pro">
            <span className="home-popular-image">
              <img src="https://www.videotron.com/sites/default/files/styles/cropped_small/public/image/google-pixel-11-pro-obsidian-front-and-back.png?itok=EGhv6fmc" alt="Google Pixel 11 Pro" loading="lazy" decoding="async" />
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
