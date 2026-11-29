import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import ts from 'typescript'
const source = fs.readFileSync('src/collections/Platform.ts', 'utf8')
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText
const { platformCollections } = await import(
  'data:text/javascript;base64,' + Buffer.from(code).toString('base64')
)
const get = (slug) => platformCollections.find((c) => c.slug === slug)
const anonymous = { req: { user: null } }
const customer = { req: { user: { collection: 'users', id: 'customer-A', role: 'customer' } } }
const employee = { req: { user: { collection: 'users', id: 'employee-A', role: 'employee' } } }
const admin = { req: { user: { collection: 'admins', id: 'staff-A' } } }
test('private records cannot be read anonymously', () => {
  for (const c of platformCollections.filter((c) => c.slug !== 'users'))
    assert.equal(c.access.read(anonymous), false, c.slug)
})
test('customer reads are owner-scoped', () => {
  for (const slug of [
    'properties',
    'enquiries',
    'quotations',
    'bookings',
    'invoices',
    'payments',
    'messages',
    'documents',
  ])
    assert.deepEqual(get(slug).access.read(customer), { owner: { equals: 'customer-A' } }, slug)
})
test('employees only read assigned jobs', () =>
  assert.deepEqual(get('jobs').access.read(employee), {
    assignedEmployee: { equals: 'employee-A' },
  }))
test('customers cannot edit jobs or financial records', () => {
  for (const slug of ['jobs', 'invoices', 'payments', 'contracts'])
    assert.equal(get(slug).access.update(customer), false, slug)
})
test('privileged user role cannot be chosen at signup or self-update', () => {
  const role = get('users').fields.find((f) => f.name === 'role')
  assert.equal(role.access.create(anonymous), false)
  assert.equal(role.access.update(customer), false)
  assert.equal(role.access.update(admin), true)
})
test('quote prices and status are staff-only', () => {
  for (const name of ['labour', 'materials', 'taxPercent', 'status', 'owner']) {
    const f = get('quotations').fields.find((f) => f.name === name)
    assert.equal(f.access.update(customer), false, name)
  }
})
test('employee cannot create customer-owned properties or bookings', () => {
  for (const slug of ['properties', 'bookings'])
    assert.equal(get(slug).access.create(employee), false)
})
test('anonymous enquiry owner and workflow spoofing are discarded', () => {
  const data = get('enquiries').hooks.beforeChange[0]({
    ...anonymous,
    operation: 'create',
    data: { owner: 'victim', reference: 'fake', status: 'Closed' },
  })
  assert.equal(data.owner, null)
  assert.equal(data.status, 'New')
  assert.match(data.reference, /^BR-/)
})
test('private files explicitly bypass shared caching', () => {
  const headers = new Headers()
  get('documents').upload.modifyResponseHeaders({ headers })
  assert.equal(headers.get('cache-control'), 'private, no-store')
})
test('only sent quotations can be accepted', async () => {
  const hook = get('quotations').hooks.beforeChange[1]
  await assert.rejects(
    hook({
      ...customer,
      operation: 'update',
      originalDoc: { status: 'Pending' },
      data: { decision: 'Approved' },
    }),
  )
  const result = await hook({
    ...customer,
    operation: 'update',
    originalDoc: { status: 'Sent' },
    data: { decision: 'Approved' },
  })
  assert.equal(result.status, 'Approved')
})
