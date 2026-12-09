import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Theme, ThemeMode } from '../lib/types'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, CalendarDays, Menu, Moon, Package, ScanSearch, Sun, Wrench, X } from 'lucide-react'

const links = [
  { to: '/prices', label: 'Цены на ремонт', icon: Wrench },
  { to: '/accessories', label: 'Аксессуары', icon: Package },
  { to: '/status', label: 'Мой заказ', icon: ScanSearch },
]

const pageNames: Record<string, string> = {
  '/': 'Главная',
  '/prices': 'Цены на ремонт',
  '/accessories': 'Аксессуары',
  '/status': 'Мой заказ',
  '/booking': 'Запись на ремонт',
  '/privacy': 'Политика данных',
  '/consent': 'Согласие на обработку данных',
  '/terms': 'Правила сайта',
}

interface HeaderProps { theme: Theme; themeMode: ThemeMode; onCycleTheme: () => void }

export function Header({ theme, themeMode, onCycleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const closeMenu = () => setMenuOpen(false)
  const currentPage = pageNames[location.pathname] || 'Страница сайта'

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-lockup" onClick={closeMenu} aria-label="MobiPlus — главная">
          <span className="brand-symbol"><span /><span /></span>
          <span className="brand-word">mobi<span>plus</span><sup>®</sup></span>
        </Link>

        <span className="header-current-page"><i />{currentPage}</span>
        <nav className="desktop-nav" aria-label="Основное меню">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="theme-toggle" onClick={onCycleTheme} aria-label={`Сменить тему. Сейчас: ${themeMode === 'system' ? 'системная' : themeMode === 'dark' ? 'тёмная' : 'светлая'}`} title={themeMode === 'system' ? 'Тема устройства' : 'Ручной выбор темы'}>
            {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
            <span>{themeMode === 'system' ? 'Авто' : themeMode === 'dark' ? 'Тёмная' : 'Светлая'}</span>
          </button>
          <Link to="/booking" className={`header-book ${location.pathname === '/booking' ? 'is-active' : ''}`} aria-label="Записаться на ремонт" onClick={closeMenu}>
            <CalendarDays size={18} />
            <span>Запись</span>
          </Link>
          <button className="mobile-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }}>
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} onClick={closeMenu} className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
                <Icon size={18} />{label}<ArrowDownRight size={17} />
              </NavLink>
            ))}
            <NavLink to="/booking" onClick={closeMenu} className={({ isActive }) => `mobile-nav-link ${isActive ? 'is-active' : ''}`}>
              <CalendarDays size={18} />Запись на ремонт<ArrowDownRight size={17} />
            </NavLink>
          </motion.div>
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
            <span className="brand-symbol"><span /><span /></span>
            <span className="brand-word">mobi<span>plus</span><sup>®</sup></span>
          </Link>
          <p className="footer-note">Ремонтируем технику и помогаем<br />ей снова работать каждый день.</p>
        </div>
        <div className="footer-links">
          <div>
            <span className="footer-label">СЕРВИС</span>
            <Link to="/booking">Запись на ремонт</Link>
            <Link to="/status">Статус заказа</Link>
            <Link to="/prices">Цены</Link>
            <Link to="/accessories">Аксессуары</Link>
          </div>
          <div className="footer-legal">
            <span className="footer-label">ДОКУМЕНТЫ</span>
            <Link to="/privacy">Политика обработки данных</Link>
            <Link to="/consent">Согласие на обработку данных</Link>
            <Link to="/terms">Правила использования сайта</Link>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} MOBIPLUS</span>
        <span>Новосибирск</span>
      </div>
    </footer>
  )
}

interface PageIntroProps { index: string; eyebrow: string; title: ReactNode; description?: string; aside?: ReactNode }

export function PageIntro({ index, eyebrow, title, description, aside }: PageIntroProps) {
  return (
    <div className="page-intro">
      <div className="page-intro__main">
        <div className="eyebrow"><span>{index}</span><i />{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {aside && <div className="page-intro__aside">{aside}</div>}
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
