import { company, type Company } from '@/lib/company'
import { cookies } from './cookies'
import { notice } from './notice'
import { paia } from './paia'
import { privacy } from './privacy'
import { refunds } from './refunds'
import { terms } from './terms'
import type { LegalDoc, LegalSlug } from './types'

export const LEGAL_SLUGS: LegalSlug[] = ['terms', 'privacy', 'refunds', 'cookies', 'paia', 'legal-notice']

export const isLegalSlug = (s: string): s is LegalSlug => (LEGAL_SLUGS as string[]).includes(s)

export function getLegalDoc(slug: LegalSlug, c: Company = company): LegalDoc {
  const builders: Record<LegalSlug, (c: Company) => LegalDoc> = {
    terms,
    privacy,
    refunds,
    cookies,
    paia,
    'legal-notice': notice,
  }
  return builders[slug](c)
}

export const legalNav = (c: Company = company) =>
  LEGAL_SLUGS.map((slug) => ({ slug, label: getLegalDoc(slug, c).nav }))

export type { LegalDoc, LegalSlug, Block, Section } from './types'
