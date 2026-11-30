# BRAOB application handover

## Entry points

- `/` — corporate website, preserving the original design and responsive motion.
- `/quote` — quotation requests saved to the private Enquiries collection.
- `/contact` — contact messages saved to the same staff-managed enquiry inbox.
- `/portal` — customer registration, customer/employee sign-in and live workspaces.
- `/admin` — platform-managed Payload administration. App accounts do not grant CMS access.

Customers register their own email/password accounts. Staff create employee
accounts in **Users** and assign the employee role. Passwords must contain
10–128 characters. Never share a staff/CMS identity with a public customer.

## Operational workflow

1. Review incoming **Enquiries** in `/admin`.
2. Associate the enquiry with the correct customer account when appropriate.
   Anonymous submissions are intentionally not auto-claimed by matching an
   unverified email address.
3. Create a **Quotation** for that customer, setting labour, materials, applicable
   tax percentage and terms. Set its status to **Sent** when ready.
4. The customer can approve or decline a sent quotation from their portal.
5. Staff create a **Job**, choose its customer and assign an employee account.
   Only the assigned employee can update its progress and completion report.
6. Manage booking confirmations, maintenance contracts, invoices and recorded
   payments in the corresponding admin collections.

Quotation approval does not automatically schedule a job or take payment.
Booking requests require staff confirmation.

## Documents

Authenticated customers and employees can upload JPG, PNG, WEBP and PDF files
through their Documents section (5 MB maximum per upload through the app).
Include the enquiry or job reference in the document description. Files are
private to their uploader and CMS staff; customers do not automatically see an
employee's uploaded files. The file download endpoint authenticates the app
session, checks record ownership and uses `private, no-store` responses.

Quote/contact submissions do not send email. Their successful confirmation
means a durable enquiry was saved, not that an email was delivered.

## Content lifecycle

The following pages are fixed, statically generated pages:
`/`, `/about`, `/services`, `/industries`, `/projects`, `/contact`, `/quote`,
`/portal`, `/privacy`, `/terms` and `/service-0` through `/service-6`.

Their corporate copy and project portfolio are maintained in source
(`src/components/braob/data.ts`). Changes to that fixed content require another deploy.
No test transactions are seeded.

The static portal shell retrieves authenticated operational data on demand.
Saving a record reloads the user's accessible data and refreshes the router.
Staff edits are visible on the next workspace load/refresh without republishing.
Admin, app authentication, private downloads and Payload APIs are request-time.

## Verification

- `node --test tests/access.test.mjs` — collection access, ownership, field
  permissions, quote transitions and private cache headers.
- `pnpm exec tsc --noEmit` — application type validation.
- `figma make verify-deploy` — managed production build and artifact verification.

All 17 public pages were requested in preview and returned HTTP 200.
Unauthenticated private downloads return 401, and cross-origin authentication
requests return 403. The production route table classifies fixed public pages
as static. Verification does not publish the website.

## Launch boundaries

- Online payments, transactional email, password-reset email and social login
  are not configured. No provider credentials have been requested or invented.
- Financial document printing uses the browser's Print / Save as PDF feature;
  it is not a certified tax-invoice generator.
- Management uses Payload's secured admin interface, not the former fictional
  business-dashboard charts and sample rows.
- Real account sign-in, cross-account flows and stored-file downloads still
  need end-to-end acceptance testing with authorised customer/staff accounts.
- Final privacy wording, VAT treatment, business terms and any compliance
  obligations should be approved by BRAOB before public launch.

## Deploying to Railway

The backend is a standard Payload 4 + Postgres setup (the Figma-hosted content API was removed).

1. Create a Railway project from this GitHub repo and add a **PostgreSQL** service.
2. On the app service set `DATABASE_URL=${{Postgres.DATABASE_URL}}`, `PAYLOAD_SECRET` (random 32+ bytes) and
   `NEXT_PUBLIC_SITE_URL=https://<your-domain>` (inlined at build time, so set it before deploying).
3. Add a **Volume** mounted at `/data` and set `UPLOAD_DIR=/data/uploads` so customer documents survive redeploys.
4. Deploy, then open `/admin` straight away to create the first staff account (registration is open until one exists).
5. Schema changes ship as committed migrations (`src/migrations`), applied automatically on boot in production. After editing a collection run `pnpm payload migrate:create <name>` and commit the result.

## Online payments (PayFast)

Customers pay invoices from the portal ("Pay securely online with PayFast"). Flow:

1. The portal calls `startInvoicePayment`, which checks the invoice belongs to the signed-in customer and
   computes the **balance owing from the database** (never from the browser), then returns a signed PayFast form.
2. The browser posts that form to PayFast's hosted payment page. Card details never reach BRAOB.
3. PayFast calls `POST /api/payfast/notify`. The notification is accepted only after all four checks PayFast
   documents pass: valid **signature**, **source** is a PayFast server, **amount** is within the balance owing,
   and PayFast **confirms** the transaction server-to-server. A `Payment` record is then created (idempotent on
   `providerReference`) and the invoice is set to **Paid** once payments cover the amount.

Settings (Railway → Variables): `PAYFAST_SANDBOX` (default `true`), `PAYFAST_MERCHANT_ID`, `PAYFAST_MERCHANT_KEY`,
`PAYFAST_PASSPHRASE`. Sandbox uses PayFast's public test merchant when no credentials are set.

**Going live:** create/verify your PayFast merchant account, then set `PAYFAST_SANDBOX=false`, your merchant id and key,
and a passphrase (the same one saved in the PayFast dashboard under Integration). Live payments stay disabled until
all three are present. `NEXT_PUBLIC_SITE_URL` must be the public https address (PayFast must be able to reach
`/api/payfast/notify`). Run one small real payment and confirm the invoice flips to Paid before announcing it.

## Legal pages

Terms of Use and Service, Privacy Policy (POPIA), Refund and Cancellation Policy, Cookie Notice, PAIA Information
Manual and the Legal Notice (ECTA s43) live in `src/legal/` and read supplier details from `src/lib/company.ts`,
which are filled from the `NEXT_PUBLIC_COMPANY_*` / `NEXT_PUBLIC_INFO_OFFICER_*` variables. These are drafts prepared
for review by an attorney; complete the company details (registration number, VAT number if registered, directors,
email, full physical address, Information Officer) and register the Information Officer with the Information Regulator
before launch.

## Acceptance testing

`tests/acceptance.mjs` runs 108 end-to-end checks (and `tests/payfast.test.mjs` 15 unit tests for the payment logic) against a production build on an **empty** database:
public pages, staff bootstrap, customer sign-up/sign-in, enquiry → quotation → job → invoice → payment,
the portal's own server actions (approve/decline quote, job progress, properties, bookings, messages, profile),
private document upload/download, and cross-account isolation. Do not run it against the live database.
