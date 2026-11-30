import { itnSignature, itnParamString, toCents, type PayFastConfig } from './payfast'

export type ItnDeps = {
  validIps: () => Promise<string[]>
  confirm: (paramString: string, sandbox: boolean) => Promise<boolean>
  loadInvoice: (id: string) => Promise<{ id: number | string; amountCents: number; paidCents: number; owner: number | string | null } | null>
  /** Creates the payment record. Returns false when this PayFast payment was already recorded. */
  recordPayment: (p: {
    invoiceId: number | string
    owner: number | string | null
    amountCents: number
    pfPaymentId: string
    merchantRef: string
  }) => Promise<boolean>
  markInvoicePaidIfSettled: (invoiceId: number | string) => Promise<void>
}

export type ItnResult =
  | { status: 200; outcome: 'recorded' | 'duplicate' | 'ignored'; detail?: string }
  | { status: 400 | 500; outcome: 'rejected'; reason: string }

/**
 * Handles a PayFast Instant Transaction Notification. Every security check PayFast documents must pass
 * before anything is written: signature, source host, amount and server-side confirmation.
 */
export async function processItn(
  pairs: [string, string][],
  sourceIp: string,
  config: PayFastConfig,
  deps: ItnDeps,
): Promise<ItnResult> {
  const get = (k: string) => pairs.find(([key]) => key === k)?.[1] ?? ''
  const reject = (reason: string, status: 400 | 500 = 400): ItnResult => ({ status, outcome: 'rejected', reason })

  // 0. Basic shape
  if (!get('signature') || !get('pf_payment_id') || !get('custom_int1')) return reject('malformed notification')
  if (get('merchant_id') !== config.merchantId) return reject('merchant mismatch')

  // 1. Signature
  if (itnSignature(pairs, config.passphrase) !== get('signature').toLowerCase()) return reject('bad signature')

  // 2. Source host
  const ips = await deps.validIps()
  if (!sourceIp || !ips.includes(sourceIp)) return reject('source not a PayFast server')

  // 3. Amount / data check against OUR record of the invoice
  const invoice = await deps.loadInvoice(get('custom_int1'))
  if (!invoice) return reject('unknown invoice')
  const gross = toCents(get('amount_gross'))
  if (!Number.isFinite(gross) || gross <= 0) return reject('bad amount')

  // 4. Server confirmation with PayFast
  let valid = false
  try {
    valid = await deps.confirm(itnParamString(pairs), config.sandbox)
  } catch {
    return reject('could not reach PayFast to confirm', 500) // 500 → PayFast will retry
  }
  if (!valid) return reject('PayFast did not confirm the transaction')

  const paymentStatus = get('payment_status')
  if (paymentStatus !== 'COMPLETE') return { status: 200, outcome: 'ignored', detail: `payment_status=${paymentStatus}` }

  // Amount must not exceed what is still owing (blocks tampering / over-payment attempts that slipped a custom form).
  const owing = invoice.amountCents - invoice.paidCents
  if (gross > owing + 1) return reject('amount exceeds balance owing')

  const created = await deps.recordPayment({
    invoiceId: invoice.id,
    owner: invoice.owner,
    amountCents: gross,
    pfPaymentId: get('pf_payment_id'),
    merchantRef: get('m_payment_id'),
  })
  if (!created) return { status: 200, outcome: 'duplicate' }
  await deps.markInvoicePaidIfSettled(invoice.id)
  return { status: 200, outcome: 'recorded' }
}
