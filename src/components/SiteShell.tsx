import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Theme, ThemeMode } from '../lib/types'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, CalendarDays, Menu, Moon, Package, ScanSearch, Sun, Wrench, X } from 'lucide-react'

const links = [
  { to: '/prices', label: 'Прайс', icon: Wrench, number: '01' },
  { to: '/accessories', label: 'Аксессуары', icon: Package, number: '02' },
  { to: '/status', label: 'Мой заказ', icon: ScanSearch, number: '03' },
]

interface HeaderProps { theme: Theme; themeMode: ThemeMode; onCycleTheme: () => void }

export function Header({ theme, themeMode, onCycleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-lockup" onClick={closeMenu} aria-label="MobiPlus — главная">
          <span className="brand-symbol"><span /><span /></span>
          <span className="brand-word">mobi<span>plus</span><sup>®</sup></span>
        </Link>

        <span className="rail-caption">НАВИГАЦИЯ</span>
        <nav className="desktop-nav" aria-label="Основная навигация">
          {links.map(({ to, label, icon: Icon, number }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
              <Icon size={19} strokeWidth={1.7} />
              <span>{label}</span>
              <small>{number}</small>
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="theme-toggle" onClick={onCycleTheme} aria-label={`Сменить тему. Сейчас: ${themeMode === 'system' ? 'системная' : themeMode === 'dark' ? 'тёмная' : 'светлая'}`} title={themeMode === 'system' ? 'Тема устройства' : 'Ручной выбор темы'}>
            {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
            <span>{themeMode === 'system' ? 'AUTO' : themeMode === 'dark' ? 'DARK' : 'LIGHT'}</span>
          </button>
          <Link to="/booking" className="header-book" aria-label="Записаться на ремонт" onClick={closeMenu}>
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
              <NavLink key={to} to={to} onClick={closeMenu} className={() => `mobile-nav-link ${location.pathname === to ? 'is-active' : ''}`}>
                <Icon size={17} />{label}<ArrowDownRight size={17} />
              </NavLink>
            ))}
            <Link to="/booking" className="mobile-book" onClick={closeMenu}>Записаться на ремонт <ArrowUpRight size={16} /></Link>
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
        <div>
          <Link to="/" className="brand-lockup brand-lockup--footer">
            <span className="brand-symbol"><span /><span /></span>
            <span className="brand-word">mobi<span>plus</span><sup>®</sup></span>
          </Link>
          <p className="footer-note">Техника должна работать.<br />Мы помогаем ей вернуться в строй.</p>
        </div>
        <div className="footer-links">
          <div><span className="footer-label">СЕРВИС</span><Link to="/booking">Запись на ремонт</Link><Link to="/status">Статус заказа</Link><Link to="/prices">Прайс-лист</Link></div>
          <div><span className="footer-label">МАГАЗИН</span><Link to="/accessories">Аксессуары</Link><Link to="/accessories">Наличие в филиалах</Link></div>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} MOBIPLUS</span><span>Сделано с вниманием к деталям <i>✳</i></span><span className="footer-coordinate">54°59′N / 82°54′E</span></div>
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
