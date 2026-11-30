'use client'
import { useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { workspace, saveRecord, uploadDocument, startInvoicePayment } from '@/app/(frontend)/actions'
import { Icon, Logo } from './Icons'
type Doc = {
  id: string | number
  title?: string
  reference?: string
  status?: string
  createdAt?: string
  [key: string]: unknown
}
type Account = {
  id: string | number
  name: string
  role?: string | null
  email: string
  telephone?: string | null
}
const sections: Record<string, string> = {
  'My Properties': 'properties',
  'My Enquiries': 'enquiries',
  Quotations: 'quotations',
  'Active Jobs': 'jobs',
  'Service Bookings': 'bookings',
  'Maintenance Contracts': 'contracts',
  Invoices: 'invoices',
  Payments: 'payments',
  Messages: 'messages',
  Documents: 'documents',
  'Profile Settings': 'profile',
}
const money = (v: unknown) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR' }).format(Number(v) || 0)
const label = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (x) => x.toUpperCase())
export default function Portal({ go }: { go: (page: string) => void }) {
  const router = useRouter()
  const [user, setUser] = useState<Account | null>(null)
  const [records, setRecords] = useState<Record<string, Doc[]>>({})
  const [tab, setTab] = useState('Overview')
  const [pending, start] = useTransition()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [signup, setSignup] = useState(false)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<Doc | null>(null)
  const [creating, setCreating] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [pay, setPay] = useState<{ enabled: boolean; sandbox: boolean } | null>(null)
  const refresh = async () => {
    const result = await workspace()
    setUser(result.user as Account | null)
    setPay(('pay' in result && result.pay) || null)
    setRecords(
      Object.fromEntries(result.records.map((r) => [r.collection, r.docs as unknown as Doc[]])),
    )
    setLoading(false)
  }
  // Returning from PayFast: show the outcome, and re-check the invoice for a few seconds because
  // PayFast confirms the payment to our server in the background.
  useEffect(() => {
    const outcome = new URLSearchParams(window.location.search).get('payment')
    if (!outcome) return
    window.history.replaceState(null, '', '/portal')
    if (outcome === 'cancelled') {
      setNotice('Payment cancelled. No money was taken. You can pay again at any time.')
      return
    }
    setNotice(
      'Thank you. PayFast is confirming your payment. Your invoice will show as paid as soon as the confirmation arrives, which normally takes a few moments.',
    )
    let tries = 0
    const timer = setInterval(() => {
      tries += 1
      refresh().catch(() => undefined)
      if (tries >= 8) clearInterval(timer)
    }, 3000)
    return () => clearInterval(timer)
  }, [])
  const payNow = (invoiceId: Doc['id']) =>
    start(async () => {
      setError('')
      try {
        const result = await startInvoicePayment(invoiceId)
        const checkout = 'checkout' in result ? result.checkout : undefined
        if (!checkout) {
          setError(('error' in result && result.error) || 'Unable to start the payment.')
          return
        }
        // Hand over to PayFast's secure payment page with a signed form.
        const form = document.createElement('form')
        form.method = 'POST'
        form.action = checkout.action
        for (const f of checkout.fields) {
          const input = document.createElement('input')
          input.type = 'hidden'
          input.name = f.name
          input.value = f.value
          form.appendChild(input)
        }
        document.body.appendChild(form)
        form.submit()
      } catch {
        setError('Unable to start the payment. Please try again or contact BRAOB.')
      }
    })
  useEffect(() => {
    refresh().catch(() => {
      setError('Unable to load your workspace. Please try again.')
      setLoading(false)
    })
  }, [])
  const mutate = (input: Record<string, unknown>) =>
    start(async () => {
      setError('')
      try {
        const result = await saveRecord(input)
        if (result.error) {
          setError(result.error)
          return
        }
        await refresh()
        setModal(null)
        setCreating(false)
        setNotice('Your changes have been saved securely.')
        router.refresh()
      } catch {
        setError('Connection lost. Please retry.')
      }
    })
  const logout = () =>
    start(async () => {
      try {
        const response = await fetch('/api/app/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'logout' }),
        })
        if (!response.ok) throw Error()
        setUser(null)
        setRecords({})
        setTab('Overview')
        router.refresh()
      } catch {
        setError('Unable to sign out. Please retry.')
      }
    })
  if (loading)
    return (
      <section className="section success" role="status">
        <Logo supplied />
        <h2 className="mt-8">Opening your secure workspace…</h2>
      </section>
    )
  if (!user)
    return (
      <div className="login-page">
        <div className="login-story">
          <Logo supplied light />
          <div>
            <div className="eyebrow">YOUR PROPERTY, CONNECTED.</div>
            <h1>
              Great service.
              <br />
              One simple space.
            </h1>
            <p>Secure access to your properties, enquiries, quotations and service updates.</p>
          </div>
          <small>BRAOB (PTY) LTD · Digital service platform</small>
        </div>
        <div className="login-panel">
          <button className="text-button back-site" onClick={() => go('home')}>
            ← Back to website
          </button>
          <div className="eyebrow">WELCOME TO BRAOB</div>
          <h2>{signup ? 'Let’s get you connected.' : 'Your space to stay connected.'}</h2>
          <p className="muted">
            {signup
              ? 'Create your customer account. Employee accounts are assigned by authorised staff.'
              : 'Sign in with your customer or employee account.'}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const f = new FormData(e.currentTarget)
              start(async () => {
                setError('')
                try {
                  const response = await fetch('/api/app/auth', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      action: signup ? 'signup' : 'login',
                      email: f.get('email'),
                      password: f.get('password'),
                      name: f.get('name'),
                      acceptTerms: signup ? f.get('acceptTerms') === 'on' : undefined,
                    }),
                  })
                  const result = await response.json()
                  if (!response.ok) {
                    setError(result.error || 'Unable to sign in.')
                    return
                  }
                  await refresh()
                  router.refresh()
                } catch {
                  setError('Unable to connect. Please try again.')
                }
              })
            }}
          >
            {signup && (
              <label className="field">
                Full name
                <input name="name" required minLength={2} maxLength={200} autoComplete="name" />
              </label>
            )}
            <label className="field">
              Email address
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label className="field">
              Password
              <input
                name="password"
                type="password"
                required
                minLength={10}
                maxLength={128}
                autoComplete={signup ? 'new-password' : 'current-password'}
              />
              <small>At least 10 characters.</small>
            </label>
            {signup && (
              <label className="consent">
                <input type="checkbox" name="acceptTerms" required /> I have read and agree to the{' '}
                <a href="/terms" target="_blank" rel="noopener noreferrer">
                  Terms of Use
                </a>{' '}
                and{' '}
                <a href="/privacy" target="_blank" rel="noopener noreferrer">
                  Privacy Policy
                </a>
                .
              </label>
            )}
            {error && (
              <p role="alert" className="notice">
                {error}
              </p>
            )}
            <button className="btn full" disabled={pending}>
              {pending ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}
              <Icon name="arrow" />
            </button>
          </form>
          <button
            className="text-link mt-6"
            onClick={() => {
              setSignup(!signup)
              setError('')
            }}
          >
            {signup ? 'Already registered? Sign in' : 'New customer? Create an account'}
          </button>
          <a href="/admin" className="text-link mt-6">
            Staff administration <Icon name="diagonal" />
          </a>
          <p className="demo-note">
            App accounts and the staff administration login are separate. No online payments are
            taken.
          </p>
        </div>
      </div>
    )
  const employee = user.role === 'employee'
  const nav = employee
    ? ['Overview', 'Assigned Jobs', 'Documents', 'Profile Settings']
    : ['Overview', ...Object.keys(sections)]
  const collection = tab === 'Assigned Jobs' ? 'jobs' : sections[tab]
  const docs = (records[collection] || []).filter((d) =>
    JSON.stringify(d).toLowerCase().includes(search.toLowerCase()),
  )
  return (
    <div className="portal">
      <aside className={`portal-sidebar ${drawer ? 'open' : ''}`}>
        <Logo supplied light />
        <span className="portal-type mt-8">{employee ? 'EMPLOYEE' : 'CUSTOMER'} WORKSPACE</span>
        <nav>
          {nav.map((n, i) => (
            <button
              key={n}
              className={tab === n ? 'active' : ''}
              onClick={() => {
                setTab(n)
                setDrawer(false)
                setSearch('')
                setCreating(false)
                setError('')
              }}
            >
              <Icon name={['grid', 'building', 'document', 'calendar'][i % 4]} />
              {n}
            </button>
          ))}
        </nav>
        <button className="portal-back" onClick={() => go('home')}>
          ← Back to website
        </button>
        <button className="portal-back" onClick={logout} disabled={pending}>
          <Icon name="logout" />
          Sign out
        </button>
        <div className="sidebar-person">
          <span className="avatar">{user.name.slice(0, 2).toUpperCase()}</span>
          <div>
            <strong>{user.name}</strong>
            <small>{employee ? 'Employee' : 'Customer'} account</small>
          </div>
        </div>
      </aside>
      <div className="portal-main">
        <header className="portal-top">
          <button
            className="mobile-toggle"
            aria-label="Toggle workspace navigation"
            onClick={() => setDrawer(!drawer)}
          >
            <Icon name="menu" />
          </button>
          <span>Workspace / {tab}</span>
          <span className="demo-pill">Secure live workspace</span>
        </header>
        <main className="portal-content">
          <div className="portal-heading">
            <div>
              <div className="eyebrow">YOUR PROPERTY. OUR COMMITMENT.</div>
              <h1>{tab === 'Overview' ? `Welcome, ${user.name.split(' ')[0]}.` : tab}</h1>
              <p className="muted">Your records are saved securely and available across devices.</p>
            </div>
            <button className="btn" onClick={() => go('quote')}>
              Request a service
              <Icon name="arrow" />
            </button>
          </div>
          {error && (
            <div className="notice" role="alert">
              {error}
            </div>
          )}
          {notice && (
            <div className="notice" role="status">
              {notice}
              <button onClick={() => setNotice('')} aria-label="Dismiss">
                <Icon name="close" />
              </button>
            </div>
          )}
          {tab === 'Overview' ? (
            <>
              <div className="stats-grid">
                {[
                  ['Enquiries', 'enquiries'],
                  ['Quotations', 'quotations'],
                  ['Jobs', 'jobs'],
                  ['Appointments', 'bookings'],
                ].map(([name, key]) => (
                  <button
                    className="stat-card"
                    key={key}
                    onClick={() =>
                      setTab(
                        Object.keys(sections).find((k) => sections[k] === key) || 'Assigned Jobs',
                      )
                    }
                  >
                    <span>
                      {name}
                      <Icon name="document" />
                    </span>
                    <strong>{(records[key] || []).length}</strong>
                    <small>Accessible records · up to 100 most recent</small>
                  </button>
                ))}
              </div>
              <section className="panel">
                <h3>Your latest activity</h3>
                {Object.entries(records)
                  .flatMap(([kind, items]) => items.map((item) => ({ ...item, kind })))
                  .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
                  .slice(0, 8)
                  .map((d) => (
                    <button
                      key={d.id}
                      className="activity-row"
                      onClick={() => {
                        setTab(
                          Object.keys(sections).find((k) => sections[k] === d.kind) ||
                            'Assigned Jobs',
                        )
                        setModal(d)
                      }}
                    >
                      <Icon name="document" />
                      <div>
                        <strong>{d.title || d.reference || d.kind}</strong>
                        <small>
                          {d.createdAt ? new Date(d.createdAt).toLocaleDateString('en-ZA') : ''}
                        </small>
                      </div>
                      <span className="badge">{d.status || 'Received'}</span>
                      <Icon name="arrow" />
                    </button>
                  ))}
                {!Object.values(records).some((x) => x.length) && (
                  <p className="muted py-8">
                    Your workspace is ready. Add a property or request your first service to get
                    started.
                  </p>
                )}
              </section>
            </>
          ) : collection === 'profile' ? (
            <form
              className="panel settings-form"
              onSubmit={(e) => {
                e.preventDefault()
                const data = new FormData(e.currentTarget)
                mutate({
                  collection: 'profile',
                  name: data.get('name'),
                  telephone: data.get('telephone'),
                })
              }}
            >
              <h3>Personal information</h3>
              <label className="field">
                Full name
                <input
                  name="name"
                  defaultValue={user.name}
                  minLength={2}
                  maxLength={300}
                  required
                />
              </label>
              <label className="field">
                Telephone
                <input
                  name="telephone"
                  type="tel"
                  defaultValue={user.telephone || ''}
                  maxLength={300}
                />
              </label>
              <label className="field">
                Account email
                <input type="email" value={user.email} disabled />
                <small>Contact BRAOB for account email changes.</small>
              </label>
              <button className="btn" disabled={pending}>
                {pending ? 'Saving…' : 'Save profile'}
              </button>
            </form>
          ) : (
            <section className="panel">
              <div className="table-toolbar">
                <label className="search-box">
                  <Icon name="search" />
                  <input
                    placeholder={`Search ${tab.toLowerCase()}…`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </label>
                {['properties', 'bookings', 'messages'].includes(collection) && (
                  <button className="btn small" onClick={() => setCreating(!creating)}>
                    {creating
                      ? 'Cancel'
                      : '+ Add ' +
                        (collection === 'properties'
                          ? 'property'
                          : collection === 'bookings'
                            ? 'request'
                            : 'message')}
                  </button>
                )}
              </div>
              {creating && (
                <form
                  className="mb-8 border-b border-[#d8e5dc] pb-8"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const f = new FormData(e.currentTarget)
                    mutate({
                      collection,
                      title: f.get('title'),
                      address: f.get('address'),
                      propertyType: f.get('propertyType'),
                      body: f.get('body'),
                      date: f.get('date'),
                      notes: f.get('notes'),
                    })
                  }}
                >
                  {collection === 'properties' ? (
                    <>
                      <label className="field">
                        Property name
                        <input name="title" required maxLength={200} />
                      </label>
                      <label className="field">
                        Address
                        <input name="address" required maxLength={300} />
                      </label>
                      <label className="field">
                        Property type
                        <select name="propertyType">
                          <option>Residential</option>
                          <option>Commercial</option>
                          <option>Estate</option>
                          <option>Industrial</option>
                        </select>
                      </label>
                    </>
                  ) : collection === 'bookings' ? (
                    <>
                      <label className="field">
                        Service
                        <input name="title" required />
                      </label>
                      <label className="field">
                        Requested date
                        <input name="date" type="datetime-local" required />
                      </label>
                      <label className="field">
                        Notes
                        <textarea name="notes" maxLength={300} />
                      </label>
                      <p className="demo-note">
                        This is a booking request, not a confirmed appointment. Staff will confirm
                        scheduling.
                      </p>
                    </>
                  ) : (
                    <label className="field">
                      Your message
                      <textarea name="body" required maxLength={10000} rows={4} />
                    </label>
                  )}
                  <button className="btn" disabled={pending}>
                    {pending ? 'Saving…' : 'Save securely'}
                  </button>
                </form>
              )}
              {collection === 'documents' && (
                <form
                  className="upload-area mb-8"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const f = new FormData(e.currentTarget)
                    start(async () => {
                      try {
                        const result = await uploadDocument(f)
                        if (result.error) setError(result.error)
                        else {
                          await refresh()
                          setNotice('Private document uploaded successfully.')
                          router.refresh()
                        }
                      } catch {
                        setError('The upload failed. Please retry.')
                      }
                    })
                  }}
                >
                  <Icon name="upload" size={28} />
                  <strong>Upload supporting photographs or documents</strong>
                  <input
                    name="file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    required
                  />
                  <label className="field full">
                    Description
                    <input
                      name="description"
                      placeholder="Property, quotation reference, or before/after details"
                      maxLength={300}
                    />
                  </label>
                  <span>JPG, PNG, WEBP or PDF · Maximum 5 MB · Private storage</span>
                  <button className="btn" disabled={pending}>
                    {pending ? 'Uploading…' : 'Upload securely'}
                  </button>
                </form>
              )}
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Reference / title</th>
                      <th>Created</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <strong>
                            {d.title || d.reference || String(d.filename || 'Document')}
                          </strong>
                          <small>
                            {d.description
                              ? String(d.description)
                              : d.address
                                ? String(d.address)
                                : d.reference}
                          </small>
                        </td>
                        <td>
                          {d.createdAt ? new Date(d.createdAt).toLocaleDateString('en-ZA') : '—'}
                        </td>
                        <td>
                          <span className="badge">{d.status || 'Received'}</span>
                        </td>
                        <td>
                          <button className="text-link" onClick={() => setModal(d)}>
                            View
                            <Icon name="arrow" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!docs.length && (
                      <tr>
                        <td colSpan={4} className="empty">
                          {search
                            ? 'No matching records.'
                            : 'No records yet. New entries will appear here when created.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              {collection === 'payments' && (
                <p className="demo-note">
                  Payment history is recorded by authorised staff. This website does not process
                  online payments.
                </p>
              )}
            </section>
          )}
          <div className="workspace-foot">
            BRAOB (PTY) LTD · Secure property services
            <span>Private account data</span>
          </div>
        </main>
      </div>
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Record details"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="panel-title">
              <h2>{modal.title || modal.reference || 'Record details'}</h2>
              <button onClick={() => setModal(null)} aria-label="Close">
                <Icon name="close" />
              </button>
            </div>
            <div className="review">
              {Object.entries(modal)
                .filter(
                  ([k, v]) =>
                    !['id', 'owner', 'updatedAt', 'assignedEmployee'].includes(k) &&
                    v !== null &&
                    typeof v !== 'object',
                )
                .map(([k, v]) => (
                  <div key={k}>
                    <span>{label(k)}</span>
                    <strong>
                      {['labour', 'materials', 'amount'].includes(k) ? money(v) : String(v)}
                    </strong>
                  </div>
                ))}
            </div>
            {collection === 'quotations' && (
              <>
                <div className="quote-total">
                  <span>Total</span>
                  <strong>
                    {money(
                      (Number(modal.labour || 0) + Number(modal.materials || 0)) *
                        (1 + Number(modal.taxPercent || 0) / 100),
                    )}
                  </strong>
                </div>
                {modal.status === 'Sent' && (
                  <div className="modal-actions">
                    <button
                      className="btn"
                      disabled={pending}
                      onClick={() => {
                        if (window.confirm('Approve this quotation and notify BRAOB?'))
                          mutate({ collection, id: modal.id, decision: 'Approved' })
                      }}
                    >
                      Approve quotation
                    </button>
                    <button
                      className="btn btn-outline"
                      disabled={pending}
                      onClick={() => {
                        if (window.confirm('Decline this quotation?'))
                          mutate({ collection, id: modal.id, decision: 'Declined' })
                      }}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </>
            )}
            {collection === 'jobs' && employee && (
              <form
                className="mt-6"
                onSubmit={(e) => {
                  e.preventDefault()
                  const f = new FormData(e.currentTarget)
                  mutate({
                    collection,
                    id: modal.id,
                    status: f.get('status'),
                    completionReport: f.get('completionReport'),
                  })
                }}
              >
                <label className="field">
                  Job status
                  <select name="status" defaultValue={modal.status}>
                    {['Scheduled', 'In progress', 'Quality inspection', 'Completed'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Completion report
                  <textarea
                    name="completionReport"
                    rows={4}
                    maxLength={10000}
                    defaultValue={String(modal.completionReport || '')}
                  />
                </label>
                <button className="btn" disabled={pending}>
                  Save progress
                </button>
              </form>
            )}
            {collection === 'invoices' && user?.role === 'customer' && modal.status !== 'Paid' && (
              <div className="pay-box">
                {pay?.enabled ? (
                  <>
                    <button className="btn" disabled={pending} onClick={() => payNow(modal.id)}>
                      {pending ? 'Please wait…' : 'Pay securely online with PayFast'}
                      <Icon name="arrow" />
                    </button>
                    <small>
                      You will be taken to PayFast’s secure payment page to review and pay the amount.
                      BRAOB never sees or stores your card details. Cancelling there takes no money.
                      {pay.sandbox && ' TEST MODE: no real money is taken.'}
                    </small>
                  </>
                ) : (
                  <small>
                    Online payment is not available at the moment. Please pay by EFT using the invoice
                    number as your reference, or contact BRAOB.
                  </small>
                )}
              </div>
            )}
            {['quotations', 'invoices'].includes(collection) && (
              <button className="text-link mt-6" onClick={() => window.print()}>
                Print / Save as PDF
                <Icon name="document" />
              </button>
            )}
            {collection === 'documents' && typeof modal.url === 'string' && (
              <a
                className="btn mt-6"
                href={`/api/app/documents/${encodeURIComponent(modal.id)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open secure file
                <Icon name="diagonal" />
              </a>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
