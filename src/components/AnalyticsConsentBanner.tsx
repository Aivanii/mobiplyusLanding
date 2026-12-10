import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, X } from 'lucide-react'
import { getAnalyticsConsentChoice, setAnalyticsConsent, trackEvent } from '../lib/analytics'

export default function AnalyticsConsentBanner() {
  const [visible, setVisible] = useState(() => getAnalyticsConsentChoice() === null)

  useEffect(() => {
    const openSettings = () => setVisible(true)
    window.addEventListener('mobiplus:open-analytics-settings', openSettings)
    return () => window.removeEventListener('mobiplus:open-analytics-settings', openSettings)
  }, [])

  const choose = (choice: 'accepted' | 'declined') => {
    setAnalyticsConsent(choice)
    setVisible(false)
    if (choice === 'accepted') trackEvent('page_view', window.location.pathname)
  }

  if (!visible) return null

  return (
    <aside className="analytics-consent" role="dialog" aria-modal="false" aria-labelledby="analytics-consent-title">
      <div className="analytics-consent-copy">
        <span className="analytics-consent-icon"><BarChart3 size={19} /></span>
        <div>
          <h2 id="analytics-consent-title">Помогите улучшить Моби+</h2>
          <p>Мы можем собирать статистику просмотров страниц, основных нажатий, проверок статуса и общего количества успешно созданных онлайн-заявок. Для повторных визитов используется случайный идентификатор браузера. Телефоны, номера заказов и содержание заявок не записываются в статистику. Вы можете отказаться.</p>
          <Link to="/privacy">Подробнее в политике обработки данных</Link>
        </div>
      </div>
      <div className="analytics-consent-actions">
        <button type="button" className="analytics-consent-accept" onClick={() => choose('accepted')}>Разрешить статистику</button>
        <button type="button" className="analytics-consent-decline" onClick={() => choose('declined')}>Не разрешать</button>
        <button type="button" className="analytics-consent-close" onClick={() => choose('declined')} aria-label="Закрыть"><X size={17} /></button>
      </div>
    </aside>
  )
}

export function openAnalyticsSettings(): void {
  window.dispatchEvent(new Event('mobiplus:open-analytics-settings'))
}
