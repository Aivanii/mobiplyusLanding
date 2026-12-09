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
          <h2>Популярные модели</h2>
          <p>Быстрый переход к стоимости ремонта выбранных устройств.</p>
        </div>
        <div className="home-popular-grid">
          <Link to="/prices?type=1&brand=Apple&model=iPhone%2018%20Pro%20Max" className="home-popular-card">
            <span className="home-popular-icon"><Smartphone size={25} /></span>
            <span className="home-popular-copy"><small>Apple</small><strong>iPhone 18 Pro Max</strong><span>Посмотреть стоимость ремонта</span></span>
            <ArrowUpRight size={20} />
          </Link>
          <Link to="/prices?type=1&brand=Samsung&model=Z%20Fold8" className="home-popular-card">
            <span className="home-popular-icon"><Smartphone size={25} /></span>
            <span className="home-popular-copy"><small>Samsung</small><strong>Galaxy Z Fold8</strong><span>Посмотреть стоимость ремонта</span></span>
            <ArrowUpRight size={20} />
          </Link>
        </div>
      </section>

      <section className="home-bottom-cta page-container">
        <div><h2>Нужна помощь с устройством?</h2><p>Оставьте заявку — мы свяжемся с вами.</p></div>
        <Link to="/booking" className="home-primary-button">Записаться в сервис <ArrowUpRight size={18} /></Link>
      </section>
    </>
  )
}
