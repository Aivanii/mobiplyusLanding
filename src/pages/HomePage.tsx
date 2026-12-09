import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, BatteryCharging, CalendarDays, CheckCircle2, ClipboardCheck, Package, ShieldCheck, Smartphone, Wrench } from 'lucide-react'

type ActionTone = 'dark' | 'light' | 'accent'
interface ServiceAction { title: string; description: string; to: string; icon: LucideIcon; tone: ActionTone }

const actions: ServiceAction[] = [
  { title: 'Запись без звонка', description: 'Приём заявок онлайн — выберите филиал и время.', to: '/booking', icon: CalendarDays, tone: 'dark' },
  { title: 'Проверить заказ', description: 'Узнайте, на каком этапе ремонт.', to: '/status', icon: ClipboardCheck, tone: 'light' },
  { title: 'Узнать стоимость', description: 'Посмотрите цены для своей модели.', to: '/prices', icon: Wrench, tone: 'accent' },
  { title: 'Выбрать аксессуары', description: 'Найдите нужное в наших филиалах.', to: '/accessories', icon: Package, tone: 'light' },
]

const benefits = [
  { title: 'Сначала диагностика', description: 'Находим причину неисправности.', icon: Smartphone },
  { title: 'Стоимость согласуем заранее', description: 'Начинаем ремонт после вашего согласия.', icon: ClipboardCheck },
  { title: 'Проверяем перед выдачей', description: 'Убеждаемся, что устройство работает.', icon: ShieldCheck },
]

export default function HomePage() {
  return (
    <>
      <section className="home-hero page-container">
        <motion.div className="home-hero-copy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
          <h1>Снова<br /><em>в строю.</em></h1>
          <p className="home-hero-description">Ремонтируем смартфоны и другую технику. Разбираемся в причине поломки, заранее согласуем стоимость и проверяем результат перед выдачей.</p>
          <div className="home-hero-actions">
            <Link to="/booking" className="home-primary-button">Записаться на ремонт <ArrowUpRight size={19} /></Link>
            <Link to="/status" className="home-secondary-link">Проверить заказ <ArrowRight size={17} /></Link>
          </div>
        </motion.div>

        <motion.div className="home-hero-art" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7, delay: .08 }}>
          <div className="repair-bench">
            <div className="repair-bench-sheet" />
            <div className="repair-phone">
              <div className="repair-phone-camera" />
              <div className="repair-phone-screen">
                <div className="repair-screen-glow" />
                <CheckCircle2 size={66} strokeWidth={1.35} />
                <strong>Всё работает</strong>
              </div>
              <div className="repair-phone-button" />
            </div>
            <div className="repair-tool repair-tool--left"><Wrench size={74} strokeWidth={1.25} /></div>
            <div className="repair-tool repair-tool--right"><BatteryCharging size={43} strokeWidth={1.4} /></div>
            <div className="repair-check-card"><ShieldCheck size={26} /><span>Устройство<br />проверено</span></div>
          </div>
        </motion.div>
      </section>

      <section className="home-benefits page-container">
        {benefits.map(({ title, description, icon: Icon }) => (
          <article className="home-benefit" key={title}>
            <span className="home-benefit-icon"><Icon size={24} strokeWidth={1.8} /></span>
            <div><h2>{title}</h2><p>{description}</p></div>
          </article>
        ))}
      </section>

      <section className="home-actions-section page-container">
        <div className="home-section-heading"><h2>Чем помочь?</h2></div>
        <div className="home-actions-grid">
          {actions.map(({ title, description, to, icon: Icon, tone }, index) => (
            <motion.div key={to} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .4, delay: index * .06 }}>
              <Link to={to} className={`home-action-card home-action-card--${tone}`}>
                <span className="home-action-icon"><Icon size={25} strokeWidth={1.7} /></span>
                <span className="home-action-copy"><strong>{title}</strong><small>{description}</small></span>
                <span className="home-action-arrow"><ArrowUpRight size={20} /></span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="home-process page-container">
        <div className="home-process-heading"><h2>Ремонт без<br /><em>неожиданностей.</em></h2></div>
        <div className="home-process-steps">
          <article><span>Диагностика</span><p>Разбираемся, что случилось с устройством, и объясняем причину.</p></article>
          <article><span>Согласование</span><p>До начала работ сообщаем стоимость и сроки.</p></article>
          <article><span>Проверка</span><p>Проверяем результат перед тем, как вернуть устройство.</p></article>
        </div>
      </section>

      <section className="home-bottom-cta page-container">
        <div><h2>Есть что починить?</h2><p>Оставьте заявку — подскажем, с чего начать.</p></div>
        <Link to="/booking" className="home-primary-button">Записаться в сервис <ArrowUpRight size={19} /></Link>
      </section>
    </>
  )
}
