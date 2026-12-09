import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, BatteryCharging, CalendarDays, CheckCircle2, ClipboardCheck, MapPin, Package, ShieldCheck, Smartphone, Wrench } from 'lucide-react'

type ActionTone = 'dark' | 'light' | 'accent'
interface ServiceAction { title: string; description: string; to: string; icon: LucideIcon; tone: ActionTone }

const actions: ServiceAction[] = [
  { title: 'Записаться на ремонт', description: 'Выберите филиал и удобное время визита.', to: '/booking', icon: CalendarDays, tone: 'dark' },
  { title: 'Проверить заказ', description: 'Посмотрите, на каком этапе ремонт.', to: '/status', icon: ClipboardCheck, tone: 'light' },
  { title: 'Узнать стоимость', description: 'Найдите работу и цену для своей модели.', to: '/prices', icon: Wrench, tone: 'accent' },
  { title: 'Выбрать аксессуары', description: 'Посмотрите, что есть в наличии в филиалах.', to: '/accessories', icon: Package, tone: 'light' },
]

export default function HomePage() {
  return (
    <>
      <section className="home-hero page-container">
        <motion.div className="home-hero-copy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
          <div className="home-kicker"><span />Сервисный центр MobiPlus · Новосибирск</div>
          <h1>Снова<br /><em>в строю.</em></h1>
          <p className="home-hero-description">Чиним смартфоны и другую технику. Сначала находим причину, согласуем стоимость и только потом приступаем к ремонту.</p>
          <div className="home-hero-actions">
            <Link to="/booking" className="home-primary-button">Записаться на ремонт <ArrowUpRight size={19} /></Link>
            <Link to="/status" className="home-secondary-link">Проверить заказ <ArrowRight size={17} /></Link>
          </div>
          <div className="home-location"><MapPin size={17} /><span>Работаем в Новосибирске</span></div>
        </motion.div>

        <motion.div className="home-hero-art" initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .7, delay: .08 }}>
          <div className="repair-bench">
            <div className="repair-bench-sheet" />
            <div className="repair-phone">
              <div className="repair-phone-camera" />
              <div className="repair-phone-screen">
                <div className="repair-screen-glow" />
                <Smartphone size={62} strokeWidth={1.15} />
                <span className="repair-screen-line" />
                <span className="repair-screen-line repair-screen-line--short" />
              </div>
              <div className="repair-phone-button" />
            </div>
            <div className="repair-tool repair-tool--left"><Wrench size={74} strokeWidth={1.25} /></div>
            <div className="repair-tool repair-tool--right"><BatteryCharging size={43} strokeWidth={1.4} /></div>
            <div className="repair-screws"><i /><i /><i /><i /><i /><i /></div>
            <div className="repair-check-card"><ShieldCheck size={24} /><span>Проверяем устройство<br />перед выдачей</span></div>
          </div>
        </motion.div>
      </section>

      <section className="home-actions-section page-container">
        <div className="home-section-heading">
          <div><span className="home-section-kicker">СЕРВИС ОНЛАЙН</span><h2>Чем помочь?</h2></div>
          <p>Все нужные действия — без звонков и поиска по сайту.</p>
        </div>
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
        <div className="home-process-heading">
          <span className="home-section-kicker">ПОНЯТНЫЙ ПРОЦЕСС</span>
          <h2>Ремонт без<br /><em>неожиданностей.</em></h2>
        </div>
        <div className="home-process-steps">
          <article><span>Диагностика</span><p>Разбираемся, что случилось с устройством, и объясняем причину.</p></article>
          <article><span>Согласование</span><p>До начала работ сообщаем стоимость и сроки. Никаких сюрпризов.</p></article>
          <article><span>Проверка</span><p>Проверяем результат и только после этого возвращаем устройство.</p></article>
        </div>
      </section>

      <section className="home-bottom-cta page-container">
        <div><span className="home-section-kicker">МОЖЕМ ПОМОЧЬ</span><h2>Есть что починить?</h2><p>Оставьте заявку — подскажем, с чего начать.</p></div>
        <Link to="/booking" className="home-primary-button">Записаться в сервис <ArrowUpRight size={19} /></Link>
      </section>
    </>
  )
}
