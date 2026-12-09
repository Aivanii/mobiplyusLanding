import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Clock3, MapPin, Package, ScanSearch, ShieldCheck, Wrench } from 'lucide-react'

interface ServiceRoute { number: string; tag: string; title: ReactNode; description: string; link: string; to: string; icon: LucideIcon; className: string }

const routes: ServiceRoute[] = [
  {
    number: '01',
    tag: 'СЛЕДИТЬ',
    title: <>Где моя<br />техника?</>,
    description: 'Путь устройства — от приёмки до выдачи.',
    link: 'Проверить заказ',
    to: '/status',
    icon: ScanSearch,
    className: 'service-route--status',
  },
  {
    number: '02',
    tag: 'УЗНАТЬ',
    title: <>Стоимость<br />ремонта</>,
    description: 'Работы и цены для вашей модели.',
    link: 'Открыть прайс',
    to: '/prices',
    icon: Wrench,
    className: 'service-route--price',
  },
  {
    number: '03',
    tag: 'НАЙТИ',
    title: <>Аксессуары<br />рядом</>,
    description: 'Что есть в наличии в наших точках.',
    link: 'Посмотреть',
    to: '/accessories',
    icon: Package,
    className: 'service-route--accessories',
  },
]

export default function HomePage() {
  return (
    <>
      <section className="editorial-hero page-container">
        <div className="editorial-topline">
          <div className="editorial-edition"><span>MP</span> / СЕРВИСНАЯ СРЕДА</div>
          <div className="editorial-location"><MapPin size={13} /> НОВОСИБИРСК <i /> РАБОТАЕМ КАЖДЫЙ ДЕНЬ</div>
          <div className="editorial-index">№ 001—026</div>
        </div>

        <div className="editorial-hero-grid">
          <motion.div className="editorial-heading" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .7, ease: [0.22, 1, 0.36, 1] }}>
            <div className="editorial-overline"><span className="editorial-overline-mark" /> НЕ ПРОСТО РЕМОНТ. ЗАБОТА О ТЕХНИКЕ.</div>
            <h1>Снова<br />в <em>строю.</em></h1>
            <div className="editorial-heading-bottom">
              <p>Возвращаем устройствам жизнь. Честно диагностируем, аккуратно ремонтируем и остаёмся на связи на каждом этапе.</p>
              <Link to="/booking" className="editorial-cta">Записаться на ремонт <ArrowUpRight size={19} /></Link>
            </div>
            <div className="editorial-side-index"><span>01</span><i /> MOBIPLUS / CUSTOMER CARE</div>
          </motion.div>

          <motion.div className="editorial-visual" initial={{ opacity: 0, scale: .96, rotate: 1.5 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: .9, delay: .12, ease: [0.22, 1, 0.36, 1] }}>
            <div className="visual-disc"><span className="visual-disc-label visual-disc-label--top">REPAIR / RESTORE / REPEAT</span><span className="visual-disc-label visual-disc-label--bottom">MADE TO WORK AGAIN</span></div>
            <div className="visual-crosshair visual-crosshair--one" /><div className="visual-crosshair visual-crosshair--two" />
            <div className="visual-phone">
              <div className="visual-phone-side" />
              <div className="visual-phone-screen">
                <div className="visual-phone-top"><span>09:41</span><i /><span>•••</span></div>
                <div className="visual-phone-orb"><span>MP</span><i /></div>
                <div className="visual-phone-title">Всё снова<br /><b>работает.</b></div>
                <div className="visual-phone-lines"><i /><i /><i /></div>
                <div className="visual-phone-status"><span>DEVICE CHECK</span><b>98<small>%</small></b><i /></div>
                <div className="visual-phone-footer"><span>ПРОВЕРЕНО</span><ShieldCheck size={14} /></div>
              </div>
            </div>
            <div className="visual-ticket">
              <div className="visual-ticket-top"><span>СЕРВИС / 001</span><span className="visual-live"><i /> ONLINE</span></div>
              <div className="visual-ticket-label">Всё под контролем</div>
              <div className="visual-ticket-bottom"><span>СТАТУС ВАШЕГО ЗАКАЗА</span><Link to="/status" aria-label="Проверить статус заказа"><ArrowUpRight size={18} /></Link></div>
            </div>
            <div className="visual-sticker"><span>CARE</span><b>✳</b><small>НЕ ТЕРЯЕМ<br />ВАШУ СВЯЗЬ</small></div>
            <div className="visual-coordinate">54°59′N<br />82°54′E</div>
          </motion.div>
        </div>
        <div className="editorial-bottomline"><span>ПОДХОДИМ К ТЕХНИКЕ С УМОМ</span><span>SCROLL TO EXPLORE <ArrowDownRight size={14} /></span></div>
      </section>

      <section className="service-routes page-container">
        <div className="routes-heading">
          <div className="routes-heading-mark">02 <i /> НАВИГАЦИЯ ПО СЕРВИСУ</div>
          <h2>Выберите<br /><em>свой маршрут.</em></h2>
          <p>Три простых способа решить вопрос с техникой — без лишних шагов.</p>
        </div>
        <div className="service-route-grid">
          {routes.map(({ number, tag, title, description, link, to, icon: Icon, className }, index) => (
            <motion.div key={number} className={`service-route ${className}`} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .58, delay: index * .09 }}>
              <Link to={to} className="service-route-link">
                <div className="service-route-top"><span>{number} / {tag}</span><Icon size={20} strokeWidth={1.55} /></div>
                <h3>{title}</h3>
                <p>{description}</p>
                <div className="service-route-bottom"><span>{link}</span><i><ArrowUpRight size={18} /></i></div>
                <span className="service-route-ghost">{number}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="studio-note page-container">
        <div className="studio-note-index"><span>03</span><i /> НАШ ПОДХОД</div>
        <div className="studio-note-main">
          <h2>Сервис — это<br />точность, а не <em>обещания.</em></h2>
          <div className="studio-note-list">
            <div><span>01</span><b>Сначала разобраться</b><small>Диагностика до начала работ.</small></div>
            <div><span>02</span><b>Объяснить по-человечески</b><small>Стоимость и решение без сюрпризов.</small></div>
            <div><span>03</span><b>Довести до результата</b><small>Проверка устройства перед выдачей.</small></div>
          </div>
        </div>
      </section>

      <section className="booking-baton page-container">
        <div className="booking-baton-index"><span>04 / ВАШ СЛЕДУЮЩИЙ ШАГ</span><span>NO CALLS NEEDED</span></div>
        <div className="booking-baton-content">
          <div><div className="booking-baton-eyebrow"><Clock3 size={14} /> ВЫБЕРИТЕ УДОБНОЕ ВРЕМЯ</div><h2>Пусть техника<br /><em>подождёт нас.</em></h2><p>Оставьте заявку онлайн — мы подготовимся к вашему визиту.</p><Link to="/booking" className="booking-baton-link">Записаться в сервис <ArrowUpRight size={18} /></Link></div>
          <div className="booking-baton-art"><div className="booking-baton-ring booking-baton-ring--one" /><div className="booking-baton-ring booking-baton-ring--two" /><div className="booking-baton-core"><Wrench size={34} strokeWidth={1.15} /></div><span className="booking-baton-art-note">BOOK / REPAIR / RETURN</span></div>
        </div>
        <div className="booking-baton-bottom"><span>MOBIPLUS / REPAIR STUDIO</span><span>54°59′N — 82°54′E</span></div>
      </section>
    </>
  )
}
