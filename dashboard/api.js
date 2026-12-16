let authToken = ''

export function setAuthToken(token) {
  authToken = token || ''
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers)
  if (authToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${authToken}`)
  }
  const response = await fetch(path, { ...options, headers })
  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null
  if (!response.ok || !data) {
    const error = new Error(data?.error || 'Studio could not reach the site server.')
    error.status = response.status
    throw error
  }
  return data
}

export function jsonBody(method, value) {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) }
}

export const number = new Intl.NumberFormat('en-IN').format

export function dateLabel(value, options = {}) {
  return new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', ...options }).format(new Date(value))
}

export function sender(entry) {
  return [entry.fields['First name'], entry.fields['Last name']].filter(Boolean).join(' ')
}
