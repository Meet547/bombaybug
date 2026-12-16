export const CONSENT_KEY = 'bb_cookie_consent_v1'
export const CONSENT_EVENT = 'bb-consent-changed'
export const OPEN_CONSENT_EVENT = 'bb-open-consent'
const VISIT_KEY = 'bb_studio_visit'
let lastView

export function trackPage(location) {
  try {
    if (!JSON.parse(localStorage.getItem(CONSENT_KEY))?.analytics || lastView === location.key + location.pathname) return
    let visit = sessionStorage.getItem(VISIT_KEY)
    if (!visit) {
      visit = crypto.randomUUID()
      sessionStorage.setItem(VISIT_KEY, visit)
    }
    lastView = location.key + location.pathname
    void fetch('/api/site/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ path: location.pathname, id: crypto.randomUUID(), visit }),
    }).catch(() => {})
  } catch {
    // Browsing continues when storage or analytics is unavailable.
  }
}
