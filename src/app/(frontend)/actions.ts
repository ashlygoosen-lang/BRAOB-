'use server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { randomUUID } from 'node:crypto'
import { appAuth } from '@/lib/app-auth'
import { buildCheckout, getPayFastConfig, toCents } from '@/lib/payfast'
import { paidCentsFor } from '@/lib/payfast-db'
// Record ids are numbers on Postgres; ids coming back from the client may be either.
const string = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
export async function submitEnquiry(input: Record<string, unknown>) {
  try {
    const name = string(input.name),
      email = string(input.email),
      telephone = string(input.telephone),
      description = string(input.description, 10000)
    if (
      name.length < 2 ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      telephone.length < 7 ||
      description.length < 5
    )
      return {
        error:
          'Please provide your name, valid email, telephone and a description of at least five characters.',
      }
    if (input.consent !== true) return { error: 'Please consent to BRAOB processing your enquiry.' }
    const payload = await getPayload({ config })
    const user = await appAuth.currentUser()
    const services = Array.isArray(input.services)
      ? input.services
          .filter((x): x is string => typeof x === 'string' && x.length <= 200)
          .slice(0, 12)
      : []
    const date = (v: unknown) =>
      typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
        ? new Date(v).toISOString()
        : undefined
    const doc = await payload.create({
      collection: 'enquiries',
      overrideAccess: false,
      user,
      data: {
        consent: true,
        name,
        email,
        telephone,
        description,
        services,
        company: string(input.company),
        address: string(input.address),
        propertyType: string(input.propertyType),
        size: string(input.size),
        budget: string(input.budget),
        preferredDate: date(input.preferredDate),
        inspectionDate: date(input.inspectionDate),
      },
    })
    return { reference: doc.reference || doc.id }
  } catch {
    return { error: 'Your request could not be saved. Please try again or call 076 552 0236.' }
  }
}
export async function workspace() {
  const user = await appAuth.currentUser()
  if (!user) return { user: null, records: [] }
  const payload = await getPayload({ config })
  const slugs = [
    'properties',
    'enquiries',
    'quotations',
    'jobs',
    'bookings',
    'contracts',
    'invoices',
    'payments',
    'messages',
    'documents',
  ] as const
  const records = await Promise.all(
    slugs.map(async (collection) => {
      const result = await payload.find({
        collection,
        overrideAccess: false,
        user,
        limit: 100,
        depth: 0,
        sort: '-createdAt',
      })
      return { collection, docs: result.docs, total: result.totalDocs }
    }),
  )
  return {
    user: {
      id: user.id,
      name: user.name,
      role: user.role,
      email: user.email,
      telephone: user.telephone,
    },
    records,
    pay: { enabled: getPayFastConfig().enabled, sandbox: getPayFastConfig().sandbox },
  }
}

/**
 * Starts an online (PayFast) payment for one of the signed-in customer's invoices.
 * The amount is always taken from our database (the invoice balance), never from the browser.
 */
export async function startInvoicePayment(invoiceId: unknown) {
  try {
    const user = await appAuth.currentUser()
    if (!user) return { error: 'Please sign in to pay an invoice.' }
    if (user.role !== 'customer') return { error: 'Only customer accounts can pay invoices.' }
    const pf = getPayFastConfig()
    if (!pf.enabled)
      return { error: 'Online payment is not available right now. Please pay by EFT or contact BRAOB.' }
    const id = typeof invoiceId === 'number' ? invoiceId : Number(invoiceId)
    if (!Number.isSafeInteger(id) || id <= 0) return { error: 'Invoice not found.' }
    const payload = await getPayload({ config })
    // overrideAccess:false → throws unless this invoice belongs to the signed-in customer.
    const invoice = await payload
      .findByID({ collection: 'invoices', id, overrideAccess: false, user, depth: 0 })
      .catch(() => null)
    if (!invoice) return { error: 'Invoice not found.' }
    const owingCents = toCents(invoice.amount) - (await paidCentsFor(invoice.id))
    if (invoice.status === 'Paid' || owingCents <= 0) return { error: 'This invoice has already been paid.' }
    const checkout = buildCheckout({
      config: pf,
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL!,
      paymentRef: `${invoice.reference ?? invoice.id}-${randomUUID().slice(0, 8)}`,
      amountCents: owingCents,
      itemName: `BRAOB invoice ${invoice.reference ?? invoice.id}`,
      itemDescription: String(invoice.title ?? '').slice(0, 255),
      invoiceId: invoice.id,
      invoiceReference: String(invoice.reference ?? ''),
      customerName: user.name || 'Customer',
      customerEmail: user.email,
    })
    return { ok: true as const, checkout }
  } catch {
    return { error: 'Unable to start the payment. Please try again or contact BRAOB.' }
  }
}
export async function saveRecord(input: Record<string, unknown>) {
  try {
    const user = await appAuth.currentUser()
    if (!user) return { error: 'Please sign in again.' }
    const payload = await getPayload({ config })
    const collection = input.collection
    if (collection === 'profile') {
      const name = string(input.name)
      if (name.length < 2) return { error: 'Enter your full name.' }
      await payload.update({
        collection: 'users',
        id: user.id,
        user,
        overrideAccess: false,
        data: { name, telephone: string(input.telephone) },
      })
    } else if (
      collection === 'quotations' &&
      (typeof input.id === 'string' || typeof input.id === 'number') &&
      ['Approved', 'Declined'].includes(String(input.decision))
    ) {
      await payload.update({
        collection,
        id: input.id,
        user,
        overrideAccess: false,
        data: { decision: input.decision as 'Approved' | 'Declined' },
      })
    } else if (
      collection === 'jobs' &&
      (typeof input.id === 'string' || typeof input.id === 'number') &&
      ['Scheduled', 'In progress', 'Quality inspection', 'Completed'].includes(String(input.status))
    ) {
      await payload.update({
        collection,
        id: input.id,
        user,
        overrideAccess: false,
        data: {
          status: input.status as 'Scheduled' | 'In progress' | 'Quality inspection' | 'Completed',
          completionReport: string(input.completionReport, 10000),
        },
      })
    } else if (collection === 'properties') {
      const title = string(input.title),
        address = string(input.address)
      if (!title || !address) return { error: 'Property name and address are required.' }
      await payload.create({
        collection,
        user,
        overrideAccess: false,
        data: { title, address, propertyType: string(input.propertyType) },
      })
    } else if (collection === 'messages') {
      if (!string(input.body)) return { error: 'Please enter your message.' }
      await payload.create({
        collection,
        user,
        overrideAccess: false,
        data: { title: 'Customer message', body: string(input.body, 10000) },
      })
    } else if (collection === 'bookings') {
      const date = string(input.date)
      if (!date || Number.isNaN(Date.parse(date))) return { error: 'Choose a valid date.' }
      await payload.create({
        collection,
        user,
        overrideAccess: false,
        data: {
          title: string(input.title) || 'Service request',
          date: new Date(date).toISOString(),
          notes: string(input.notes),
        },
      })
    } else return { error: 'This change must be made by authorised staff.' }
    return { ok: true }
  } catch {
    return { error: 'Unable to save. Check your permissions and the current record status.' }
  }
}
export async function uploadDocument(form: FormData) {
  try {
    const user = await appAuth.currentUser()
    if (!user) return { error: 'Sign in to upload private documents.' }
    const file = form.get('file')
    if (
      !(file instanceof File) ||
      file.size > 5 * 1024 * 1024 ||
      !['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type)
    )
      return { error: 'Choose a JPG, PNG, WEBP or PDF under 5 MB.' }
    const payload = await getPayload({ config })
    await payload.create({
      collection: 'documents',
      overrideAccess: false,
      user,
      data: { description: string(form.get('description')) },
      file: {
        data: Buffer.from(await file.arrayBuffer()),
        name: file.name,
        mimetype: file.type,
        size: file.size,
      },
    })
    return { ok: true }
  } catch {
    return { error: 'The upload could not be saved.' }
  }
}
