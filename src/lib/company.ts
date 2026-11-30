// Single source of truth for BRAOB's supplier details (ECTA s43), used by the footer and all
// legal pages. Values come from environment variables so they can be completed in Railway
// (Variables tab) without editing code. NEXT_PUBLIC_* values are inlined at build time, so
// changing one triggers a redeploy.
//
// IMPORTANT: every value below that is empty must be completed before launch. Pages hide
// rows that are empty rather than showing placeholders.

const clean = (v: string | undefined) => (v ?? '').trim()

export const company = {
  name: 'BRAOB (PTY) LTD',
  shortName: 'BRAOB',
  legalStatus: 'a private company (Proprietary) Limited, incorporated in the Republic of South Africa',
  placeOfRegistration: 'Republic of South Africa',
  phone: '076 552 0236',
  phoneHref: 'tel:0765520236',
  email: clean(process.env.NEXT_PUBLIC_COMPANY_EMAIL),
  // Full physical address, e.g. "68 Lawrence Road, Suburb, City, Province, Postal code".
  address: clean(process.env.NEXT_PUBLIC_COMPANY_ADDRESS) || '68 Lawrence Road',
  registrationNumber: clean(process.env.NEXT_PUBLIC_COMPANY_REG_NO),
  vatNumber: clean(process.env.NEXT_PUBLIC_COMPANY_VAT_NO),
  // Comma-separated names of directors / office bearers.
  directors: clean(process.env.NEXT_PUBLIC_COMPANY_DIRECTORS)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  informationOfficerName: clean(process.env.NEXT_PUBLIC_INFO_OFFICER_NAME),
  informationOfficerEmail:
    clean(process.env.NEXT_PUBLIC_INFO_OFFICER_EMAIL) || clean(process.env.NEXT_PUBLIC_COMPANY_EMAIL),
  website: clean(process.env.NEXT_PUBLIC_SITE_URL) || 'http://localhost:3000',
  // Self-regulatory bodies / codes of conduct / ADR codes BRAOB belongs to (ECTA s43(1)(d),(e),(o)).
  // Leave empty if none; the Legal Notice then states that none applies.
  memberships: clean(process.env.NEXT_PUBLIC_COMPANY_MEMBERSHIPS),
  lastUpdated: '30 November 2026',
} as const

export type Company = typeof company

/** How a customer can reach us, phrased for use inside legal text. */
export function reachUs(c: Company = company): string {
  return c.email ? `telephone ${c.phone} or email ${c.email}` : `telephone ${c.phone}`
}
