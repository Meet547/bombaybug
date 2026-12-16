import { useDialogFocus } from '../hooks/useDialogFocus'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { CONSENT_EVENT, CONSENT_KEY, OPEN_CONSENT_EVENT } from '../studio/traffic'

const defaults = { marketing: true, personalization: true, analytics: true }

export default function CookieBanner() {
  const location = useLocation()
  const [visible, setVisible] = useState(false)
  const [prefsOpen, setPrefsOpen] = useState(false)
  const [bitten, setBitten] = useState(false)
  const [prefs, setPrefs] = useState(defaults)
  const dialogRef = useRef(null)
  useDialogFocus(dialogRef, prefsOpen)

  const openPreferences = () => {
    let saved
    try {
      saved = JSON.parse(localStorage.getItem(CONSENT_KEY))
    } catch {
      // A preference can still be set when storage is unavailable.
    }
    setPrefs({
      marketing: saved?.marketing ?? defaults.marketing,
      personalization: saved?.personalization ?? defaults.personalization,
      analytics: saved?.analytics ?? defaults.analytics,
    })
    setPrefsOpen(true)
  }

  useEffect(() => {
    window.addEventListener(OPEN_CONSENT_EVENT, openPreferences)
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, openPreferences)
  }, [])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY)
      if (saved) return

      const maybeShow = () => {
        if (location.pathname !== '/' || (window.scrollY || window.pageYOffset || 0) > 180) {
          setVisible(true)
          window.removeEventListener('scroll', maybeShow)
        }
      }

      window.addEventListener('scroll', maybeShow, { passive: true })
      maybeShow()
      return () => window.removeEventListener('scroll', maybeShow)
    } catch {
      // Ignore storage errors
    }
  }, [location.pathname])

  const saveDecision = (nextPrefs) => {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ savedAt: Date.now(), ...nextPrefs }))
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(CONSENT_EVENT))
    setPrefsOpen(false)
    setVisible(false)
  }

  const handleAccept = () => {
    setBitten(true)
    setTimeout(() => {
      saveDecision({ marketing: true, personalization: true, analytics: true })
    }, 340)
  }

  const handleReject = () => {
    saveDecision({ marketing: false, personalization: false, analytics: false })
  }

  if (!visible && !prefsOpen) return null

  return (
    <div className="cookisbanner-main">
      {visible && (
        <div
          className={`fs-cc_cookie-component${bitten ? ' is-bitten' : ''}`}
          style={{ display: 'block' }}
        >
          <div className="fs-cc_modal">
            <div className="fs-cc_modal-buttons">
              <div className="cookis-info">This website uses Cookies.</div>
              <div className="div-block-193">
                <button
                  type="button"
                  className="fs-cc_button changes first w-button"
                  onClick={openPreferences}
                >
                  Preferences
                </button>
                <button
                  type="button"
                  className="fs-cc_button changes w-button"
                  onClick={handleReject}
                >
                  Reject
                </button>
                <button
                  type="button"
                  className="fs-cc_button changes w-button"
                  onClick={handleAccept}
                >
                  Accept
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {prefsOpen && (
        <div
          ref={dialogRef}
          data-lenis-prevent=""
          className="fs-cc_preference-component"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-settings-title"
          style={{ display: 'flex' }}
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              setPrefsOpen(false)
            }
          }}
        >
          <div className="cookie-preference_wrapper">
            <div className="fs-cc_modal">
              <button
                type="button"
                className="fs-cc_close-button w-inline-block"
                aria-label="Close Cookie Preference Manager"
                onClick={() => setPrefsOpen(false)}
              >
                <div className="fs-cc_close-button-line" />
                <div className="fs-cc_close-button-line is-2nd" />
              </button>
              <div className="fs_cc-modal-content">
                <div id="cookie-settings-title" className="fs-cc_title">Cookie settings</div>
                <div className="fs-cc_description">
                  By clicking ‘Accept all cookies’, you agree to storing cookies on your device to enhance site
                  navigation and analytics as outlined in our{' '}
                  <Link to="/privacy-terms" className="fs-cc_link" onClick={() => setPrefsOpen(false)}>
                    privacy policy
                  </Link>
                  .
                </div>
                <div className="fs-cc_form w-form">
                  <div className="fs-cc_preferences">
                    <div className="fs-cc_checkbox is--not-allowed w-clearfix">
                      <div className="fs-cc_checkbox-button is-required w--redirected-checked" />
                      <div className="fs-cc_checkbox-label is--not-allowed">
                        Strictly necessary (always active)
                      </div>
                      <div className="fs-cc_checkbox-description is--not-allowed">
                        Cookies required to enable basic website functionality.
                      </div>
                    </div>

                    {[
                      ['marketing', 'Marketing', 'Cookies used to deliver advertising tailored to your interests.'],
                      [
                        'personalization',
                        'Personalization',
                        'Cookies allowing the website to remember your choices and region.',
                      ],
                      ['analytics', 'Analytics', 'Cookies helping us understand site performance and usage.'],
                    ].map(([key, title, desc]) => (
                      <label
                        key={key}
                        className="w-checkbox fs-cc_checkbox w-clearfix"
                        style={{ cursor: 'pointer' }}
                      >
                        <div
                          className={`w-checkbox-input w-checkbox-input--inputType-custom fs-cc_checkbox-button${
                            prefs[key] ? ' w--redirected-checked' : ''
                          }`}
                        />
                        <input
                          type="checkbox"
                          checked={prefs[key]}
                          onChange={(e) => setPrefs((p) => ({ ...p, [key]: e.target.checked }))}
                          style={{ opacity: 0, position: 'absolute', zIndex: -1 }}
                        />
                        <span className="fs-cc_checkbox-label w-form-label">{title}</span>
                        <div className="fs-cc_checkbox-description">{desc}</div>
                      </label>
                    ))}
                  </div>
                  <div className="fs-cc_preference-buttons">
                    <button type="button" className="fs-cc_button cls w-button" onClick={handleAccept}>
                      Accept all cookies
                    </button>
                    <button
                      type="button"
                      className="fs-cc_button is-secondary w-button"
                      onClick={() => saveDecision(prefs)}
                    >
                      Save settings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="cookie-preference_background" onClick={() => setPrefsOpen(false)} />
        </div>
      )}
    </div>
  )
}
