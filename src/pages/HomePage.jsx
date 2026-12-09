import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronRight, Clock3, MapPin, ScanLine, ShieldCheck, Smartphone, Wrench, Zap } from 'lucide-react'

const reveal = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: .65, ease: [0.22, 1, 0.36, 1] } },
}

const tools = [
  { id: '01', icon: ScanLine, title: 'Где мой заказ?', text: 'Узнайте, что происходит с устройством прямо сейчас.', to: '/status', action: 'Проверить статус', tone: 'violet' },
  { id: '02', icon: Wrench, title: 'Сколько стоит ремонт?', text: 'Подберите устройство и посмотрите цены на работы.', to: '/prices', action: 'Открыть прайс', tone: 'orange' },
  { id: '03', icon: Zap, title: 'Нужен аксессуар', text: 'Найдите нужную вещь и проверьте наличие в филиалах.', to: '/accessories', action: 'Смотреть наличие', tone: 'mint' },
]

export default function HomePage() {
  return (
    <>
      <section className="hero-section page-container">
        <div className="hero-index"><span>01 / СЕРВИС, КОТОРЫЙ РЯДОМ</span><i /></div>
        <div className="hero-grid">
          <motion.div className="hero-copy" initial="hidden" animate="show" variants={reveal}>
            <div className="eyebrow eyebrow--hero"><span>МЕНЬШЕ ОЖИДАНИЯ. БОЛЬШЕ ДЕЛА.</span><i /></div>
            <h1>Техника снова <em>в деле.</em></h1>
            <p className="hero-description">Ремонтируем, подбираем, возвращаем к жизни. Всё, что нужно вашей технике — в одном месте.</p>
            <div className="hero-buttons">
              <Link to="/booking" className="button button-primary">Записаться на ремонт <ArrowUpRight size={17} /></Link>
              <Link to="/status" className="button button-quiet">Проверить заказ <ArrowRight size={16} /></Link>
            </div>
            <div className="hero-footnote"><span className="live-dot" />Принимаем технику каждый день <span className="footnote-separator">/</span> Работаем по Новосибирску</div>
          </motion.div>

          <motion.div className="hero-art" initial={{ opacity: 0, scale: .94, rotate: 2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: .9, delay: .12, ease: [0.22, 1, 0.36, 1] }}>
            <div className="hero-orbit hero-orbit--one" /><div className="hero-orbit hero-orbit--two" />
            <div className="hero-art-caption"><span>MP / LAB</span><span>REPAIR STUDIO — 2026</span></div>
            <div className="device-stage">
              <div className="device-shadow" />
              <div className="device-device">
                <div className="device-side-button device-side-button--one" /><div className="device-side-button device-side-button--two" />
                <div className="device-screen">
                  <div className="screen-top"><span>9:41</span><span className="screen-camera" /><span>•••</span></div>
                  <div className="screen-greeting">Добрый день<span>!</span></div>
                  <div className="screen-line screen-line--long" /><div className="screen-line screen-line--short" />
                  <div className="screen-widget"><div className="widget-spark"><i /><i /><i /><i /><i /><i /><i /></div><div><span>DEVICE HEALTH</span><b>98<small>%</small></b></div></div>
                  <div className="screen-bottom"><span /><span /><span /><span /></div>
                </div>
              </div>
              <div className="floating-label floating-label--top"><span className="floating-label-icon"><ShieldCheck size={17} /></span><span><b>Проверено</b><small>Каждая деталь на месте</small></span><i>↗</i></div>
              <div className="floating-label floating-label--bottom"><span className="floating-label-icon floating-label-icon--dark"><Wrench size={16} /></span><span><b>Точная диагностика</b><small>Без лишних обещаний</small></span><i>✳</i></div>
            </div>
            <div className="hero-vertical-note">GOOD CARE / REAL PEOPLE / MOBIPLUS</div>
            <div className="hero-art-stamp"><span>М</span><small>ТВОЙ СЕРВИС-<br />ПАРТНЁР</small></div>
          </motion.div>
        </div>
        <div className="hero-scroll-cue"><span>ЛИСТАЙТЕ НИЖЕ</span><ArrowDown size={14} /></div>
      </section>

      <section className="signal-strip page-container">
        <div className="signal-label">ХОРОШИЙ СЕРВИС<br />ВИДНО В ДЕТАЛЯХ</div>
        <div className="signal-item"><strong>01<span>.</span></strong><span>Понятная стоимость<br />до начала работ</span></div>
        <div className="signal-item"><strong>02<span>.</span></strong><span>Контроль статуса<br />без звонков</span></div>
        <div className="signal-item"><strong>03<span>.</span></strong><span>Филиалы рядом<br />с привычными маршрутами</span></div>
        <div className="signal-mark">MP<span>✳</span></div>
      </section>

      <section className="tools-section page-container">
        <div className="section-heading-row">
          <div><div className="eyebrow"><span>СЕРВИС В ПАРУ КАСАНИЙ</span><i /></div><h2>С чего начнём<span>?</span></h2></div>
          <p>Нужный инструмент — без долгих поисков по сайту. Выберите, что хотите сделать.</p>
        </div>
        <div className="tool-grid">
          {tools.map((tool, index) => {
            const Icon = tool.icon
            return (
              <motion.div key={tool.id} className={`tool-card tool-card--${tool.tone}`} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .55, delay: index * .08 }}>
                <div className="tool-card-top"><span className="tool-number">{tool.id} / 03</span><div className="tool-icon"><Icon size={20} strokeWidth={1.8} /></div></div>
                <h3>{tool.title}</h3><p>{tool.text}</p>
                <Link to={tool.to} className="tool-action">{tool.action}<span><ArrowUpRight size={17} /></span></Link>
                <div className="tool-card-decoration">{tool.id}</div>
              </motion.div>
            )
          })}
        </div>
      </section>

      <section className="booking-feature page-container">
        <div className="booking-feature-panel">
          <div className="feature-topline"><span>04 / ОНЛАЙН-ЗАПИСЬ</span><span>НЕ НУЖНО ЗВОНИТЬ</span></div>
          <div className="feature-main">
            <div><div className="eyebrow eyebrow--inverse"><span>ВАША ТЕХНИКА В НАДЁЖНЫХ РУКАХ</span><i /></div><h2>Пока вы заняты<br /><em>своим делом.</em></h2><p>Выберите удобный филиал и время. Мы подготовимся к вашему визиту заранее.</p><Link to="/booking" className="button button-light">Выбрать время <ArrowUpRight size={17} /></Link></div>
            <div className="feature-visual">
              <div className="feature-date-card"><span>СЛЕДУЮЩИЙ ШАГ</span><b>Выберите<br />удобное время</b><div className="calendar-line"><span>ПН</span><span>ВТ</span><span>СР</span><span>ЧТ</span><span>ПТ</span></div><div className="calendar-dates"><i>08</i><i>09</i><i className="is-selected">10</i><i>11</i><i>12</i></div><div className="calendar-foot"><Clock3 size={13} /> Подтверждение сразу после отправки</div></div>
              <div className="feature-orbit" /><div className="feature-spark">✳</div>
            </div>
          </div>
          <div className="feature-bottomline"><span>СОХРАНИТЕ ВРЕМЯ ДЛЯ ВАЖНОГО</span><span>MAKE IT WORK AGAIN <ArrowUpRight size={13} /></span></div>
        </div>
      </section>

      <section className="home-bottom page-container">
        <div className="bottom-note"><MapPin size={16} /><span>НОВОСИБИРСК</span><i /></div>
        <div className="bottom-cta"><h2>Есть вопрос?<br /><em>Начните с нас.</em></h2><Link to="/booking" className="round-cta" aria-label="Записаться на ремонт"><ArrowUpRight size={28} /></Link></div>
        <div className="bottom-micro"><span>WE FIX. YOU MOVE.</span><span>MOBIPLUS / CUSTOMER SPACE</span></div>
      </section>
    </>
  )
}
