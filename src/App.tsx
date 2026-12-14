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

const SEO_ORIGIN = 'https://mobiplyus.ru'

type PageSeo = { title: string; description: string; canonicalPath: string; robots?: string }

const pageSeo: Record<string, PageSeo> = {
  '/': {
    title: 'Моби+ — ремонт телефонов и техники в Новосибирске',
    description: 'Сервисные центры Моби+ в Новосибирске: ремонт смартфонов и другой техники, онлайн-запись на бесплатную диагностику, цены и проверка статуса ремонта.',
    canonicalPath: '/',
  },
  '/booking': {
    title: 'Бесплатная диагностика и запись на ремонт — Моби+',
    description: 'Запишитесь онлайн в сервисный центр Моби+ в Новосибирске. Бесплатная диагностика при записи через сайт. Выберите филиал и удобное время.',
    canonicalPath: '/booking/',
  },
  '/prices': {
    title: 'Цены на ремонт телефонов в Новосибирске — Моби+',
    description: 'Ориентировочные цены на ремонт iPhone, Samsung, Xiaomi и другой техники в сервисных центрах Моби+ в Новосибирске. Итоговую стоимость согласуем после диагностики.',
    canonicalPath: '/prices/',
  },
  '/status': {
    title: 'Проверить статус ремонта — Моби+',
    description: 'Проверьте, на каком этапе находится ремонт вашего устройства в сервисном центре Моби+.',
    canonicalPath: '/status/',
    robots: 'noindex, follow',
  },
  '/accessories': {
    title: 'Аксессуары для телефонов — Моби+ Новосибирск',
    description: 'Посмотрите каталог аксессуаров для смартфонов и другой техники в Моби+. Уточните стоимость и наличие в сервисных центрах Новосибирска.',
    canonicalPath: '/accessories/',
  },
  '/parts': {
    title: 'Запчасти для телефонов и техники — Моби+',
    description: 'Каталог запчастей для ремонта смартфонов и другой техники. Посмотрите наличие деталей в сервисных центрах Моби+ в Новосибирске.',
    canonicalPath: '/parts/',
  },
  '/privacy': {
    title: 'Политика конфиденциальности — Моби+',
    description: 'Как Моби+ обрабатывает и защищает персональные данные пользователей сайта и онлайн-сервисов.',
    canonicalPath: '/privacy/',
  },
  '/consent': {
    title: 'Согласие на обработку персональных данных — Моби+',
    description: 'Условия и порядок предоставления согласия на обработку персональных данных при записи на ремонт через сайт Моби+.',
    canonicalPath: '/consent/',
  },
  '/terms': {
    title: 'Условия использования сайта — Моби+',
    description: 'Правила использования сайта, онлайн-записи и других цифровых сервисов компании Моби+.',
    canonicalPath: '/terms/',
  },
}

function updatePageSeo(pathname: string) {
  const page = pageSeo[pathname]
  const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
    let element = document.head.querySelector<HTMLMetaElement>(selector)
    if (!element) {
      element = document.createElement('meta')
      element.setAttribute(attribute, key)
      document.head.appendChild(element)
    }
    element.content = content
  }

  if (!page) {
    document.title = 'Страница не найдена — Моби+'
    setMeta('meta[name="description"]', 'name', 'description', 'Запрошенная страница не найдена. Вернитесь на главную страницу Моби+.')
    setMeta('meta[name="robots"]', 'name', 'robots', 'noindex, follow')
    document.head.querySelector('link[rel="canonical"]')?.remove()
    return
  }

  document.title = page.title
  const canonicalUrl = SEO_ORIGIN + page.canonicalPath
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!canonical) {
    canonical = document.createElement('link')
    canonical.rel = 'canonical'
    document.head.appendChild(canonical)
  }
  canonical.href = canonicalUrl
  let languageAlternate = document.head.querySelector<HTMLLinkElement>('link[rel="alternate"][hreflang="ru-RU"]')
  if (!languageAlternate) {
    languageAlternate = document.createElement('link')
    languageAlternate.rel = 'alternate'
    languageAlternate.hreflang = 'ru-RU'
    document.head.appendChild(languageAlternate)
  }
  languageAlternate.href = canonicalUrl

  setMeta('meta[name="description"]', 'name', 'description', page.description)
  setMeta('meta[name="robots"]', 'name', 'robots', page.robots || 'index, follow, max-image-preview:large')
  setMeta('meta[property="og:type"]', 'property', 'og:type', 'website')
  setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'Моби+')
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl)
  setMeta('meta[property="og:title"]', 'property', 'og:title', page.title)
  setMeta('meta[property="og:description"]', 'property', 'og:description', page.description)
  setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary')
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', page.title)
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', page.description)
  setMeta('meta[property="og:image"]', 'property', 'og:image', `${SEO_ORIGIN}/brand-mark.svg`)
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', `${SEO_ORIGIN}/brand-mark.svg`)
}

const getSystemTheme = (): Theme => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

function getInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem('mobiplus-theme-mode')
    return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system'
  } catch {
    return 'system'
  }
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
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#11111a' : '#f7f5f1')
  }, [theme])

  const cycleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark'
    setThemeMode(next)
    try {
      localStorage.setItem('mobiplus-theme-mode', next)
    } catch {
      // The current page can still change its theme without persistent storage.
    }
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
