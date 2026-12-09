import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react'

const links = [
  { to: '/prices', label: 'Прайс' },
  { to: '/accessories', label: 'Аксессуары' },
  { to: '/status', label: 'Статус заказа' },
]

export function Header({ theme, onToggleTheme }) {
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

        <nav className="desktop-nav" aria-label="Основная навигация">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button type="button" className="theme-toggle" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            <span>{theme === 'dark' ? 'Светлая' : 'Тёмная'}</span>
          </button>
          <Link to="/booking" className="header-book">Записаться <ArrowUpRight size={15} /></Link>
          <button className="mobile-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .18 }}>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={closeMenu} className={() => `mobile-nav-link ${location.pathname === link.to ? 'is-active' : ''}`}>
                {link.label}<ArrowDownRight size={17} />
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

export function PageIntro({ index, eyebrow, title, description, aside }) {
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

export function Field({ label, hint, children, className = '' }) {
  return <label className={`field ${className}`}><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>
}

export function FormError({ children }) {
  return children ? <div className="form-error" role="alert">{children}</div> : null
}

export function LoadingLine({ label = 'Загружаем данные' }) {
  return <div className="loading-line"><span className="loading-dot" />{label}<span className="loading-track"><i /></span></div>
}
