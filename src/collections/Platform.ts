import type { Access, CollectionConfig, Field, FieldAccess, PayloadRequest } from 'payload'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
export const staff: Access = ({ req }) => req.user?.collection === 'admins'
const staffField: FieldAccess = ({ req }) => req.user?.collection === 'admins'
const app: Access = ({ req }) => req.user?.collection === 'users'
const customer: Access = ({ req }) =>
  req.user?.collection === 'users' && req.user.role === 'customer'
const own: Access = ({ req }) =>
  req.user?.collection === 'admins'
    ? true
    : req.user?.collection === 'users'
      ? { owner: { equals: req.user.id } }
      : false
const managed = { create: staffField, update: staffField }
const text = (name: string, required = false): Field => ({
  name,
  type: 'text',
  required,
  maxLength: 300,
})
const owner = (): Field => ({
  name: 'owner',
  type: 'relationship',
  relationTo: 'users',
  access: managed,
  index: true,
})
const title = (): Field => text('title', true)
const reference = (): Field => ({
  name: 'reference',
  type: 'text',
  access: managed,
  unique: true,
  index: true,
})
const status = (options: string[], defaultValue: string): Field => ({
  name: 'status',
  type: 'select',
  options,
  defaultValue,
  access: managed,
})
const customerOnly = async (value: unknown, req: PayloadRequest) => {
  if (!value) return
  // Record ids are numbers on Postgres (strings on other adapters) — accept either.
  const isId = (v: unknown): v is string | number =>
    (typeof v === 'string' && v.length > 0) || (typeof v === 'number' && Number.isFinite(v))
  const id = isId(value)
    ? value
    : typeof value === 'object' && value && 'id' in value && isId(value.id)
      ? value.id
      : null
  if (id === null) throw new Error('Invalid customer relationship.')
  const user = await req.payload.findByID({
    collection: 'users',
    id,
    overrideAccess: false,
    user: req.user,
    req,
  })
  if (user.role !== 'customer') throw new Error('Owner must be a customer account.')
}
const owned = (slug: string, fields: Field[], customerCreate = false): CollectionConfig => ({
  slug,
  admin: { group: 'BRAOB Operations', useAsTitle: 'title' },
  access: { create: customerCreate ? customer : staff, read: own, update: staff, delete: staff },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          data.reference = `BR-${randomUUID().slice(0, 12).toUpperCase()}`
          if (req.user?.collection === 'users') data.owner = req.user.id
        }
        if (req.user?.collection === 'admins' && data.owner) await customerOnly(data.owner, req)
        return data
      },
    ],
  },
  fields: [title(), reference(), owner(), ...fields],
})
export const Users: CollectionConfig = {
  slug: 'users',
  auth: { tokenExpiration: 7200, maxLoginAttempts: 5, lockTime: 600000 },
  admin: { group: 'BRAOB Operations', useAsTitle: 'name' },
  access: {
    create: () => true,
    read: ({ req }) =>
      req.user?.collection === 'admins'
        ? true
        : req.user?.collection === 'users'
          ? { id: { equals: req.user.id } }
          : false,
    update: ({ req }) =>
      req.user?.collection === 'admins'
        ? true
        : req.user?.collection === 'users'
          ? { id: { equals: req.user.id } }
          : false,
    delete: staff,
  },
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (
          data.password &&
          (typeof data.password !== 'string' ||
            data.password.length < 10 ||
            data.password.length > 128)
        )
          throw new Error('Use a password between 10 and 128 characters.')
        return data
      },
    ],
  },
  fields: [
    text('name', true),
    text('telephone'),
    // Evidence of when the customer accepted the Terms of Use and Privacy Policy at sign-up.
    { name: 'termsAcceptedAt', type: 'date', access: managed },
    {
      name: 'role',
      type: 'select',
      options: ['customer', 'employee'],
      defaultValue: 'customer',
      saveToJWT: true,
      access: managed,
    },
  ],
}
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: { group: 'BRAOB Operations', useAsTitle: 'reference' },
  access: { create: () => true, read: own, update: staff, delete: staff },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        if (operation === 'create') {
          data.reference = `BR-${randomUUID().slice(0, 12).toUpperCase()}`
          data.owner = req.user?.collection === 'users' ? req.user.id : null
          data.status = 'New'
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'consent',
      type: 'checkbox',
      required: true,
      validate: (value: unknown) => value === true || 'Consent is required.',
    },
    reference(),
    owner(),
    text('name', true),
    { name: 'email', type: 'email', required: true },
    text('telephone', true),
    text('company'),
    text('address'),
    text('propertyType'),
    text('size'),
    text('budget'),
    { name: 'services', type: 'text', hasMany: true, maxLength: 200 },
    { name: 'description', type: 'textarea', required: true, maxLength: 10000 },
    { name: 'preferredDate', type: 'date' },
    { name: 'inspectionDate', type: 'date' },
    status(['New', 'Reviewing', 'Quoted', 'Closed'], 'New'),
  ],
}
export const Properties = owned(
  'properties',
  [text('address', true), text('propertyType'), text('size')],
  true,
)
export const Quotations = owned('quotations', [
  { name: 'enquiry', type: 'relationship', relationTo: 'enquiries', access: managed },
  { name: 'labour', type: 'number', min: 0, required: true, access: managed },
  { name: 'materials', type: 'number', min: 0, defaultValue: 0, access: managed },
  { name: 'taxPercent', type: 'number', min: 0, max: 100, defaultValue: 0, access: managed },
  { name: 'terms', type: 'textarea', access: managed },
  status(['Pending', 'Sent', 'Approved', 'Declined', 'Expired'], 'Pending'),
  {
    name: 'decision',
    type: 'select',
    options: ['Approved', 'Declined'],
    access: { create: () => false, update: ({ req }) => req.user?.collection === 'users' },
  },
])
// Customers can respond to sent quotations; all price and ownership fields stay staff-only.
Quotations.access!.update = own
Quotations.fields = Quotations.fields.map((f) =>
  'name' in f && ['title'].includes(f.name!) ? ({ ...f, access: managed } as Field) : f,
)
Quotations.hooks!.beforeChange!.push(async ({ data, originalDoc, req, operation }) => {
  if (operation === 'update' && req.user?.collection === 'users') {
    if (originalDoc.status !== 'Sent' || !['Approved', 'Declined'].includes(data.decision))
      throw new Error('Only sent quotations can be accepted or declined.')
    data.status = data.decision
  }
  return data
})
export const Jobs = owned('jobs', [
  {
    name: 'assignedEmployee',
    type: 'relationship',
    relationTo: 'users',
    access: managed,
    filterOptions: { role: { equals: 'employee' } },
  },
  { name: 'scheduledDate', type: 'date', access: managed },
  { name: 'instructions', type: 'textarea', access: managed },
  {
    name: 'status',
    type: 'select',
    options: ['Scheduled', 'In progress', 'Quality inspection', 'Completed'],
    defaultValue: 'Scheduled',
    access: {
      create: staffField,
      update: ({ req }) =>
        req.user?.collection === 'admins' ||
        (req.user?.collection === 'users' && req.user.role === 'employee'),
    },
  },
  { name: 'completionReport', type: 'textarea', maxLength: 10000 },
])
const jobsRead: Access = ({ req }) =>
  req.user?.collection === 'admins'
    ? true
    : req.user?.collection === 'users'
      ? { [req.user.role === 'employee' ? 'assignedEmployee' : 'owner']: { equals: req.user.id } }
      : false
Jobs.access!.read = jobsRead
Jobs.access!.update = ({ req }) =>
  req.user?.collection === 'admins'
    ? true
    : req.user?.collection === 'users' && req.user.role === 'employee'
      ? { assignedEmployee: { equals: req.user.id } }
      : false
Jobs.fields = Jobs.fields.map((f) =>
  'name' in f && f.name === 'title' ? ({ ...f, access: managed } as Field) : f,
)
Jobs.hooks!.beforeChange!.push(async ({ data, req }) => {
  if (data.assignedEmployee) {
    const employee = await req.payload.findByID({
      collection: 'users',
      id: data.assignedEmployee,
      overrideAccess: false,
      user: req.user,
      req,
    })
    if (employee.role !== 'employee') throw new Error('Assignment requires an employee account.')
  }
  return data
})
export const Bookings = owned(
  'bookings',
  [
    { name: 'date', type: 'date', required: true },
    text('notes'),
    status(['Requested', 'Confirmed', 'Cancelled'], 'Requested'),
  ],
  true,
)
export const Contracts = owned('contracts', [
  text('scope'),
  { name: 'startDate', type: 'date' },
  { name: 'endDate', type: 'date' },
  status(['Draft', 'Active', 'Ended'], 'Draft'),
])
export const Invoices = owned('invoices', [
  { name: 'amount', type: 'number', min: 0, required: true },
  { name: 'dueDate', type: 'date' },
  status(['Unpaid', 'Paid', 'Overdue'], 'Unpaid'),
])
export const Payments = owned('payments', [
  { name: 'invoice', type: 'relationship', relationTo: 'invoices' },
  { name: 'amount', type: 'number', min: 0, required: true },
  { name: 'date', type: 'date', required: true },
  text('method'),
  // Set automatically for online payments (PayFast); empty for payments recorded by staff.
  text('provider'),
  { name: 'providerReference', type: 'text', unique: true, index: true, maxLength: 300 },
  text('merchantReference'),
])
export const Messages = owned(
  'messages',
  [{ name: 'body', type: 'textarea', maxLength: 10000, required: true }],
  true,
)
export const Documents: CollectionConfig = {
  slug: 'documents',
  admin: { group: 'BRAOB Operations', useAsTitle: 'filename' },
  access: { create: app, read: own, update: staff, delete: staff },
  upload: {
    staticDir: path.resolve(process.env.UPLOAD_DIR || 'uploads', 'documents'),
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
  },
  hooks: {
    beforeChange: [
      ({ data, req, operation }) => {
        if (operation === 'create' && req.user?.collection === 'users') data.owner = req.user.id
        return data
      },
    ],
  },
  fields: [owner(), { name: 'description', type: 'text', maxLength: 300 }],
}
export const platformCollections = [
  Users,
  Enquiries,
  Properties,
  Quotations,
  Jobs,
  Bookings,
  Contracts,
  Invoices,
  Payments,
  Messages,
  Documents,
]
