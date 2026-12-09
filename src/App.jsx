import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Header, Footer } from './components/SiteShell'
import HomePage from './pages/HomePage'
import StatusPage from './pages/StatusPage'
import PricesPage from './pages/PricesPage'
import AccessoriesPage from './pages/AccessoriesPage'
import BookingPage from './pages/BookingPage'

function RouteMotion({ children }) {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.main key={location.pathname} className="page-transition" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .28, ease: [0.22, 1, 0.36, 1] }}>
        {children}
      </motion.main>
    </AnimatePresence>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem('mobiplus-theme')
    if (stored === 'dark' || stored === 'light') return stored
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.dataset.theme = theme
    localStorage.setItem('mobiplus-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark')

  return (
    <div className="app-shell">
      <div className="ambient ambient--one" /><div className="ambient ambient--two" />
      <Header theme={theme} onToggleTheme={toggleTheme} />
      <RouteMotion>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/prices" element={<PricesPage />} />
          <Route path="/accessories" element={<AccessoriesPage />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </RouteMotion>
      <Footer />
    </div>
  )
}
