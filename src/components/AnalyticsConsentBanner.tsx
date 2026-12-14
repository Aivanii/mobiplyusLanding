import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cookie, X } from 'lucide-react'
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
        <span className="analytics-consent-icon"><Cookie size={19} /></span>
        <div>
          <h2 id="analytics-consent-title">Статистика посещений</h2>
          <p>После вашего разрешения сайт будет сохранять в браузере случайный идентификатор посетителя и временный идентификатор сессии, чтобы считать посещения и действия на сайте. Имя, телефон, номер заказа и текст заявки в статистику не передаются. Без согласия запись и проверка заказа продолжат работать.</p>
          <Link to="/privacy">Подробнее в политике обработки данных</Link>
        </div>
      </div>
      <div className="analytics-consent-actions">
        <button type="button" className="analytics-consent-accept" onClick={() => choose('accepted')}>Разрешить статистику</button>
        <button type="button" className="analytics-consent-decline" onClick={() => choose('declined')}>Отклонить</button>
        <button type="button" className="analytics-consent-close" onClick={() => choose('declined')} aria-label="Закрыть"><X size={17} /></button>
      </div>
    </aside>
  )
}

export function openAnalyticsSettings(): void {
  window.dispatchEvent(new Event('mobiplus:open-analytics-settings'))
}
