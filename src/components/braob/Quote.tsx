'use client'
import { submitEnquiry } from '@/app/(frontend)/actions'
import { useState } from 'react'
import { Icon } from './Icons'
import { services } from './data'

export default function Quote({ go }: { go: (page: string) => void }) {
  const [step, setStep] = useState(0)
  const [data, setData] = useState<Record<string, string>>({})
  const [selected, setSelected] = useState<string[]>([])
  const [files, setFiles] = useState<string[]>([])
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [ref, setRef] = useState('')
  const [error, setError] = useState('')
  const steps = [
    'Your details',
    'Your property',
    'Services',
    'Project details',
    'Photographs',
    'Review',
  ]
  const field = (label: string, type = 'text', required = true) => (
    <label className="field">
      {label}
      {!required && <span>Optional</span>}
      <input
        type={type}
        required={required}
        value={data[label] || ''}
        onChange={(e) => setData({ ...data, [label]: e.target.value })}
        placeholder={label === 'Telephone' ? 'e.g. 076 552 0236' : `Enter ${label.toLowerCase()}`}
      />
    </label>
  )
  if (done)
    return (
      <section className="section success">
        <span className="success-icon">
          <Icon name="check" size={34} />
        </span>
        <div className="eyebrow">YOU'RE ONE STEP CLOSER</div>
        <h1>
          Great spaces start
          <br />
          with a conversation.
        </h1>
        <p>
          Your quotation request has been securely saved. BRAOB can now review your requirements.
        </p>
        <div className="reference">
          Your enquiry reference <strong>{ref}</strong>
        </div>
        <button className="btn" onClick={() => go('home')}>
          Back to home <Icon name="arrow" />
        </button>
      </section>
    )
  return (
    <section className="section quote-section">
      <div className="center-heading">
        <div className="eyebrow">LET'S TALK ABOUT YOUR PROPERTY</div>
        <h1>Request a professional quotation.</h1>
        <p>A few details today. A better property tomorrow.</p>
      </div>
      <div className="quote-layout">
        <aside className="quote-aside">
          <h3>
            Your property.
            <br />
            Our commitment.
          </h3>
          <p>Tell us what you need and explore the next step with BRAOB.</p>
          {steps.map((s, i) => (
            <div
              key={s}
              className={`quote-step ${step === i ? 'current' : ''} ${step > i ? 'complete' : ''}`}
            >
              <span>{step > i ? <Icon name="check" size={16} /> : `0${i + 1}`}</span>
              {s}
            </div>
          ))}
          <div className="demo-note">
            Your details are stored securely and used to assess your property enquiry.
          </div>
        </aside>
        <form
          className="quote-form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (step === 2 && !selected.length) return
            if (step < 5) setStep(step + 1)
            else {
              setSubmitting(true)
              setError('')
              try {
                const result = await submitEnquiry({
                  name: data['Full name'],
                  email: data['Email address'],
                  telephone: data.Telephone,
                  company: data['Company name'],
                  address: data['Property address'],
                  propertyType: data['Property type'],
                  size: data['Approximate size (m²)'],
                  description: data.Description,
                  preferredDate: data['Preferred service date'],
                  inspectionDate: data['Preferred inspection date'],
                  budget: data['Budget range (R)'],
                  services: selected,
                  consent: true,
                })
                if (result.error) setError(result.error)
                else {
                  setRef(String(result.reference))
                  setDone(true)
                }
              } catch {
                setError('Connection lost. Please try again.')
              } finally {
                setSubmitting(false)
              }
            }
          }}
        >
          <div className="eyebrow">STEP {step + 1} OF 6</div>
          <h2>
            {
              [
                'Let’s get acquainted.',
                'Tell us about your property.',
                'How can we help?',
                'The details make a difference.',
                'Show us your space.',
                'Everything look right?',
              ][step]
            }
          </h2>
          <p className="muted">
            {' '}
            {
              [
                'We’ll use these details to prepare your enquiry.',
                'Help us understand the space you would like us to look after.',
                'Choose one or more services for your property.',
                'Give us a little context so we can plan the right solution.',
                'Add photos or supporting documents. This step is optional.',
                'Review your details before sending your request.',
              ][step]
            }
          </p>
          <div className="form-grid quote-step-content" key={step}>
            {step === 0 && (
              <>
                {field('Full name')}
                {field('Company name', 'text', false)}
                {field('Telephone', 'tel')}
                {field('Email address', 'email')}
              </>
            )}
            {step === 1 && (
              <>
                {field('Property address')}
                <label className="field">
                  Property type
                  <select
                    required
                    value={data['Property type'] || ''}
                    onChange={(e) => setData({ ...data, 'Property type': e.target.value })}
                  >
                    <option value="">Select property type</option>
                    {[
                      'House',
                      'Apartment',
                      'Office',
                      'Retail',
                      'Estate',
                      'Industrial',
                      'Institutional',
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Property category
                  <select
                    value={data.Category || 'Residential'}
                    onChange={(e) => setData({ ...data, Category: e.target.value })}
                  >
                    <option>Residential</option>
                    <option>Commercial</option>
                  </select>
                </label>
                {field('Approximate size (m²)', 'number', false)}
              </>
            )}
            {step === 2 && (
              <div className="selection-grid">
                {[...services.map((s) => s.title), 'Gate Automation', 'Welding'].map((s) => (
                  <label key={s} className={`selection ${selected.includes(s) ? 'selected' : ''}`}>
                    <input
                      type="checkbox"
                      checked={selected.includes(s)}
                      onChange={() =>
                        setSelected(
                          selected.includes(s) ? selected.filter((x) => x !== s) : [...selected, s],
                        )
                      }
                    />
                    {s}
                  </label>
                ))}
                {!selected.length && (
                  <small className="muted">Select at least one service to continue.</small>
                )}
              </div>
            )}
            {step === 3 && (
              <>
                <label className="field full">
                  Describe the work required
                  <textarea
                    required
                    rows={5}
                    value={data.Description || ''}
                    onChange={(e) => setData({ ...data, Description: e.target.value })}
                    placeholder="Tell us about your property and what you have in mind…"
                  />
                </label>
                {field('Preferred service date', 'date', false)}
                {field('Preferred inspection date', 'date', false)}
                {field('Budget range (R)', 'text', false)}
              </>
            )}
            {step === 4 && (
              <div className="full">
                <div className="upload-area">
                  <Icon name="shield" size={30} />
                  <strong>Keep your property photographs private.</strong>
                  <p>
                    Submit your enquiry first, then sign into your secure portal to upload
                    photographs and documents. Include your enquiry reference in the document
                    description.
                  </p>
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => window.open('/portal', '_blank', 'noopener,noreferrer')}
                  >
                    Open secure portal <Icon name="diagonal" />
                  </button>
                </div>
                {files.map((f) => (
                  <div className="file-row" key={f}>
                    <Icon name="document" />
                    {f}
                    <button
                      type="button"
                      aria-label={`Remove ${f}`}
                      onClick={() => setFiles(files.filter((x) => x !== f))}
                    >
                      <Icon name="close" size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {step === 5 && (
              <div className="review full">
                {Object.entries(data).map(([k, v]) => (
                  <div key={k}>
                    <span>{k}</span>
                    <strong>{v || 'Not provided'}</strong>
                  </div>
                ))}
                <div>
                  <span>Services</span>
                  <strong>{selected.join(', ')}</strong>
                </div>
                <div>
                  <span>Attachments</span>
                  <strong>{files.join(', ') || 'None'}</strong>
                </div>
                <label className="consent">
                  <input type="checkbox" required /> I agree that BRAOB may store my details and
                  contact me regarding this enquiry, as described in the{' '}
                  <a href="/privacy" target="_blank" rel="noopener noreferrer">
                    Privacy Policy
                  </a>
                  .
                </label>
              </div>
            )}
          </div>
          {error && (
            <p className="notice" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <button
              type="button"
              className="text-button"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              ← Back
            </button>
            <button className="btn" disabled={submitting || (step === 2 && !selected.length)}>
              {submitting ? 'Completing…' : step === 5 ? 'Submit quotation request' : 'Continue'}
              <Icon name="arrow" />
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
