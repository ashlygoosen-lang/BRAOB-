import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createHash } from 'node:crypto'
import ts from 'typescript'

// Transpile the TypeScript sources into a temp dir so they can be imported as ES modules.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'payfast-'))
for (const name of ['payfast', 'payfast-itn']) {
  let out = ts.transpileModule(fs.readFileSync(`src/lib/${name}.ts`, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText
  out = out.replace(/from '\.\/payfast'/g, "from './payfast.mjs'")
  fs.writeFileSync(path.join(dir, `${name}.mjs`), out)
}
const pf = await import(path.join(dir, 'payfast.mjs'))
const { processItn } = await import(path.join(dir, 'payfast-itn.mjs'))

// Independent reference implementation of PayFast's documented signing (PHP urlencode semantics).
const phpEnc = (v) => encodeURIComponent(v).replace(/%20/g, '+').replace(/[!'()*~]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase())
const md5 = (s) => createHash('md5').update(s).digest('hex')
const sign = (pairs, pass = '') => md5(pairs.map(([k, v]) => `${k}=${phpEnc(v)}`).join('&') + (pass ? `&passphrase=${phpEnc(pass)}` : ''))

test('urlencode matches PHP urlencode()', () => {
  assert.equal(pf.phpUrlEncode('John Doe'), 'John+Doe')
  assert.equal(pf.phpUrlEncode('a@b.co.za'), 'a%40b.co.za')
  assert.equal(pf.phpUrlEncode("it's (ok)*~!"), 'it%27s+%28ok%29%2A%7E%21')
  assert.equal(pf.phpUrlEncode('https://x.co/portal?payment=success'), 'https%3A%2F%2Fx.co%2Fportal%3Fpayment%3Dsuccess')
})

test('config: sandbox by default with test credentials; live requires credentials AND passphrase', () => {
  const d = pf.getPayFastConfig({})
  assert.deepEqual([d.sandbox, d.enabled, d.merchantId], [true, true, '10000100'])
  assert.equal(pf.getPayFastConfig({ PAYFAST_SANDBOX: 'false' }).enabled, false)
  assert.equal(pf.getPayFastConfig({ PAYFAST_SANDBOX: 'false', PAYFAST_MERCHANT_ID: '1', PAYFAST_MERCHANT_KEY: 'k' }).enabled, false)
  const live = pf.getPayFastConfig({ PAYFAST_SANDBOX: 'false', PAYFAST_MERCHANT_ID: '1', PAYFAST_MERCHANT_KEY: 'k', PAYFAST_PASSPHRASE: 'p' })
  assert.deepEqual([live.sandbox, live.enabled], [false, true])
  assert.equal(pf.processUrl(true), 'https://sandbox.payfast.co.za/eng/process')
  assert.equal(pf.processUrl(false), 'https://www.payfast.co.za/eng/process')
})

const cfg = (over = {}) => ({ ...pf.getPayFastConfig({}), ...over })
const checkoutFor = (config, amountCents = 172500) =>
  pf.buildCheckout({ config, siteUrl: 'https://braob.example/', paymentRef: 'BR-ABC-1234', amountCents, itemName: 'BRAOB invoice BR-ABC', itemDescription: 'Roof repair', invoiceId: 7, invoiceReference: 'BR-ABC', customerName: 'Thandi Mokoena-Smith', customerEmail: 'thandi@example.com' })

test('checkout form: documented order, amount format, URLs, signature last and correct', () => {
  const c = checkoutFor(cfg())
  const names = c.fields.map((f) => f.name)
  assert.equal(c.action, 'https://sandbox.payfast.co.za/eng/process')
  assert.equal(names.at(-1), 'signature')
  const body = Object.fromEntries(c.fields.map((f) => [f.name, f.value]))
  assert.equal(body.amount, '1725.00')
  assert.equal(body.name_first, 'Thandi'); assert.equal(body.name_last, 'Mokoena-Smith')
  assert.equal(body.notify_url, 'https://braob.example/api/payfast/notify')
  assert.equal(body.return_url, 'https://braob.example/portal?payment=success')
  assert.equal(body.cancel_url, 'https://braob.example/portal?payment=cancelled')
  assert.equal(body.custom_int1, '7')
  // order must follow PayFast's documented sequence, not alphabetical
  const order = pf.CHECKOUT_FIELD_ORDER
  const idx = names.slice(0, -1).map((n) => order.indexOf(n))
  assert.deepEqual(idx, [...idx].sort((a, b) => a - b)); assert.ok(idx.every((i) => i >= 0))
  assert.notDeepEqual(names.slice(0, -1), [...names.slice(0, -1)].sort())
  // signature equals independent computation over the posted fields (blank values skipped)
  assert.equal(body.signature, sign(c.fields.slice(0, -1).map((f) => [f.name, f.value])))
})
test('checkout signature includes the passphrase when set', () => {
  const c = checkoutFor(cfg({ passphrase: 'My Secret!' }))
  const sig = c.fields.at(-1).value
  assert.equal(sig, sign(c.fields.slice(0, -1).map((f) => [f.name, f.value]), 'My Secret!'))
  assert.notEqual(sig, checkoutFor(cfg()).fields.at(-1).value)
})

// ---------- ITN processing ----------
const PF_IP = '197.97.145.144'
function itn(config, over = {}, pass = config.passphrase) {
  const fields = {
    m_payment_id: 'BR-ABC-1234', pf_payment_id: '1089250', payment_status: 'COMPLETE', item_name: 'BRAOB invoice BR-ABC',
    item_description: 'Roof repair', amount_gross: '1725.00', amount_fee: '-39.67', amount_net: '1685.33',
    custom_str1: 'BR-ABC', custom_str2: '', custom_int1: '7', custom_int2: '', name_first: 'Thandi', name_last: 'Mokoena-Smith',
    email_address: 'thandi@example.com', merchant_id: config.merchantId, ...over,
  }
  const pairs = Object.entries(fields)
  return [...pairs, ['signature', sign(pairs, pass)]]
}
function deps(over = {}) {
  const calls = { recorded: [], settled: [], confirmed: 0 }
  const d = {
    validIps: async () => [PF_IP, '41.74.179.194'],
    confirm: async () => { calls.confirmed++; return true },
    loadInvoice: async (id) => (id === '7' ? { id: 7, amountCents: 172500, paidCents: 0, owner: 3 } : null),
    recordPayment: async (p) => { calls.recorded.push(p); return true },
    markInvoicePaidIfSettled: async (id) => { calls.settled.push(id) },
    ...over,
  }
  return { d, calls }
}
const run = (pairs, ip = PF_IP, config = cfg(), d = deps().d) => processItn(pairs, ip, config, d)

test('valid notification records the payment and settles the invoice', async () => {
  const { d, calls } = deps()
  const r = await processItn(itn(cfg()), PF_IP, cfg(), d)
  assert.deepEqual([r.status, r.outcome], [200, 'recorded'])
  assert.deepEqual(calls.recorded[0], { invoiceId: 7, owner: 3, amountCents: 172500, pfPaymentId: '1089250', merchantRef: 'BR-ABC-1234' })
  assert.deepEqual(calls.settled, [7]); assert.equal(calls.confirmed, 1)
})
test('works with a passphrase; fails if the passphrase is wrong or missing', async () => {
  const c = cfg({ passphrase: 'Sup3r Secret' })
  assert.equal((await run(itn(c), PF_IP, c)).outcome, 'recorded')
  assert.equal((await run(itn(c, {}, 'wrong'), PF_IP, c)).status, 400)
  assert.equal((await run(itn(c, {}, ''), PF_IP, c)).status, 400)
})
test('tampered amount (signature no longer matches) is rejected', async () => {
  const p = itn(cfg()).map(([k, v]) => (k === 'amount_gross' ? [k, '1.00'] : [k, v]))
  const { d, calls } = deps(); const r = await processItn(p, PF_IP, cfg(), d)
  assert.deepEqual([r.status, r.reason], [400, 'bad signature']); assert.equal(calls.recorded.length, 0)
})
test('request from a non-PayFast IP is rejected, even with a valid signature', async () => {
  const { d, calls } = deps(); const r = await processItn(itn(cfg()), '203.0.113.9', cfg(), d)
  assert.deepEqual([r.status, r.reason], [400, 'source not a PayFast server']); assert.equal(calls.recorded.length, 0)
  assert.equal((await processItn(itn(cfg()), '', cfg(), d)).status, 400)
})
test('unknown invoice, wrong merchant, malformed body are rejected', async () => {
  assert.equal((await run(itn(cfg(), { custom_int1: '999' }))).reason, 'unknown invoice')
  assert.equal((await run(itn(cfg(), { merchant_id: '99999999' }))).reason, 'merchant mismatch')
  assert.equal((await run([['foo', 'bar']])).reason, 'malformed notification')
})
test('PayFast server confirmation failing blocks recording; network error asks PayFast to retry (500)', async () => {
  let { d, calls } = deps({ confirm: async () => false })
  let r = await processItn(itn(cfg()), PF_IP, cfg(), d)
  assert.deepEqual([r.status, calls.recorded.length], [400, 0])
  ;({ d, calls } = deps({ confirm: async () => { throw new Error('timeout') } }))
  r = await processItn(itn(cfg()), PF_IP, cfg(), d)
  assert.deepEqual([r.status, calls.recorded.length], [500, 0])
})
test('non-COMPLETE statuses are acknowledged but never recorded', async () => {
  for (const status of ['FAILED', 'PENDING', 'CANCELLED']) {
    const { d, calls } = deps(); const r = await processItn(itn(cfg(), { payment_status: status }), PF_IP, cfg(), d)
    assert.deepEqual([r.status, r.outcome, calls.recorded.length, calls.settled.length], [200, 'ignored', 0, 0], status)
  }
})
test('duplicate notification is acknowledged without double-recording or re-settling', async () => {
  const { d, calls } = deps({ recordPayment: async () => false }); const r = await processItn(itn(cfg()), PF_IP, cfg(), d)
  assert.deepEqual([r.status, r.outcome, calls.settled.length], [200, 'duplicate', 0])
})
test('amount above the balance owing is rejected; partial payment within balance is recorded', async () => {
  const { d } = deps({ loadInvoice: async () => ({ id: 7, amountCents: 172500, paidCents: 100000, owner: 3 }) })
  assert.equal((await processItn(itn(cfg()), PF_IP, cfg(), d)).reason, 'amount exceeds balance owing')
  const ok = await processItn(itn(cfg(), { amount_gross: '725.00' }), PF_IP, cfg(), d)
  assert.equal(ok.outcome, 'recorded')
})
test('zero / negative / junk amounts are rejected', async () => {
  for (const a of ['0.00', '-5.00', 'abc', '']) assert.equal((await run(itn(cfg(), { amount_gross: a }))).status, 400, a)
})
test('signature comparison is case-insensitive on the hex digest', async () => {
  const p = itn(cfg()).map(([k, v]) => (k === 'signature' ? [k, v.toUpperCase()] : [k, v]))
  assert.equal((await run(p)).outcome, 'recorded')
})
