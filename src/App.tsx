import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { Theme, ThemeMode } from './lib/types'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { Header, Footer } from './components/SiteShell'
import HomePage from './pages/HomePage'
import StatusPage from './pages/StatusPage'
import PricesPage from './pages/PricesPage'
import AccessoriesPage from './pages/AccessoriesPage'
import PartsPage from './pages/PartsPage'
import BookingPage from './pages/BookingPage'
import LegalPage from './pages/LegalPage'
import BranchesPage from './pages/BranchesPage'
import AnalyticsConsentBanner from './components/AnalyticsConsentBanner'
import { useLocation } from 'react-router-dom'
import { trackEvent } from './lib/analytics'

const getSystemTheme = (): Theme => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

function getInitialThemeMode(): ThemeMode {
  const saved = localStorage.getItem('mobiplus-theme-mode')
  return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'system'
}

function AnalyticsTracker() {
  const location = useLocation()
  useEffect(() => {
    trackEvent('page_view', location.pathname)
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
      <AnalyticsTracker />
      <RouteMotion>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/prices" element={<PricesPage />} />
          <Route path="/accessories" element={<AccessoriesPage />} />
          <Route path="/parts" element={<PartsPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/branches" element={<BranchesPage />} />
          <Route path="/privacy" element={<LegalPage kind="privacy" />} />
          <Route path="/consent" element={<LegalPage kind="consent" />} />
          <Route path="/terms" element={<LegalPage kind="terms" />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </RouteMotion>
      <Footer />
      <AnalyticsConsentBanner />
      </div>
    </MotionConfig>
  )
}
