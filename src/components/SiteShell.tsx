import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Theme, ThemeMode } from '../lib/types'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Menu, MessageCircle, MessagesSquare, Moon, Phone, Send, Sun, X } from 'lucide-react'
import { LEGAL_OPERATOR } from '../lib/legal'
import { trackEvent } from '../lib/analytics'
import { openAnalyticsSettings } from './AnalyticsConsentBanner'
import { BRAND_LOGO_URL } from '../lib/branding'

const links = [
  { to: '/', label: 'Главная' },
  { to: '/prices', label: 'Цены' },
  { to: '/accessories', label: 'Аксессуары' },
  { to: '/parts', label: 'Запчасти' },
  { to: '/status', label: 'Мой заказ' },
  { to: '/branches', label: 'Филиалы' },
]

interface HeaderProps { theme: Theme; themeMode: ThemeMode; onCycleTheme: () => void }

export function Header({ theme, themeMode, onCycleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-lockup" onClick={closeMenu} aria-label="Моби+ — главная">
          <span className="brand-symbol"><img className="brand-logo-image" src={BRAND_LOGO_URL} alt="Логотип Моби+" /></span>
          <span className="brand-word">Моби<span>+</span></span>
        </Link>

        <nav className="desktop-nav" aria-label="Основное меню">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => trackEvent('click', location.pathname, to === '/status' ? 'status' : to === '/' ? 'home' : to.slice(1))} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="theme-toggle" onClick={onCycleTheme} aria-label={`Сменить тему. Сейчас: ${themeMode === 'system' ? 'системная' : themeMode === 'dark' ? 'тёмная' : 'светлая'}`} title={themeMode === 'system' ? 'Тема устройства' : 'Ручной выбор темы'}>
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <Link to="/booking" className={`header-book ${location.pathname === '/booking' ? 'is-active' : ''}`} aria-label="Записаться на ремонт" onClick={() => { trackEvent('click', location.pathname, 'booking'); closeMenu() }}>
            <CalendarDays size={17} />
            <span>Запись на ремонт</span>
          </Link>
          <button className="mobile-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav className="mobile-menu" aria-label="Основное меню" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .18 }}>
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={closeMenu} className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
                {label}
              </NavLink>
            ))}
            <NavLink to="/booking" onClick={closeMenu} className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
              Запись на ремонт
            </NavLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" className="brand-lockup brand-lockup--footer">
            <span className="brand-symbol"><img className="brand-logo-image" src={BRAND_LOGO_URL} alt="Логотип Моби+" /></span>
            <span className="brand-word">Моби<span>+</span></span>
          </Link>
          <p className="footer-note">Ремонтируем технику и помогаем<br />ей снова работать каждый день.</p>
          <div className="footer-contact">
            <a href="tel:+73833890095"><Phone size={16} />{LEGAL_OPERATOR.phone}</a>
            <span>{LEGAL_OPERATOR.phoneHours}</span>
          </div>
        </div>
        <div className="footer-links">
          <div>
            <span className="footer-label">Сервис</span>
            <Link to="/booking" onClick={() => trackEvent('click', window.location.pathname, 'booking')}>Запись на ремонт</Link>
            <Link to="/status" onClick={() => trackEvent('click', window.location.pathname, 'status')}>Статус заказа</Link>
            <Link to="/prices" onClick={() => trackEvent('click', window.location.pathname, 'prices')}>Цены</Link>
            <Link to="/accessories" onClick={() => trackEvent('click', window.location.pathname, 'accessories')}>Аксессуары</Link>
            <Link to="/parts" onClick={() => trackEvent('click', window.location.pathname, 'parts')}>Запчасти</Link>
            <Link to="/branches" onClick={() => trackEvent('click', window.location.pathname, 'branches')}>Филиалы</Link>
          </div>
          <div className="footer-legal">
            <span className="footer-label">Документы</span>
            <Link to="/privacy">Политика обработки данных</Link>
            <Link to="/consent">Согласие на обработку данных</Link>
            <Link to="/terms">Правила использования сайта</Link>
            <button type="button" className="footer-settings-button" onClick={openAnalyticsSettings}>Настройки статистики</button>
          </div>
          <div className="footer-social-links">
            <span className="footer-label">Мы на связи</span>
            <a href="https://t.me/mobiplyus" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_telegram')}><Send size={16} />Telegram</a>
            <a href="https://wa.me/79231775090" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_whatsapp')}><MessageCircle size={16} />WhatsApp</a>
            <a href="https://vk.com/mobiplyus" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_vk')}><MessagesSquare size={16} />ВКонтакте</a>
            <a href="https://max.ru/u/f9LHodD0cOJttbTwfTZpRqR64xaUN8g7uAr9FM4toq12n4vuFOxtZ3T-AVs" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_max')}><MessagesSquare size={16} />MAX</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Моби+</span>
        <span>{LEGAL_OPERATOR.shortName} · ИНН {LEGAL_OPERATOR.inn}</span>
      </div>
    </footer>
  )
}

interface PageIntroProps { title: ReactNode; description?: string }

export function PageIntro({ title, description }: PageIntroProps) {
  return (
    <div className="page-intro">
      <div className="page-intro__main">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </div>
  )
}

interface FieldProps { label: string; hint?: string; children: ReactNode; className?: string }

export function Field({ label, hint, children, className = '' }: FieldProps) {
  return <label className={`field ${className}`}><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>
}

export function FormError({ children }: { children: ReactNode }) {
  return children ? <div className="form-error" role="alert">{children}</div> : null
}

export function LoadingLine({ label = 'Загружаем данные' }: { label?: string }) {
  return <div className="loading-line"><span className="loading-dot" />{label}<span className="loading-track"><i /></span></div>
}
