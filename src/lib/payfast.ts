import { createHash } from 'node:crypto'
import { lookup } from 'node:dns/promises'

/**
 * PayFast (https://www.payfast.co.za) custom-integration helpers.
 * Follows PayFast's published rules:
 *  - checkout signature = MD5 of the URL-encoded fields in PayFast's documented order (+ passphrase)
 *  - ITN (notification) security: (1) signature, (2) source host, (3) amount, (4) server confirmation
 */

export type PayFastConfig = {
  merchantId: string
  merchantKey: string
  passphrase: string
  sandbox: boolean
  /** True when payments can be started (credentials present). */
  enabled: boolean
}

// PayFast's public sandbox merchant. These are documented, shared TEST credentials (no real money).
const SANDBOX_MERCHANT_ID = '10000100'
const SANDBOX_MERCHANT_KEY = '46f0cd694581a'

export function getPayFastConfig(env: Record<string, string | undefined> = process.env): PayFastConfig {
  // Sandbox unless PAYFAST_SANDBOX is explicitly "false" — safe by default.
  const sandbox = (env.PAYFAST_SANDBOX ?? 'true').trim().toLowerCase() !== 'false'
  const merchantId = (env.PAYFAST_MERCHANT_ID ?? '').trim() || (sandbox ? SANDBOX_MERCHANT_ID : '')
  const merchantKey = (env.PAYFAST_MERCHANT_KEY ?? '').trim() || (sandbox ? SANDBOX_MERCHANT_KEY : '')
  const passphrase = (env.PAYFAST_PASSPHRASE ?? '').trim()
  // In live mode a passphrase is mandatory: the merchant key is visible in the checkout form, so the
  // passphrase (kept server-side) is what stops a customer forging a payment request.
  const enabled = Boolean(merchantId && merchantKey && (sandbox || passphrase))
  return { merchantId, merchantKey, passphrase, sandbox, enabled }
}

export const payFastHost = (sandbox: boolean) => (sandbox ? 'sandbox.payfast.co.za' : 'www.payfast.co.za')
export const processUrl = (sandbox: boolean) => `https://${payFastHost(sandbox)}/eng/process`
export const validateUrl = (sandbox: boolean) => `https://${payFastHost(sandbox)}/eng/query/validate`

/** Matches PHP's urlencode(): spaces become "+", everything except - _ . and alphanumerics is %XX (upper-case). */
export function phpUrlEncode(value: string): string {
  return encodeURIComponent(value)
    .replace(/%20/g, '+')
    .replace(/[!'()*~]/g, (ch) => '%' + ch.charCodeAt(0).toString(16).toUpperCase())
}

const md5 = (s: string) => createHash('md5').update(s).digest('hex')

/** Order PayFast requires for the checkout (form) signature — NOT alphabetical. */
export const CHECKOUT_FIELD_ORDER = [
  'merchant_id',
  'merchant_key',
  'return_url',
  'cancel_url',
  'notify_url',
  'name_first',
  'name_last',
  'email_address',
  'cell_number',
  'm_payment_id',
  'amount',
  'item_name',
  'item_description',
  'custom_int1',
  'custom_int2',
  'custom_int3',
  'custom_int4',
  'custom_int5',
  'custom_str1',
  'custom_str2',
  'custom_str3',
  'custom_str4',
  'custom_str5',
  'email_confirmation',
  'confirmation_address',
  'payment_method',
] as const

/** Checkout signature: documented order, blank values skipped, values trimmed, passphrase appended. */
export function checkoutSignature(pairs: [string, string][], passphrase: string): string {
  let s = pairs
    .filter(([, v]) => v.trim() !== '')
    .map(([k, v]) => `${k}=${phpUrlEncode(v.trim())}`)
    .join('&')
  if (passphrase) s += `&passphrase=${phpUrlEncode(passphrase.trim())}`
  return md5(s)
}

/** The string PayFast signed for an ITN: all posted fields in received order except `signature`. */
export function itnParamString(pairs: [string, string][]): string {
  return pairs
    .filter(([k]) => k !== 'signature')
    .map(([k, v]) => `${k}=${phpUrlEncode(v)}`)
    .join('&')
}

export function itnSignature(pairs: [string, string][], passphrase: string): string {
  let s = itnParamString(pairs)
  if (passphrase) s += `&passphrase=${phpUrlEncode(passphrase)}`
  return md5(s)
}

/** Amount in whole cents, parsed safely from a decimal string/number. */
export const toCents = (v: string | number): number => Math.round(Number(v) * 100)
export const formatAmount = (cents: number): string => (cents / 100).toFixed(2)

export type CheckoutInput = {
  config: PayFastConfig
  siteUrl: string
  /** Payment attempt reference sent back by PayFast as m_payment_id. */
  paymentRef: string
  amountCents: number
  itemName: string
  itemDescription?: string
  invoiceId: number | string
  invoiceReference: string
  customerName: string
  customerEmail: string
}

export type Checkout = { action: string; fields: { name: string; value: string }[] }

export function buildCheckout(i: CheckoutInput): Checkout {
  const [first, ...rest] = i.customerName.trim().split(/\s+/)
  const site = i.siteUrl.replace(/\/+$/, '')
  const values: Record<string, string> = {
    merchant_id: i.config.merchantId,
    merchant_key: i.config.merchantKey,
    return_url: `${site}/portal?payment=success`,
    cancel_url: `${site}/portal?payment=cancelled`,
    notify_url: `${site}/api/payfast/notify`,
    name_first: (first ?? '').slice(0, 100),
    name_last: rest.join(' ').slice(0, 100),
    email_address: i.customerEmail.slice(0, 100),
    m_payment_id: i.paymentRef.slice(0, 100),
    amount: formatAmount(i.amountCents),
    item_name: i.itemName.slice(0, 100),
    item_description: (i.itemDescription ?? '').slice(0, 255),
    custom_int1: String(i.invoiceId),
    custom_str1: i.invoiceReference.slice(0, 255),
  }
  const pairs: [string, string][] = CHECKOUT_FIELD_ORDER.filter((k) => (values[k] ?? '').trim() !== '').map(
    (k) => [k, values[k]],
  )
  const signature = checkoutSignature(pairs, i.config.passphrase)
  return {
    action: processUrl(i.config.sandbox),
    fields: [...pairs.map(([name, value]) => ({ name, value: value.trim() })), { name: 'signature', value: signature }],
  }
}

/** PayFast's published notification source hosts. */
export const VALID_HOSTS = ['www.payfast.co.za', 'w1w.payfast.co.za', 'w2w.payfast.co.za', 'sandbox.payfast.co.za']

let ipCache: { at: number; ips: string[] } | null = null
export async function resolveValidIps(): Promise<string[]> {
  if (ipCache && Date.now() - ipCache.at < 10 * 60_000) return ipCache.ips
  const found = await Promise.all(
    VALID_HOSTS.map((h) => lookup(h, { all: true }).then((r) => r.map((a) => a.address)).catch(() => [] as string[])),
  )
  const ips = [...new Set(found.flat())]
  if (ips.length) ipCache = { at: Date.now(), ips }
  return ips
}

/** Server-to-server confirmation: post the received parameters back to PayFast; it answers VALID. */
export async function confirmWithPayFast(paramString: string, sandbox: boolean): Promise<boolean> {
  const res = await fetch(validateUrl(sandbox), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: paramString,
    signal: AbortSignal.timeout(15_000),
  })
  return (await res.text()).trim() === 'VALID'
}

/** Best-effort client IP behind Railway's proxy. */
export function clientIp(headers: Headers): string {
  const xff = headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0].trim()
  return (headers.get('x-real-ip') ?? '').trim()
}
