const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://service.mobiplyus.ru/publicApi').replace(/\/$/, '')
const CONSENT_KEY = 'mobiplus-analytics-consent'
const VISITOR_KEY = 'mobiplus-analytics-visitor'
const SESSION_KEY = 'mobiplus-analytics-session'
const SESSION_ACTIVITY_KEY = 'mobiplus-analytics-session-activity'
const SESSION_TIMEOUT_MS = 30 * 60 * 1000

type AnalyticsEvent = 'page_view' | 'click' | 'status_lookup' | 'status_lookup_success' | 'status_lookup_failed' | 'booking_success'

interface AnalyticsIds {
  analytics_visitor_id?: string
  analytics_session_id?: string
}

function storage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function createId(): string {
  try {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID()
    }
    const bytes = new Uint8Array(16)
    window.crypto.getRandomValues(bytes)
    return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('')
  } catch {
    return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`
  }
}

function getStoredId(key: string, store: Storage | null): string {
  if (!store) return ''
  try {
    const current = store.getItem(key)
    if (current && /^[a-zA-Z0-9-]{16,64}$/.test(current)) return current
    const next = createId()
    store.setItem(key, next)
    return next
  } catch {
    return ''
  }
}

export function hasAnalyticsConsent(): boolean {
  const store = storage()
  try {
    return store?.getItem(CONSENT_KEY) === 'accepted'
  } catch {
    return false
  }
}

export function getAnalyticsConsentChoice(): 'accepted' | 'declined' | null {
  const store = storage()
  try {
    const choice = store?.getItem(CONSENT_KEY)
    return choice === 'accepted' || choice === 'declined' ? choice : null
  } catch {
    return null
  }
}

export function setAnalyticsConsent(choice: 'accepted' | 'declined'): void {
  try {
    storage()?.setItem(CONSENT_KEY, choice)
  } catch {
    // Statistics remain disabled when browser storage is unavailable.
  }
}

export function getAnalyticsIdentifiers(): AnalyticsIds {
  if (!hasAnalyticsConsent()) return {}
  let sessionStore: Storage | null = null
  try {
    sessionStore = window.sessionStorage
  } catch {
    sessionStore = null
  }
  const visitorId = getStoredId(VISITOR_KEY, storage())
  let sessionId = ''
  if (sessionStore) {
    try {
      const lastActivity = Number(sessionStore.getItem(SESSION_ACTIVITY_KEY) || 0)
      const now = Date.now()
      if (now - lastActivity > SESSION_TIMEOUT_MS) {
        sessionStore.removeItem(SESSION_KEY)
      }
      sessionId = getStoredId(SESSION_KEY, sessionStore)
      sessionStore.setItem(SESSION_ACTIVITY_KEY, String(now))
    } catch {
      sessionId = ''
    }
  }
  return visitorId && sessionId
    ? { analytics_visitor_id: visitorId, analytics_session_id: sessionId }
    : {}
}

export function trackEvent(event: AnalyticsEvent, pagePath: string, target?: string): void {
  if (!hasAnalyticsConsent()) return
  const ids = getAnalyticsIdentifiers()
  if (!ids.analytics_visitor_id || !ids.analytics_session_id) return

  const hashRoute = window.location.hash.startsWith('#/')
    ? window.location.hash.slice(1).split('?')[0]
    : ''
  const rawPage = pagePath.split('?')[0]
  const currentPage = hashRoute || rawPage
  const allowedPages = ['/', '/prices', '/booking', '/status', '/accessories', '/parts', '/branches', '/privacy', '/consent', '/terms']
  const normalizedPage = allowedPages.includes(currentPage) ? currentPage : '/'

  const payload = {
    event,
    page: normalizedPage.slice(0, 120),
    target: target || '',
    visitor_id: ids.analytics_visitor_id,
    session_id: ids.analytics_session_id,
  }

  fetch(`${API_BASE}/track`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'omit',
    keepalive: true,
  }).catch(() => undefined)
}
