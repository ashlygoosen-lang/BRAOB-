import { reachUs, type Company } from '@/lib/company'
import type { LegalDoc } from './types'

export const notice = (c: Company): LegalDoc => {
  const memberships =
    c.memberships ||
    `${c.shortName} is not currently a member of any self-regulatory or accreditation body, and does not subscribe to an industry code of conduct or an alternative dispute resolution code.`
  const rows: [string, string][] = [
    ['Full name and legal status', `${c.name}, ${c.legalStatus}`],
    ['Registration number', c.registrationNumber || `Available on request (${reachUs(c)})`],
    ['Place of registration', c.placeOfRegistration],
    ['Office bearers (directors)', c.directors.length ? c.directors.join(', ') : 'Available on request'],
    ...(c.vatNumber ? ([['VAT registration number', c.vatNumber]] as [string, string][]) : []),
    ['Physical address', c.address],
    ['Address for service of legal documents', c.address],
    ['Telephone', c.phone],
    ['Email', c.email || 'Please use the contact form on the website or telephone us'],
    ['Website', c.website],
    ['Membership of self-regulatory bodies, codes of conduct and ADR codes', memberships],
  ]
  return {
    slug: 'legal-notice',
    title: 'Legal Notice and Supplier Information',
    nav: 'Legal Notice',
    intro: `This page gives the information that South African law (section 43 of the Electronic Communications and Transactions Act 25 of 2002) requires every online supplier to make available to consumers.`,
    sections: [
      { heading: 'Who we are', blocks: [{ table: rows }] },
      {
        heading: 'What we supply',
        blocks: [
          '2.1 We supply residential, commercial and institutional property maintenance, repair, improvement and related services. The main characteristics of each service are described on our [[services|Services]] pages, and the exact scope of each job is set out in the written quotation you receive.',
          '2.2 Services are supplied as individual jobs. Unless you sign a maintenance agreement that states a different minimum duration, there is no minimum duration.',
        ],
      },
      {
        heading: 'Prices, VAT and payment',
        blocks: [
          '3.1 The full price of each job, including all taxes and any transport or other fees, is stated in your quotation, in South African Rand. Whether VAT is included is stated in the quotation.',
          '3.2 You can pay by electronic funds transfer (EFT), or online through the PayFast payment gateway, which lets you pay with the methods it supports, such as card and instant EFT.',
        ],
      },
      {
        heading: 'Timing',
        blocks: ['4.1 The time within which services will be rendered is stated in the quotation. Unless we agree otherwise, we will carry out your order within 30 days after you approve it.'],
      },
      {
        heading: 'Your agreement and records',
        blocks: [
          '5.1 The terms that apply to the transaction, including guarantees, are in our [[terms|Terms of Use and Service]] and your quotation. You can print or save this page and the terms as PDF from your browser, and your quotations, invoices, payments and documents are stored in your portal account, where you can view and keep a full record of the transaction for as long as your account is active. You may ask us for a copy at any time.',
          '5.2 Before you place an order you are given the opportunity to review the whole quotation, correct any mistakes (by asking us to revise it) and withdraw from the transaction, without any cost.',
        ],
      },
      {
        heading: 'Returns, refunds and your cooling-off rights',
        blocks: ['6.1 Our return, exchange and refund policy, and your rights under section 44 of ECTA (cooling-off), are set out in our [[refunds|Refund and Cancellation Policy]].'],
      },
      {
        heading: 'Payment security and privacy',
        blocks: [
          '7.1 Online payments are made on the PayFast secure payment page; we never see or store your card number or banking passwords. Our website uses encrypted connections (HTTPS), and each payment notification from PayFast is verified (signature, source and confirmation with PayFast) before we record the payment.',
          '7.2 Our [[privacy|Privacy Policy]] explains how we handle payment information and personal information, and our [[cookies|Cookie Notice]] explains the cookies we use.',
        ],
      },
      {
        heading: 'Complaints and dispute resolution',
        blocks: [
          `8.1 Please contact us first by ${reachUs(c)} and we will try to resolve your complaint fairly.`,
          '8.2 You may also contact the National Consumer Commission (www.thencc.org.za) or your provincial consumer protector. For privacy complaints you may contact the Information Regulator (www.inforegulator.org.za). Our [[terms|Terms of Use and Service]] explain the dispute-resolution options in more detail.',
        ],
      },
    ],
  }
}
