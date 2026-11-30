import { reachUs, type Company } from '@/lib/company'
import type { LegalDoc } from './types'

export const paia = (c: Company): LegalDoc => {
  const officer = c.informationOfficerName || 'The Information Officer'
  return {
    slug: 'paia',
    title: 'PAIA Information Manual',
    nav: 'PAIA Manual',
    intro: `This manual is published by ${c.name} in terms of section 51 of the Promotion of Access to Information Act 2 of 2000 (“PAIA”), read with section 18 of the Protection of Personal Information Act 4 of 2013 (“POPIA”). It tells you what records we hold and how to request access to them.`,
    sections: [
      {
        heading: 'Contact details of the private body',
        blocks: [
          {
            table: [
              ['Private body', c.name],
              ['Physical address', c.address],
              ['Telephone', c.phone],
              ...(c.email ? ([['Email', c.email]] as [string, string][]) : []),
              ['Head of the private body', c.directors[0] ? `${c.directors[0]} (Director)` : 'The Chief Executive Officer or Managing Director'],
              ['Information Officer', `${officer}${c.informationOfficerEmail ? `, ${c.informationOfficerEmail}` : `, contactable by ${reachUs(c)}`}`],
            ],
          },
        ],
      },
      {
        heading: 'The Information Regulator’s guide',
        blocks: [
          '2.1 The Information Regulator has published a guide, in all official languages, on how to use PAIA (section 10). It is available from the Information Regulator at www.inforegulator.org.za.',
        ],
      },
      {
        heading: 'Records available without a request',
        blocks: [
          '3.1 The following are freely available on our website: general information about our company and services, and our [[terms|Terms of Use and Service]], [[privacy|Privacy Policy]], [[refunds|Refund and Cancellation Policy]], [[cookies|Cookie Notice]], [[legal-notice|Legal Notice]] and this manual. You do not need to make a PAIA request for them.',
        ],
      },
      {
        heading: 'Records available under other legislation',
        blocks: [
          '4.1 Records are kept as required by the following laws, among others, and are available as those laws provide: Companies Act 71 of 2008; Basic Conditions of Employment Act 75 of 1997; Labour Relations Act 66 of 1995; Employment Equity Act 55 of 1998; Occupational Health and Safety Act 85 of 1993; Compensation for Occupational Injuries and Diseases Act 130 of 1993; Unemployment Insurance Act 63 of 2001; Income Tax Act 58 of 1962; Value-Added Tax Act 89 of 1991; Tax Administration Act 28 of 2011; Consumer Protection Act 68 of 2008; Electronic Communications and Transactions Act 25 of 2002; Protection of Personal Information Act 4 of 2013; and PAIA.',
        ],
      },
      {
        heading: 'Subjects and categories of records we hold',
        blocks: [
          '5.1 We hold records in the following categories. The fact that a category is listed does not mean that a record will be released; access is subject to the grounds of refusal in PAIA.',
          {
            list: [
              '**Company records:** incorporation and registration documents, resolutions, registers, policies and statutory returns.',
              '**Financial and tax records:** accounting records, invoices, payment records, VAT and tax records, banking records and annual financial statements.',
              '**Customer records:** enquiries, quotations, approvals, jobs, bookings, contracts, invoices, payments, messages, correspondence and documents and photographs that customers upload.',
              '**Human resources records:** employee and contractor files, contracts, payroll and leave records, and health and safety records.',
              '**Supplier and subcontractor records:** agreements, quotations, orders and payment records.',
              '**Property and project records:** site records, work instructions, completion reports, inspection records and photographs.',
              '**Information technology records:** system access, security and audit records.',
            ],
          },
        ],
      },
      {
        heading: 'How we process personal information (POPIA)',
        blocks: [
          '6.1 **Purposes:** responding to enquiries, preparing quotations, performing and managing services, invoicing and payments, employment and contractor administration, legal and regulatory compliance, security and fraud prevention.',
          '6.2 **Data subjects and categories of information:** customers and prospective customers (identity and contact details, property details, transaction and payment records, uploaded documents, messages); employees and contractors (identity, contact, employment and payment details); suppliers (contact and payment details); and website visitors (limited technical data).',
          '6.3 **Recipients:** our payment gateway PayFast, our hosting and technology providers (as operators), employees and subcontractors who need the information to do their work, professional advisers, banks and authorities where required by law.',
          '6.4 **Transfers outside South Africa:** our systems are hosted in the United States of America. Information is transferred only to providers bound by binding protection substantially similar to POPIA.',
          '6.5 **Security measures:** encrypted connections (HTTPS), hashed passwords, role-based access, private document storage, account lock-out, and payment notifications that are verified before they are recorded. See our [[privacy|Privacy Policy]] for details.',
        ],
      },
      {
        heading: 'How to request access to a record',
        blocks: [
          '7.1 Complete the prescribed **Request for Access to Record of Private Body** form (Form 2, available from the Information Regulator’s website) and send it to our Information Officer at the contact details above, by hand, post or email. Provide enough detail to identify the record, the form of access you want, how you wish to be informed of the decision, and proof of your identity (and, if you act for someone else, proof of your authority).',
          '7.2 A prescribed request fee is payable by requesters other than personal requesters, and an access fee may apply for reproduction and search time. The fees are set by regulation and published by the Information Regulator. We will tell you the amount before we proceed.',
          '7.3 We will decide within 30 days of receiving a valid request. We may extend this once by up to 30 days in the circumstances PAIA allows, and we will tell you if we do.',
          '7.4 We may refuse access on the grounds listed in PAIA, for example to protect the privacy of another person, commercial or confidential information of a third party, legally privileged information, or the safety of a person or property. If we refuse a request we will give you reasons.',
          '7.5 If your request is refused, you may complain to the Information Regulator or apply to a court with jurisdiction.',
        ],
      },
      {
        heading: 'Availability and updates',
        blocks: [`8.1 This manual is available on this website and from our Information Officer on request. It was last updated on ${c.lastUpdated} and is reviewed regularly.`],
      },
    ],
  }
}
