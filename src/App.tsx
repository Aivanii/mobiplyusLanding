import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Theme, ThemeMode } from './lib/types'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { Header, Footer } from './components/SiteShell'
import HomePage from './pages/HomePage'
import StatusPage from './pages/StatusPage'
import PricesPage from './pages/PricesPage'
import AccessoriesPage from './pages/AccessoriesPage'
import PartsPage from './pages/PartsPage'
import BookingPage from './pages/BookingPage'
import LegalPage from './pages/LegalPage'
import AnalyticsConsentBanner from './components/AnalyticsConsentBanner'
import { trackEvent } from './lib/analytics'

const pageSeo: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Моби+ — ремонт смартфонов и техники',
    description: 'Сервисный центр Моби+. Онлайн-запись на ремонт смартфонов и другой техники, цены на работы, проверка статуса заказа, аксессуары и запчасти.',
  },
  '/booking': {
    title: 'Запись на ремонт — Моби+',
    description: 'Оставьте онлайн-заявку на ремонт смартфона или другой техники в сервисном центре Моби+.',
  },
  '/prices': {
    title: 'Цены на ремонт телефонов и техники — Моби+',
    description: 'Подберите тип устройства, бренд и модель, чтобы посмотреть доступные работы и цены на ремонт.',
  },
  '/status': {
    title: 'Проверить статус ремонта — Моби+',
    description: 'Узнайте текущий статус заказа на ремонт устройства в сервисном центре Моби+.',
  },
  '/accessories': {
    title: 'Аксессуары — Моби+',
    description: 'Каталог аксессуаров и информация о наличии товаров в сервисном центре Моби+.',
  },
  '/parts': {
    title: 'Запчасти — Моби+',
    description: 'Каталог запчастей и проверка наличия деталей для ремонта техники в Моби+.',
  },
  '/privacy': {
    title: 'Политика конфиденциальности — Моби+',
    description: 'Информация об обработке и защите персональных данных пользователей сайта Моби+.',
  },
  '/consent': {
    title: 'Согласие на обработку данных — Моби+',
    description: 'Условия согласия на обработку персональных данных при использовании сайта Моби+.',
  },
  '/terms': {
    title: 'Условия использования — Моби+',
    description: 'Условия использования сайта и онлайн-сервисов Моби+.',
  },
}

function updatePageSeo(pathname: string) {
  const page = pageSeo[pathname] || { title: 'Страница не найдена — Моби+', description: 'Запрошенная страница не найдена. Вернитесь на главную страницу Моби+.' }
  document.title = page.title

  const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
    let element = document.head.querySelector<HTMLMetaElement>(selector)
    if (!element) {
      element = document.createElement('meta')
      element.setAttribute(attribute, key)
      document.head.appendChild(element)
    }
    element.content = content
  }

  setMeta('meta[name="description"]', 'name', 'description', page.description)
  setMeta('meta[property="og:title"]', 'property', 'og:title', page.title)
  setMeta('meta[property="og:description"]', 'property', 'og:description', page.description)
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', page.title)
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', page.description)
}

const getSystemTheme = (): Theme => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

function getInitialThemeMode(): ThemeMode {
  const saved = localStorage.getItem('mobiplus-theme-mode')
  return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system'
}

function AnalyticsTracker() {
  const location = useLocation()
  useEffect(() => {
    updatePageSeo(location.pathname)
    trackEvent('page_view', location.pathname)
  }, [location.pathname])
  return null
}

function ScrollToTop() {
  const location = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])

  return null
}

function RouteMotion({ children }: { children: ReactNode }) {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.main key={location.pathname} className="page-transition" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .32, ease: [0.22, 1, 0.36, 1] }}>
        {children}
      </motion.main>
    </AnimatePresence>
  )
}

function NotFoundPage() {
  return (
    <div className="inner-page page-container not-found-page">
      <span className="not-found-code">404</span>
      <h1>Страница не найдена</h1>
      <p>Возможно, адрес изменился или страница больше не существует. Проверьте ссылку или вернитесь на главную.</p>
      <Link to="/" className="button button-primary">На главную</Link>
    </div>
  )
}

export default function App() {
  const [themeMode, setThemeMode] = useState(getInitialThemeMode)
  const [systemTheme, setSystemTheme] = useState(getSystemTheme)
  const theme = themeMode === 'system' ? systemTheme : themeMode

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const updateSystemTheme = (event: MediaQueryListEvent) => setSystemTheme(event.matches ? 'dark' : 'light')
    if (media.addEventListener) media.addEventListener('change', updateSystemTheme)
    else media.addListener(updateSystemTheme)
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', updateSystemTheme)
      else media.removeListener(updateSystemTheme)
    }
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#11111a' : '#f5f4f9')
  }, [theme])

  const cycleTheme = () => {
    const next = themeMode === 'system'
      ? 'light'
      : themeMode === 'light'
        ? 'dark'
        : 'system'
    localStorage.setItem('mobiplus-theme-mode', next)
    setThemeMode(next)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
      <div className="ambient ambient--one" /><div className="ambient ambient--two" />
      <Header theme={theme} themeMode={themeMode} onCycleTheme={cycleTheme} />
      <ScrollToTop />
      <AnalyticsTracker />
      <RouteMotion>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/prices" element={<PricesPage />} />
          <Route path="/accessories" element={<AccessoriesPage />} />
          <Route path="/parts" element={<PartsPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/consent" element={<LegalPage kind="consent" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </RouteMotion>
      <Footer theme={theme} />
      <AnalyticsConsentBanner />
      </div>
    </MotionConfig>
  )
}
