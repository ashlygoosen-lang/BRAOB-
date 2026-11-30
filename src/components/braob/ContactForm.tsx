'use client'
import { useState, useTransition } from 'react'
import { submitEnquiry } from '@/app/(frontend)/actions'
import { Icon } from './Icons'
export default function ContactForm() {
  const [pending, start] = useTransition()
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  return (
    <form
      className="panel contact-form"
      onSubmit={(e) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        start(async () => {
          setError('')
          try {
            const result = await submitEnquiry({
              name: form.get('name'),
              email: form.get('email'),
              telephone: form.get('telephone'),
              description: `${form.get('subject')}: ${form.get('message')}`,
              consent: form.get('consent') === 'on',
            })
            if (result.error) setError(result.error)
            else setReference(String(result.reference))
          } catch {
            setError('Connection lost. Please try again.')
          }
        })
      }}
    >
      {reference ? (
        <div className="success">
          <Icon name="check" size={36} />
          <h2>Thank you for getting in touch.</h2>
          <p>Your enquiry has been saved securely. Our team can now review it.</p>
          <strong>{reference}</strong>
        </div>
      ) : (
        <>
          <h3>How can we help?</h3>
          <div className="form-grid">
            {[
              ['name', 'Full name', 'text'],
              ['telephone', 'Telephone', 'tel'],
              ['email', 'Email address', 'email'],
              ['subject', 'Subject', 'text'],
            ].map(([name, label, type]) => (
              <label className="field" key={name}>
                {label}
                <input required name={name} type={type} maxLength={300} />
              </label>
            ))}
          </div>
          <label className="field">
            Your message
            <textarea required name="message" rows={5} minLength={5} maxLength={9000} />
          </label>
          <label className="consent">
            <input type="checkbox" required name="consent" />I agree that BRAOB may store my contact
            details and message to respond to this enquiry, as described in the{' '}
            <a href="/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>
            .
          </label>
          {error && (
            <p role="alert" className="notice">
              {error}
            </p>
          )}
          <button disabled={pending} className="btn">
            {pending ? 'Saving enquiry…' : 'Send enquiry'}
            <Icon name="arrow" />
          </button>
        </>
      )}
    </form>
  )
}
