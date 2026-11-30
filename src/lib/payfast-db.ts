import { getPayload } from 'payload'
import config from '@payload-config'
import { toCents } from './payfast'
import type { ItnDeps } from './payfast-itn'

const asId = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : NaN
  return Number.isSafeInteger(n) && n > 0 ? n : null
}
const ownerId = (o: unknown): number | string | null =>
  typeof o === 'number' || typeof o === 'string' ? o : o && typeof o === 'object' && 'id' in o ? (o as { id: number | string }).id : null

/** Total already paid against an invoice, in cents. */
export async function paidCentsFor(invoiceId: number | string): Promise<number> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'payments',
    where: { invoice: { equals: invoiceId } },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
  })
  return res.docs.reduce((sum, p) => sum + toCents(p.amount ?? 0), 0)
}

export const dbItnDeps = (base: Pick<ItnDeps, 'validIps' | 'confirm'>): ItnDeps => ({
  ...base,
  async loadInvoice(rawId) {
    const id = asId(rawId)
    if (!id) return null
    const payload = await getPayload({ config })
    const invoice = await payload.findByID({ collection: 'invoices', id, depth: 0, overrideAccess: true }).catch(() => null)
    if (!invoice) return null
    return {
      id: invoice.id,
      amountCents: toCents(invoice.amount),
      paidCents: await paidCentsFor(invoice.id),
      owner: ownerId(invoice.owner),
    }
  },
  async recordPayment(p) {
    const payload = await getPayload({ config })
    const existing = await payload.find({
      collection: 'payments',
      where: { providerReference: { equals: p.pfPaymentId } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existing.totalDocs > 0) return false
    try {
      await payload.create({
        collection: 'payments',
        overrideAccess: true,
        data: {
          title: `PayFast payment ${p.pfPaymentId}`,
          owner: p.owner as number,
          invoice: p.invoiceId as number,
          amount: p.amountCents / 100,
          date: new Date().toISOString(),
          method: 'PayFast',
          provider: 'PayFast',
          providerReference: p.pfPaymentId,
          merchantReference: p.merchantRef,
        },
      })
      return true
    } catch (err) {
      // A concurrent identical notification hit the unique index: treat as already recorded.
      const again = await payload.find({
        collection: 'payments',
        where: { providerReference: { equals: p.pfPaymentId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      if (again.totalDocs > 0) return false
      throw err
    }
  },
  async markInvoicePaidIfSettled(invoiceId) {
    const payload = await getPayload({ config })
    const invoice = await payload.findByID({ collection: 'invoices', id: invoiceId, depth: 0, overrideAccess: true })
    if ((await paidCentsFor(invoiceId)) >= toCents(invoice.amount)) {
      await payload.update({ collection: 'invoices', id: invoiceId, overrideAccess: true, data: { status: 'Paid' } })
    }
  },
})
