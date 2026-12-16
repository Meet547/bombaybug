// Web3Forms access keys are public submission identifiers.
export const WEB3FORMS_ACCESS_KEY = 'f6dd3686-20b0-4673-b1a0-d1a821c2b016'

export async function sendContact(fields) {
  const response = await fetch('/api/site/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...fields, page: window.location.pathname }),
  })

  if (response.headers.get('content-type')?.includes('application/json') && response.status !== 404 && response.status !== 405) {
    return response.ok && (await response.json()).success
  }

  // Preserve form delivery on static-only deployments.
  if (response.status !== 404 && response.status !== 405 && !response.ok) return false
  const direct = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...fields, access_key: WEB3FORMS_ACCESS_KEY }),
  })
  return direct.ok && (await direct.json()).success
}
