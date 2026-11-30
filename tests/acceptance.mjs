// End-to-end acceptance test for the BRAOB platform.
// Run against a FRESH database with a production build running:
//   pnpm build && pnpm start        (with DATABASE_URL pointing at an empty DB)
//   node tests/acceptance.mjs       (BASE_URL defaults to http://localhost:3000)
// It creates a staff account, so never run it against the live database.
const BASE = process.env.BASE_URL || 'http://localhost:3000', ORIGIN = BASE
let pass = 0, fail = 0
const ok = (name, cond, extra = '') => { cond ? pass++ : fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${cond ? '' : '  -> ' + extra}`) }
async function call(path, { method = 'GET', body, token, cookie, origin = true, form } = {}) {
  const headers = {}
  if (origin) headers.Origin = ORIGIN
  if (token) headers.Authorization = `JWT ${token}`
  if (cookie) headers.Cookie = `app-session=${cookie}`
  let payload
  if (form) payload = form
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }
  const res = await fetch(BASE + path, { method, headers, body: payload, redirect: 'manual' })
  let json = null; const text = await res.text(); try { json = JSON.parse(text) } catch {}
  const sc = res.headers.getSetCookie?.() || []
  const session = sc.map(c => /^app-session=([^;]*)/.exec(c)?.[1]).find(Boolean)
  return { status: res.status, json, text, session, headers: res.headers, setCookie: sc }
}
const stamp = Date.now(), pw = 'Correct-horse-123'
// --- boot / migrations on empty DB
let r = await call('/admin'); ok('admin page loads (triggers production migrations on fresh DB)', r.status === 200, r.status)
for (const p of ['/', '/about', '/services', '/industries', '/projects', '/contact', '/quote', '/portal', '/privacy', '/terms', '/service-0', '/service-6']) {
  r = await call(p); ok(`public page ${p}`, r.status === 200, r.status)
}
// --- staff bootstrap
r = await call('/api/admins/first-register', { method: 'POST', body: { email: `staff${stamp}@braob.test`, password: pw, 'confirm-password': pw } })
ok('first staff account can be registered', r.status === 200 && !!r.json?.token, r.status + r.text.slice(0, 120))
const admin = r.json?.token
r = await call('/api/admins/first-register', { method: 'POST', body: { email: `evil${stamp}@braob.test`, password: pw, 'confirm-password': pw } })
ok('second first-register is refused (no open admin signup)', r.status >= 400, r.status)
// --- customers via app auth
r = await call('/api/app/auth', { method: 'POST', body: { action: 'signup', acceptTerms: true, email: `a${stamp}@x.test`, password: pw, name: 'Customer A' } })
ok('customer A signs up and gets session cookie', r.status === 200 && r.json?.user?.role === 'customer' && !!r.session, r.status + r.text.slice(0, 120))
const A = { id: r.json?.user?.id, cookie: r.session }
const secureFlag = r.setCookie.some(c => /app-session/.test(c) && /Secure/i.test(c)) && r.setCookie.some(c => /HttpOnly/i.test(c))
ok('session cookie is HttpOnly + Secure in production', secureFlag, r.setCookie.join(' | '))
r = await call('/api/app/auth', { method: 'POST', body: { action: 'signup', acceptTerms: true, email: `b${stamp}@x.test`, password: pw, name: 'Customer B' } })
const B = { id: r.json?.user?.id, cookie: r.session }
ok('customer B signs up', !!B.cookie, r.status)
r = await call('/api/app/auth', { method: 'POST', body: { action: 'signup', acceptTerms: true, email: `a${stamp}@x.test`, password: pw, name: 'Dup' } })
ok('duplicate email signup rejected', r.status === 400, r.status)
r = await call('/api/app/auth', { method: 'POST', body: { action: 'login', email: `a${stamp}@x.test`, password: 'wrong-password-123' } })
ok('wrong password rejected', r.status === 400, r.status)
r = await call('/api/app/auth', { method: 'POST', body: { action: 'login', email: `a${stamp}@x.test`, password: pw }, origin: false })
ok('cross-origin / missing-origin auth refused (403)', r.status === 403, r.status)
r = await call('/api/app/auth', { method: 'POST', body: { action: 'signup', acceptTerms: true, email: `s${stamp}@x.test`, password: 'short', name: 'Shorty' } })
ok('password under 10 chars rejected', r.status === 400, r.status)
r = await call('/api/app/auth', { method: 'POST', body: { action: 'signup', acceptTerms: true, email: `r${stamp}@x.test`, password: pw, name: 'Roleplay', role: 'employee' } })
let roleCheck = await call(`/api/users?where[email][equals]=r${stamp}@x.test`, { token: admin })
ok('signup cannot self-assign employee role', roleCheck.json?.docs?.[0]?.role === 'customer', JSON.stringify(roleCheck.json?.docs?.[0]?.role))
// --- staff creates employee
r = await call('/api/users', { method: 'POST', token: admin, body: { email: `emp${stamp}@braob.test`, password: pw, name: 'Employee One', role: 'employee' } })
const emp = r.json?.doc?.id; ok('staff creates employee account', !!emp && r.json?.doc?.role === 'employee', r.status + r.text.slice(0, 150))
r = await call('/api/app/auth', { method: 'POST', body: { action: 'login', email: `emp${stamp}@braob.test`, password: pw } })
const E = { cookie: r.session }; ok('employee signs in', r.status === 200 && r.json?.user?.role === 'employee' && !!E.cookie, r.status)
// --- enquiries
r = await call('/api/enquiries', { method: 'POST', body: { consent: true, name: 'Walk In', email: 'walk@in.test', telephone: '0765520236', description: 'Need a roof inspection', services: ['Roofing'] } })
const enqRef = r.json?.doc?.reference
ok('anonymous enquiry saved with reference', r.status === 201 && /^BR-/.test(enqRef || ''), r.status + r.text.slice(0, 150))
r = await call('/api/enquiries', { method: 'POST', body: { consent: false, name: 'No', email: 'n@o.test', telephone: '0765520236', description: 'no consent' } })
ok('enquiry without consent rejected', r.status >= 400, r.status)
r = await call('/api/enquiries', { token: A.cookie })
r = await call('/api/enquiries', { cookie: undefined })
ok('anonymous cannot list enquiries', r.status === 403 || (r.json?.docs?.length ?? 0) === 0, r.status)
r = await call('/api/enquiries', { token: admin })
ok('staff sees the enquiry inbox', (r.json?.docs || []).some(d => d.reference === enqRef), r.status)
// need tokens for REST as users: login via REST to get JWT for A, B, E
const jwt = async (email) => (await call('/api/users/login', { method: 'POST', body: { email, password: pw } })).json?.token
A.token = await jwt(`a${stamp}@x.test`); B.token = await jwt(`b${stamp}@x.test`); E.token = await jwt(`emp${stamp}@braob.test`)
// --- properties/ownership isolation
r = await call('/api/properties', { method: 'POST', token: A.token, body: { title: 'A House', address: '1 Main Rd' } })
ok('customer creates own property', r.status === 201 && r.json?.doc?.owner === A.id || r.json?.doc?.owner?.id === A.id, r.status + r.text.slice(0, 150))
r = await call('/api/properties', { token: B.token }); ok("customer B cannot see A's properties", (r.json?.docs?.length ?? 0) === 0, r.text.slice(0, 100))
r = await call('/api/properties', { method: 'POST', token: E.token, body: { title: 'Emp', address: 'x' } })
ok('employee cannot create customer properties', r.status >= 400, r.status)
const chkAdmin = async (l) => { const m = await call('/api/admins/me', { token: admin }); console.log('   [checkpoint]', l, 'admin session:', m.status, m.json?.user ? 'valid' : 'INVALID ' + m.text.slice(0,80)) }
await chkAdmin('before quotations')
// --- quotation workflow
r = await call('/api/quotations', { method: 'POST', token: admin, body: { title: 'Roof repair', owner: A.id, labour: 1000, materials: 500, taxPercent: 15, terms: '50% deposit', status: 'Sent' } })
const qid = r.json?.doc?.id; ok('staff creates a Sent quotation for customer A', r.status === 201 && !!qid, r.status + r.text.slice(0, 200))
r = await call('/api/quotations', { method: 'POST', token: admin, body: { title: 'Bad owner', owner: emp, labour: 1, status: 'Sent' } })
ok('quotation cannot be owned by an employee account', r.status >= 400, r.status)
r = await call('/api/quotations', { token: A.token }); ok('customer A sees the quotation', (r.json?.docs || []).some(d => d.id === qid), r.text.slice(0, 120))
r = await call('/api/quotations', { token: B.token }); ok('customer B does not see it', (r.json?.docs?.length ?? 0) === 0)
r = await call(`/api/quotations/${qid}`, { method: 'PATCH', token: A.token, body: { labour: 1 } })
const chk = await call(`/api/quotations/${qid}`, { token: admin })
ok('customer cannot change the price', chk.json?.labour === 1000, 'labour=' + chk.json?.labour)
r = await call(`/api/quotations/${qid}`, { method: 'PATCH', token: B.token, body: { decision: 'Approved' } })
ok('customer B cannot approve A\'s quotation', r.status >= 400, r.status)
r = await call(`/api/quotations/${qid}`, { method: 'PATCH', token: A.token, body: { decision: 'Approved' } })
const after = await call(`/api/quotations/${qid}`, { token: admin })
ok('customer A approves; status becomes Approved', after.json?.status === 'Approved', after.json?.status)
r = await call('/api/quotations', { method: 'POST', token: admin, body: { title: 'Pending one', owner: A.id, labour: 10 } })
const pid = r.json?.doc?.id
r = await call(`/api/quotations/${pid}`, { method: 'PATCH', token: A.token, body: { decision: 'Approved' } })
ok('a not-yet-sent quotation cannot be approved by customer', r.status >= 400, r.status)
await chkAdmin('after quotations')
// --- job workflow
r = await call('/api/jobs', { method: 'POST', token: admin, body: { title: 'Roof job', owner: A.id, assignedEmployee: emp, instructions: 'Start Monday' } })
const jid = r.json?.doc?.id; ok('staff creates job assigned to employee', r.status === 201 && !!jid, r.status + r.text.slice(0, 200))
r = await call('/api/jobs', { token: E.token }); ok('assigned employee sees the job', (r.json?.docs || []).some(d => d.id === jid))
r = await call('/api/jobs', { token: B.token }); ok('customer B cannot see the job', (r.json?.docs?.length ?? 0) === 0)
r = await call(`/api/jobs/${jid}`, { method: 'PATCH', token: E.token, body: { status: 'In progress', completionReport: 'Half done' } })
const j1 = await call(`/api/jobs/${jid}`, { token: admin }); ok('employee updates job progress', j1.json?.status === 'In progress' && j1.json?.completionReport === 'Half done', JSON.stringify(j1.json?.status))
r = await call(`/api/jobs/${jid}`, { method: 'PATCH', token: A.token, body: { status: 'Completed' } })
const j2 = await call(`/api/jobs/${jid}`, { token: admin }); ok('customer cannot change job status', j2.json?.status === 'In progress', j2.json?.status)
await chkAdmin('after jobs')
// --- bookings, invoices, payments
r = await call('/api/bookings', { method: 'POST', token: A.token, body: { title: 'Inspection', date: new Date(Date.now() + 86400000 * 3).toISOString(), notes: 'Morning' } })
const bid = r.json?.doc?.id; ok('customer requests a booking (status Requested)', r.status === 201 && r.json?.doc?.status === 'Requested', r.status + r.text.slice(0, 150))
r = await call(`/api/bookings/${bid}`, { method: 'PATCH', token: A.token, body: { status: 'Confirmed' } })
const bk = await call(`/api/bookings/${bid}`, { token: admin }); ok('customer cannot self-confirm booking', bk.json?.status === 'Requested', bk.json?.status)
r = await call(`/api/bookings/${bid}`, { method: 'PATCH', token: admin, body: { status: 'Confirmed' } }); ok('staff confirms booking', r.status === 200)
r = await call('/api/invoices', { method: 'POST', token: admin, body: { title: 'INV-1', owner: A.id, amount: 1725, status: 'Unpaid' } })
const iid = r.json?.doc?.id; ok('staff issues invoice', r.status === 201 && !!iid, r.status + r.text.slice(0, 150))
r = await call('/api/invoices', { token: A.token }); ok('customer sees own invoice', (r.json?.docs || []).some(d => d.id === iid))
r = await call('/api/invoices', { token: B.token }); ok('other customer cannot see invoice', (r.json?.docs?.length ?? 0) === 0)
r = await call('/api/payments', { method: 'POST', token: admin, body: { title: 'Deposit', owner: A.id, invoice: iid, amount: 862.5, date: new Date().toISOString(), method: 'EFT' } })
ok('staff records a payment', r.status === 201, r.status + r.text.slice(0, 150))
// --- documents (private)
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
const form = new FormData(); form.append('_payload', JSON.stringify({ description: 'Roof photo' })); form.append('file', new Blob([png], { type: 'image/png' }), 'roof.png')
r = await call('/api/documents', { method: 'POST', token: A.token, form })
const did = r.json?.doc?.id; ok('customer uploads a private document', r.status === 201 && !!did, r.status + r.text.slice(0, 200))
r = await call(`/api/app/documents/${did}`, {}); ok('anonymous download refused (401)', r.status === 401, r.status)
r = await call(`/api/app/documents/${did}`, { cookie: A.cookie }); ok('owner downloads the file', r.status === 200 && /image\/png/.test(r.headers.get('content-type') || '') && /no-store/.test(r.headers.get('cache-control') || ''), r.status + ' ' + r.headers.get('content-type') + ' ' + r.headers.get('cache-control'))
r = await call(`/api/app/documents/${did}`, { cookie: B.cookie }); ok("other customer cannot download A's file", r.status === 403 || r.status === 404, r.status)
r = await call('/api/documents', { token: B.token }); ok("other customer cannot list A's documents", (r.json?.docs?.length ?? 0) === 0)
r = await call(`/api/documents/file/roof.png`, {}); ok('direct file URL not publicly readable', r.status === 401 || r.status === 403 || r.status === 404, r.status)
// --- admin boundaries
r = await call('/api/admins', { token: A.token }); ok('customer token cannot read staff accounts', r.status >= 400 || (r.json?.docs?.length ?? 0) === 0, r.status)
r = await call('/api/users', { token: A.token }); ok('customer cannot list other users', (r.json?.docs || []).every(d => d.id === A.id), r.text.slice(0, 100))
r = await call('/api/users', { method: 'PATCH', token: A.token, body: { role: 'employee' } })
r = await call(`/api/users/${A.id}`, { method: 'PATCH', token: A.token, body: { role: 'employee' } })
const me = await call(`/api/users/${A.id}`, { token: admin }); ok('customer cannot promote themselves to employee', me.json?.role === 'customer', me.json?.role)

// --- the portal's real server actions (what the website buttons call)
import fs from 'node:fs'
const manifest = JSON.parse(fs.readFileSync(process.env.ACTIONS_JSON || '.next/server/server-reference-manifest.json', 'utf8'))
const ACT = {}
for (const [id, v] of Object.entries(manifest.node || {})) ACT[v.exportedName || v.name] = id
async function action(name, args, cookie) {
  const res = await fetch(BASE + (name === 'submitEnquiry' ? '/quote' : '/portal'), { method: 'POST', headers: { Origin: ORIGIN, 'Next-Action': ACT[name], 'Content-Type': 'text/plain;charset=UTF-8', Accept: 'text/x-component', ...(cookie ? { Cookie: `app-session=${cookie}` } : {}) }, body: JSON.stringify(args) })
  const text = await res.text(); const line = text.split('\n').find(l => /^1:/.test(l))
  let val = null; try { val = JSON.parse(line.slice(2)) } catch {}
  return { status: res.status, val, text }
}
let x = await action('submitEnquiry', [{ name: 'Action User', email: 'act@x.test', telephone: '0765520236', description: 'Via the quote form', consent: true, services: ['Painting'] }])
ok('quote form action saves an enquiry and returns a reference', /^BR-/.test(x.val?.reference || ''), x.text.slice(0, 200))
x = await action('submitEnquiry', [{ name: 'A', email: 'bad', telephone: '1', description: 'x', consent: true }])
ok('quote form action validates input', !!x.val?.error, x.text.slice(0, 120))
x = await action('workspace', [], A.cookie); ok('portal workspace loads for customer A', x.val?.user?.role === 'customer' && Array.isArray(x.val?.records), x.text.slice(0, 200))
const wsQ = x.val?.records?.find(r => r.collection === 'quotations'); ok('workspace includes A\'s quotation(s) and invoices', (wsQ?.docs?.length ?? 0) >= 1 && (x.val.records.find(r => r.collection === 'invoices')?.docs?.length ?? 0) >= 1, JSON.stringify(wsQ?.docs?.length))
x = await action('workspace', [], undefined); ok('workspace returns nothing when signed out', x.val?.user === null)
r = await call('/api/quotations', { method: 'POST', token: admin, body: { title: 'Action quote', owner: A.id, labour: 200, status: 'Sent' } }); const q2 = r.json?.doc?.id
r = await call('/api/quotations', { method: 'POST', token: admin, body: { title: 'Decline me', owner: A.id, labour: 300, status: 'Sent' } }); const q3 = r.json?.doc?.id
x = await action('saveRecord', [{ collection: 'quotations', id: q2, decision: 'Approved' }], A.cookie); ok('portal "Approve" button works (numeric id)', x.val?.ok === true, x.text.slice(0, 200))
x = await action('saveRecord', [{ collection: 'quotations', id: q3, decision: 'Declined' }], A.cookie); ok('portal "Decline" button works', x.val?.ok === true, x.text.slice(0, 200))
r = await call(`/api/quotations/${q2}`, { token: admin }); ok('approved quotation status saved', r.json?.status === 'Approved', r.json?.status)
x = await action('saveRecord', [{ collection: 'quotations', id: q2, decision: 'Declined' }], B.cookie); ok('customer B cannot decide A\'s quotation via the portal', !!x.val?.error, x.text.slice(0, 120))
x = await action('saveRecord', [{ collection: 'jobs', id: jid, status: 'Quality inspection', completionReport: 'Roof done, inspecting' }], E.cookie); ok('employee portal job update works', x.val?.ok === true, x.text.slice(0, 200))
r = await call(`/api/jobs/${jid}`, { token: admin }); ok('job update persisted', r.json?.status === 'Quality inspection', r.json?.status)
x = await action('saveRecord', [{ collection: 'jobs', id: jid, status: 'Completed' }], A.cookie); ok('customer cannot update a job via the portal', !!x.val?.error, x.text.slice(0, 120))
x = await action('saveRecord', [{ collection: 'properties', title: 'Beach flat', address: '9 Sea Rd', propertyType: 'Flat' }], A.cookie); ok('portal adds a property', x.val?.ok === true, x.text.slice(0, 200))
x = await action('saveRecord', [{ collection: 'bookings', title: 'Gutter clean', date: '2027-02-01', notes: 'AM' }], A.cookie); ok('portal requests a booking', x.val?.ok === true, x.text.slice(0, 200))
x = await action('saveRecord', [{ collection: 'messages', body: 'Hello BRAOB' }], A.cookie); ok('portal sends a message', x.val?.ok === true, x.text.slice(0, 200))
x = await action('saveRecord', [{ collection: 'profile', name: 'Customer A Renamed', telephone: '0821112222' }], A.cookie); ok('portal updates profile', x.val?.ok === true, x.text.slice(0, 200))
x = await action('saveRecord', [{ collection: 'invoices', id: iid, status: 'Paid' }], A.cookie); ok('customer cannot mark invoices paid', !!x.val?.error, x.text.slice(0, 120))
x = await action('saveRecord', [{ collection: 'properties', title: 'X', address: 'Y' }], undefined); ok('saving while signed out is refused', !!x.val?.error)

// --- legal pages
const legalExpect = { '/terms': ['Terms of Use and Service', 'PayFast', 'Consumer Protection Act'], '/privacy': ['Privacy Policy', 'POPIA', 'Information Regulator', 'PayFast'], '/refunds': ['Refund and Cancellation Policy', 'seven (7) days', 'section 44'], '/cookies': ['Cookie Notice', 'app-session'], '/paia': ['PAIA Information Manual', 'section 51'], '/legal-notice': ['Legal Notice and Supplier Information', 'Registration number', 'Address for service'] }
for (const [path, needles] of Object.entries(legalExpect)) {
  const pg = await call(path); ok(`legal page ${path} renders with required content`, pg.status === 200 && needles.every((n) => pg.text.includes(n)), pg.status + ' missing: ' + needles.filter((n) => !pg.text.includes(n)).join(', '))
}
r = await call('/privacy'); ok('no leftover placeholder text on legal pages', !/To be confirmed|lorem|TODO|\[insert/i.test(r.text))
r = await call('/'); ok('site makes no request to Google Fonts', !/fonts\.googleapis|fonts\.gstatic/.test(r.text))
// --- terms acceptance at sign-up
r = await call('/api/app/auth', { method: 'POST', body: { action: 'signup', email: `noterms${stamp}@x.test`, password: pw, name: 'No Terms' } })
ok('sign-up without accepting terms is refused', r.status === 400, r.status)
r = await call(`/api/users?where[email][equals]=a${stamp}@x.test`, { token: admin })
ok('acceptance time recorded for customer A', !!r.json?.docs?.[0]?.termsAcceptedAt, JSON.stringify(r.json?.docs?.[0]?.termsAcceptedAt))
r = await call(`/api/users/${A.id}`, { method: 'PATCH', token: A.token, body: { termsAcceptedAt: '2000-01-01T00:00:00.000Z' } })
r = await call(`/api/users/${A.id}`, { token: admin }); ok('customer cannot rewrite their acceptance record', !String(r.json?.termsAcceptedAt).startsWith('2000'), r.json?.termsAcceptedAt)

// --- PayFast checkout (server action) and notification endpoint
import { createHash } from 'node:crypto'
const enc = (v) => encodeURIComponent(v).replace(/%20/g, '+').replace(/[!'()*~]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
x = await action('workspace', [], A.cookie); ok('workspace reports online payments enabled (sandbox)', x.val?.pay?.enabled === true && x.val?.pay?.sandbox === true, JSON.stringify(x.val?.pay))
x = await action('startInvoicePayment', [iid], A.cookie)
const co = x.val?.checkout; const f = Object.fromEntries((co?.fields || []).map((q) => [q.name, q.value]))
ok('customer gets a signed PayFast checkout for their invoice', x.val?.ok === true && co?.action === 'https://sandbox.payfast.co.za/eng/process' && f.merchant_id === '10000100', x.text.slice(0, 200))
ok('checkout amount is the balance owing from the database (1725.00 - 862.50 paid)', f.amount === '862.50', f.amount)
ok('checkout carries invoice id, notify/return/cancel URLs', f.custom_int1 === String(iid) && f.notify_url === `${BASE}/api/payfast/notify` && f.return_url.endsWith('/portal?payment=success') && f.cancel_url.endsWith('/portal?payment=cancelled'), JSON.stringify(f))
const body = (co?.fields || []).filter((q) => q.name !== 'signature').map((q) => `${q.name}=${enc(q.value)}`).join('&')
ok('checkout signature is valid', f.signature === createHash('md5').update(body).digest('hex'))
x = await action('startInvoicePayment', [iid, 'ignored-extra-arg'], A.cookie)
x = await action('startInvoicePayment', [iid], B.cookie); ok("customer B cannot pay (or see) A's invoice", !!x.val?.error && !x.val?.checkout, x.text.slice(0, 120))
x = await action('startInvoicePayment', [iid], E.cookie); ok('employee accounts cannot start payments', !!x.val?.error && !x.val?.checkout)
x = await action('startInvoicePayment', [iid], undefined); ok('signed-out visitors cannot start payments', !!x.val?.error && !x.val?.checkout)
x = await action('startInvoicePayment', [987654], A.cookie); ok('unknown invoice id refused', !!x.val?.error && !x.val?.checkout)
x = await action('startInvoicePayment', ['1 OR 1=1'], A.cookie); ok('non-numeric invoice id refused', !!x.val?.error && !x.val?.checkout)
// notification endpoint must reject anything that is not a verified PayFast notification
const forged = { m_payment_id: 'X', pf_payment_id: '999', payment_status: 'COMPLETE', amount_gross: '862.50', custom_int1: String(iid), merchant_id: '10000100' }
const forgedBody = Object.entries(forged).map(([k, v]) => `${k}=${enc(v)}`).join('&')
const sig = createHash('md5').update(forgedBody).digest('hex')
const notify = (b, h = {}) => fetch(BASE + '/api/payfast/notify', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', ...h }, body: b })
let nr = await notify(`${forgedBody}&signature=${sig}`); ok('forged notification with a valid signature from a non-PayFast source is rejected', nr.status === 400, nr.status)
nr = await notify(`${forgedBody}&signature=${sig}`, { 'X-Forwarded-For': '41.74.179.194' }); ok('spoofed X-Forwarded-For cannot bypass the source check', nr.status === 400, nr.status)
nr = await notify(`${forgedBody}&signature=deadbeef`); ok('notification with a bad signature is rejected', nr.status === 400, nr.status)
nr = await notify('garbage'); ok('malformed notification is rejected', nr.status === 400, nr.status)
nr = await fetch(BASE + '/api/payfast/notify'); ok('notification endpoint is POST-only', nr.status === 405, nr.status)
r = await call(`/api/invoices/${iid}`, { token: admin }); ok('rejected notifications did not change the invoice', r.json?.status === 'Unpaid', r.json?.status)
r = await call('/api/payments?where[provider][equals]=PayFast', { token: admin }); ok('rejected notifications created no payment', (r.json?.docs?.length ?? 0) === 0, r.text.slice(0, 100))

// --- logout
r = await call('/api/app/auth', { method: 'POST', body: { action: 'logout' } }); ok('logout endpoint works', r.status === 200)
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0)
