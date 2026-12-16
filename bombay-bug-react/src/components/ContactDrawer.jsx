import { SiteText } from '../studio/siteSettings'
import { useDialogFocus } from '../hooks/useDialogFocus'
import { sendContact } from '../studio/contact'
import { useEffect, useRef, useState } from 'react'
import { useSite } from '../context/SiteContext'

const BUDGET_RANGES = ['$200 - $250', '$250 - $500', '$500 - $5k', '$5k - $10k', '10k+']

const EMPTY_FORM = {
  firstname: '',
  lastname: '',
  Company: '',
  lead_location: '',
  hs_calculated_phone_number: '',
  email: '',
  budgetIndex: 2,
  write_a_short_brief_description: '',
  link_to_brief: '',
  how_did_you_hear_about_lento: '',
  botcheck: false,
}

export default function ContactDrawer() {
  const { contactOpen, closeContact } = useSite()
  const drawerRef = useRef(null)
  const rangeInputRef = useRef(null)
  useDialogFocus(drawerRef, contactOpen)

  const [form, setForm] = useState(EMPTY_FORM)
  const [tooltipLeft, setTooltipLeft] = useState('50%')
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState('idle') // 'idle' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (contactOpen) setStatus(current => current === 'success' ? 'idle' : current)
  }, [contactOpen])

  useEffect(() => {
    const el = drawerRef.current
    if (!el) return
    const onScroll = () => {
      document.body.classList.toggle('scrolled', contactOpen && el.scrollTop > 150)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [contactOpen])

  useEffect(() => {
    const input = rangeInputRef.current
    if (!input) return
    const percent = form.budgetIndex / 4
    const width = input.offsetWidth || 320
    const thumbSize = 20
    const px = percent * Math.max(40, width - thumbSize) + thumbSize * 0.5
    setTooltipLeft(`${px}px`)
  }, [form.budgetIndex, contactOpen])

  const updateField = (name) => (e) => {
    setForm((prev) => ({ ...prev, [name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.botcheck) {
      setStatus('error')
      setErrorMessage('Oops! Something went wrong while submitting the form.')
      return
    }
    if (
      !form.firstname.trim() ||
      !form.lastname.trim() ||
      !form.lead_location.trim() ||
      !form.hs_calculated_phone_number.trim() ||
      !/^\S+@\S+\.\S+$/.test(form.email.trim())
    ) {
      setStatus('error')
      setErrorMessage('Please fill out all mandatory fields with a valid email address.')
      return
    }

    setSubmitting(true)
    setStatus('idle')
    setErrorMessage('')

    const budgetLabel = BUDGET_RANGES[form.budgetIndex] || BUDGET_RANGES[2]

    try {
      const sent = await sendContact({
        from_name: 'Bombay Bug website',
        subject: `New enquiry from ${form.firstname} ${form.lastname}`.trim(),
        replyto: form.email.trim(),
        'First name': form.firstname.trim(),
        'Last name': form.lastname.trim(),
        Company: form.Company.trim(),
        Location: form.lead_location.trim(),
        Phone: form.hs_calculated_phone_number.trim(),
        Email: form.email.trim(),
        Budget: budgetLabel,
        Brief: form.write_a_short_brief_description.trim(),
        'Brief link': form.link_to_brief.trim(),
        'How did you hear about us': form.how_did_you_hear_about_lento.trim(),
        'Sent from page': window.location.href,
      })
      if (sent) {
        setForm(EMPTY_FORM)
        setStatus('success')
      } else {
        setStatus('error')
        setErrorMessage('Oops! Something went wrong while submitting the form.')
      }
    } catch {
      setStatus('error')
      setErrorMessage('Network error submitting the form. Please try email: hello@bombaybug.com.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      ref={drawerRef}
      id="project-brief-drawer"
      data-lenis-prevent=""
      className="contact-popup-section"
      aria-hidden={!contactOpen}
      inert={!contactOpen}
      role="dialog"
      aria-modal={contactOpen}
      aria-label="Project brief form"
    >
      <div className="cpoverlay" onClick={closeContact} />
      <div className="contact-popup-inner">
        <button
          type="button"
          className="cp-close"
          onClick={closeContact}
          aria-label="Close project brief form"
        >
          <div className="cp-line" />
          <div className="cp-line cross" />
        </button>

        <div className="contact-popup-main">
          <div className="contact-popup-header">
            <h2 className="h2-title green contact-popup-title">
              <SiteText field="contact.drawer.start" /> <span className="text-span-49"><SiteText field="contact.drawer.accent" /></span>
            </h2>
            <div className="contact-popup-desc">
              Fill in the blanks and we’ll respond as soon as we can.
              <br />
              Just want to chat? Send us an email — we’re a nice bunch.
            </div>
            {status !== 'success' && (
              <div className="contact-mendatory-desc">*these fields are mandatory</div>
            )}
          </div>

          <div className="contact-main-form-outer">
            <div className="contact-main-form-block w-form">
              {status === 'success' ? (
                <div role="status" className="success-message-7 w-form-done" style={{ display: 'block' }}>
                  <div>Thank you! Your submission has been received! We will get back to you shortly.</div>
                </div>
              ) : (
                <form id="contact-lets-get-started-form" className="contact-form-lgs" onSubmit={handleSubmit} noValidate>
                  <input
                    type="checkbox"
                    name="botcheck"
                    checked={form.botcheck}
                    onChange={(e) => setForm((p) => ({ ...p, botcheck: e.target.checked }))}
                    style={{ display: 'none' }}
                    tabIndex={-1}
                    aria-hidden="true"
                  />

                  <div className="cf-form-row">
                    <label className="cf-label full">
                      What is your full name?<span className="mendatory-bar">*</span>
                    </label>
                    <div className="cf-form-column">
                      <input
                        className="cf-input w-input"
                        maxLength={256}
                        name="firstname"
                        placeholder="First Name"
                        type="text"
                        value={form.firstname}
                        onChange={updateField('firstname')}
                        required
                      />
                    </div>
                    <div className="cf-form-column last">
                      <input
                        className="cf-input w-input"
                        maxLength={256}
                        name="lastname"
                        placeholder="Last Name"
                        type="text"
                        value={form.lastname}
                        onChange={updateField('lastname')}
                        required
                      />
                    </div>
                  </div>

                  <div className="cf-form-row">
                    <div className="cf-form-column">
                      <label htmlFor="Company" className="cf-label">
                        What is your company name?
                      </label>
                      <input
                        className="cf-input w-input"
                        maxLength={256}
                        id="Company"
                        name="Company"
                        placeholder="Acme Corporation"
                        type="text"
                        value={form.Company}
                        onChange={updateField('Company')}
                      />
                    </div>
                    <div className="cf-form-column last">
                      <label htmlFor="lead_location" className="cf-label">
                        Where in the world are you located?<span className="mendatory-bar">*</span>
                      </label>
                      <input
                        className="cf-input w-input"
                        maxLength={256}
                        id="lead_location"
                        name="lead_location"
                        placeholder="Location"
                        type="text"
                        value={form.lead_location}
                        onChange={updateField('lead_location')}
                        required
                      />
                    </div>
                  </div>

                  <div className="cf-form-row">
                    <label className="cf-label full">
                      How shall we contact you?<span className="mendatory-bar">*</span>
                    </label>
                    <div className="cf-form-column">
                      <input
                        className="cf-input w-input"
                        maxLength={256}
                        name="hs_calculated_phone_number"
                        placeholder="Phone number"
                        type="tel"
                        value={form.hs_calculated_phone_number}
                        onChange={updateField('hs_calculated_phone_number')}
                        required
                      />
                    </div>
                    <div className="cf-form-column last">
                      <input
                        className="cf-input w-input"
                        maxLength={256}
                        name="email"
                        placeholder="Email address"
                        type="email"
                        value={form.email}
                        onChange={updateField('email')}
                        required
                      />
                    </div>
                  </div>

                  <div className="cf-form-row border">
                    <label htmlFor="budget" className="cf-label full">
                      What is your budget?
                    </label>
                    <div className="cf-help-text">
                      A transparent budget will help us ensure expectations are met. Not sure? Ballparks are fine.
                    </div>
                    <div className="range-embeded w-embed">
                      <div className="range-wrapper">
                        <div className="range-label">
                          <div className="range-tooltip-wrap" style={{ left: tooltipLeft }}>
                            <img
                              src="/images/icons/bug-shell-dark.png"
                              alt=""
                              aria-hidden="true"
                              className="range-tooltip-icon"
                            />
                            <div className="range-tooltip">
                              {BUDGET_RANGES[form.budgetIndex]}
                            </div>
                          </div>
                        </div>
                        <div className="range-outer">
                          <span>$200</span>
                          <div className="range-track">
                            <input
                              ref={rangeInputRef}
                              type="range"
                              id="budget"
                              name="budget"
                              min={0}
                              max={4}
                              step={1}
                              value={form.budgetIndex}
                              onChange={(e) =>
                                setForm((prev) => ({
                                  ...prev,
                                  budgetIndex: parseInt(e.target.value, 10),
                                }))
                              }
                            />
                          </div>
                          <span>$10k+</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="cf-form-row">
                    <label htmlFor="write_a_short_brief_description" className="cf-label full">
                      Tell us about the project
                    </label>
                    <div className="cf-help-text">
                      Write a brief description about your project and your requirements.
                    </div>
                    <input
                      className="cf-input w-input"
                      maxLength={256}
                      id="write_a_short_brief_description"
                      name="write_a_short_brief_description"
                      placeholder="Include the key elements to the brief"
                      type="text"
                      value={form.write_a_short_brief_description}
                      onChange={updateField('write_a_short_brief_description')}
                    />
                  </div>

                  <div className="cf-form-row">
                    <label htmlFor="link_to_brief-2" className="cf-label full">
                      If you have a brief, or other useful documents please provide the link here.
                    </label>
                    <input
                      className="cf-input w-input"
                      maxLength={256}
                      id="link_to_brief-2"
                      name="link_to_brief"
                      placeholder="Paste Google Drive, Dropbox, or file links"
                      type="text"
                      value={form.link_to_brief}
                      onChange={updateField('link_to_brief')}
                    />
                  </div>

                  <div className="cf-form-row">
                    <label htmlFor="how_did_you_hear_about_lento" className="cf-label full">
                      How did you hear about us?
                    </label>
                    <input
                      className="cf-input w-input"
                      maxLength={256}
                      id="how_did_you_hear_about_lento"
                      name="how_did_you_hear_about_lento"
                      placeholder="Friends? Google?"
                      type="text"
                      value={form.how_did_you_hear_about_lento}
                      onChange={updateField('how_did_you_hear_about_lento')}
                    />
                  </div>

                  <div className="cf-submit-wrap">
                    <button type="submit" className="cf-submit w-button" disabled={submitting}>
                      {submitting ? 'Sending...' : 'Submit'}
                    </button>
                  </div>

                  {status === 'error' && (
                    <div role="alert" className="w-form-fail" style={{ display: 'block', marginTop: 12 }}>
                      <div>{errorMessage || 'Oops! Something went wrong while submitting the form.'}</div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
