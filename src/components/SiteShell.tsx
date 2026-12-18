import React, { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Theme, ThemeMode } from '../lib/types'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, ChevronDown, Menu, MessageCircle, MessagesSquare, Moon, Phone, Send, Sun, X } from 'lucide-react'
import { LEGAL_OPERATOR } from '../lib/legal'
import { trackEvent } from '../lib/analytics'
import { BRAND_LOGO_DARK_URL, BRAND_LOGO_URL } from '../lib/branding'

const links = [
  { to: '/', label: 'Главная' },
  { to: '/prices', label: 'Цены' },
  { to: '/accessories', label: 'Аксессуары' },
  { to: '/parts', label: 'Запчасти' },
  { to: '/status', label: 'Мой заказ' },
]

interface HeaderProps { theme: Theme; themeMode: ThemeMode; onCycleTheme: () => void }

function NavigationItems({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const location = useLocation()
  const items = mobile ? [...links, { to: '/booking', label: 'Запись на ремонт' }] : links

  return (
    <>
      {items.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={() => {
            const eventTarget = to === '/status' ? 'status' : to === '/' ? 'home' : to.slice(1)
            trackEvent('click', location.pathname, eventTarget)
            onNavigate?.()
          }}
          className={({ isActive }) => `${mobile ? 'mobile-nav-link' : 'nav-link'} ${isActive ? 'is-active' : ''}`}
        >
          {label}
        </NavLink>
      ))}
      {mobile && (
        <a href="tel:+73833835090" className="mobile-nav-link mobile-nav-phone" onClick={() => trackEvent('click', location.pathname, 'phone')}>
          <Phone size={17} />+7 (383) 383‒50‒90
        </a>
      )}
    </>
  )
}

export function Header({ theme, themeMode, onCycleTheme }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-lockup" onClick={closeMenu} aria-label="Моби+ — главная">
          <span className={`brand-logo-stack brand-logo-image--full ${theme === 'dark' ? 'is-dark' : 'is-light'}`}>
            <img className="brand-logo-image brand-logo-image--light" src={BRAND_LOGO_URL} alt="Моби+" />
            <img className="brand-logo-image brand-logo-image--dark" src={BRAND_LOGO_DARK_URL} alt="" aria-hidden="true" />
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Основное меню">
          <NavigationItems />
        </nav>

        <div className="header-actions">
          <button type="button" className="theme-toggle" onClick={onCycleTheme} aria-label={`Включить ${theme === 'dark' ? 'светлую' : 'тёмную'} тему`} title="Переключить тему">
            {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <a href="tel:+73833835090" className="header-phone" aria-label="Позвонить по номеру +7 (383) 383‒50‒90" onClick={() => trackEvent('click', location.pathname, 'phone')}>
            <Phone size={17} />
            <span>+7 (383) 383‒50‒90</span>
          </a>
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
          <motion.nav
            className="mobile-menu"
            aria-label="Основное меню"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: .18 }}
          >
            <NavigationItems mobile onNavigate={closeMenu} />
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

export function Footer({ theme }: { theme: Theme }) {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand">
          <Link to="/" className="brand-lockup brand-lockup--footer">
            <span className={`brand-logo-stack brand-logo-image--full ${theme === 'dark' ? 'is-dark' : 'is-light'}`}>
            <img className="brand-logo-image brand-logo-image--light" src={BRAND_LOGO_URL} alt="Моби+" />
            <img className="brand-logo-image brand-logo-image--dark" src={BRAND_LOGO_DARK_URL} alt="" aria-hidden="true" />
          </span>
          </Link>
          <p className="footer-note">Ремонтируем технику и помогаем<br />ей снова работать каждый день.</p>
          <div className="footer-contact">
            <a href="tel:+73833835090"><Phone size={16} />{LEGAL_OPERATOR.phone}</a>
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
          </div>
          <div className="footer-legal">
            <span className="footer-label">Документы</span>
            <Link to="/privacy">Политика обработки данных</Link>
            <Link to="/consent">Согласие на обработку данных</Link>
            <Link to="/terms">Правила использования сайта</Link>
          </div>
          <div className="footer-social-links">
            <span className="footer-label">Мы на связи</span>
            <a href="https://t.me/mobiplyus" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_telegram')}><Send size={16} />Telegram</a>
            <a href="https://t.me/mobiplyus_bot" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_telegram_bot')}><Send size={16} />Telegram-бот</a>
            <a href="https://wa.me/79231775090" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_whatsapp')}><MessageCircle size={16} />WhatsApp</a>
            <a href="https://vk.com/mobiplyus" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_vk')}><MessagesSquare size={16} />ВКонтакте</a>
            <a href="https://max.ru/u/f9LHodD0cOJttbTwfTZpRqR64xaUN8g7uAr9FM4toq12n4vuFOxtZ3T-AVs" target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('click', window.location.pathname, 'social_max')}><MessagesSquare size={16} />MAX</a>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Моби+</span>
      </div>
    </footer>
  )
}

interface PageIntroProps { title: ReactNode; description?: string }

export function CustomSelect({ value, options, onChange, placeholder = 'Выберите вариант', disabled = false, leading }: {
  value: string
  options: { value: string; label: string; description?: string }[]
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  leading?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const selected = options.find((option) => option.value === value)
  const selectOption = (nextValue: string) => {
    setOpen(false)
    onChange(nextValue)
  }
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false) }
    const keydown = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', keydown)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', keydown) }
  }, [open])
  return <div className={`custom-select ${open ? 'is-open' : ''}`} ref={rootRef}>
    <button type="button" className="custom-select-trigger" aria-haspopup="listbox" aria-expanded={open} disabled={disabled} onClick={() => setOpen((current) => !current)}>
      {leading && <span className="custom-select-leading">{leading}</span>}
      <span className={`custom-select-value ${selected ? '' : 'is-placeholder'}`}>
        <span className="custom-select-option-label">{selected?.label || placeholder}</span>
        {selected?.description && <small className="custom-select-option-description">{selected.description}</small>}
      </span>
      <ChevronDown size={16} className="custom-select-chevron" />
    </button>
    {open && <div className="custom-select-menu" role="listbox">{options.map((option) => <button type="button" role="option" aria-selected={option.value === value} key={option.value} className={`custom-select-option ${option.value === value ? 'is-selected' : ''}`} onClick={() => selectOption(option.value)}><span className="custom-select-option-copy">
        <span className="custom-select-option-label">{option.label}</span>
        {option.description && <small className="custom-select-option-description">{option.description}</small>}
      </span>{option.value === value && <span className="custom-select-check">✓</span>}</button>)}</div>}
  </div>
}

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
