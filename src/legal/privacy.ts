import { reachUs, type Company } from '@/lib/company'
import type { LegalDoc } from './types'

export const privacy = (c: Company): LegalDoc => {
  const officer = c.informationOfficerName
    ? `${c.informationOfficerName}${c.informationOfficerEmail ? `, ${c.informationOfficerEmail}` : ''}`
    : `our Information Officer, by ${reachUs(c)}`
  return {
    slug: 'privacy',
    title: 'Privacy Policy',
    nav: 'Privacy Policy',
    intro: `${c.name} respects your privacy. This policy explains what personal information we collect, why we collect it, who we share it with, how we protect it and what your rights are under the Protection of Personal Information Act 4 of 2013 (“POPIA”). It applies to this website, the customer portal, and our property services.`,
    sections: [
      {
        heading: 'Who is responsible for your information',
        blocks: [
          `1.1 The responsible party (the person who decides why and how your personal information is processed) is ${c.name}, ${c.address}. Telephone ${c.phone}.${c.email ? ` Email ${c.email}.` : ''}`,
          `1.2 Our Information Officer, who oversees our compliance with POPIA and deals with your requests, is ${officer}.`,
        ],
      },
      {
        heading: 'What personal information we collect',
        blocks: [
          'We collect only what we need. Depending on how you deal with us, this may include:',
          {
            list: [
              '**Identity and contact details:** your name, email address, telephone number and, where relevant, the company you represent.',
              '**Property and service details:** the address and description of the property, the work you want done, photographs and documents you choose to upload, bookings, messages and instructions.',
              '**Transaction records:** quotations, approvals, jobs, contracts, invoices and payments, including the amount, date, method and reference of a payment.',
              '**Account information:** your login email and a securely scrambled (hashed) form of your password. We cannot read your password.',
              '**Payment information:** when you pay online, PayFast processes your card or bank details on its own secure page. We receive only the result of the payment (for example paid, amount, reference and the name and email address PayFast reports). We never see or store your full card number.',
              '**Technical information:** limited technical data that our hosting systems record automatically, such as your IP address, browser type and the pages requested, used to keep the website secure and working. We do not use advertising or analytics trackers.',
              '**Employee and contractor information:** for staff and employee accounts, the details needed to assign and manage work.',
            ],
          },
          '2.2 We do not knowingly collect special personal information (such as health, religion, race or biometric data) or information about children. Please do not upload identity documents or other sensitive records unless we specifically ask for them.',
        ],
      },
      {
        heading: 'How we collect it',
        blocks: [
          '3.1 Mostly directly from you: when you submit an enquiry or quotation request, register an account, book a service, send a message, upload a document or pay an invoice. We also create records about your jobs and invoices as we do the work.',
          '3.2 Some information is collected automatically through the website’s hosting systems, and payment results are sent to us by PayFast.',
        ],
      },
      {
        heading: 'Why we use your information',
        blocks: [
          'We process your personal information only for lawful purposes, namely:',
          {
            list: [
              'to respond to your enquiries and prepare quotations (to take steps at your request before an agreement);',
              'to perform our agreement with you: scheduling, carrying out and managing work, invoicing, receiving payments and giving you access to your portal records;',
              'to meet legal obligations, such as tax, accounting and consumer-protection record keeping;',
              'to protect our systems and prevent fraud, abuse and unauthorised access (our legitimate interest, and yours);',
              'to establish, exercise or defend legal claims and to deal with complaints;',
              'to communicate with you about your services, including important notices about your account and appointments.',
            ],
          },
          '4.2 We do not use your information for automated decision-making that has legal effect on you, and we do not sell it.',
          '4.3 We do not send marketing messages unless you have asked for them or we are otherwise permitted by law. You can opt out at any time.',
        ],
      },
      {
        heading: 'Consent and whether you must provide information',
        blocks: [
          '5.1 When you submit a form, you are asked to consent to us using your details to respond to you. Where we rely on your consent you may withdraw it at any time; this does not affect processing already done or processing that rests on another lawful ground.',
          '5.2 Providing the contact and property details requested on our forms is voluntary, but we cannot prepare a quotation or supply services without the information that is necessary for that.',
        ],
      },
      {
        heading: 'Who we share your information with',
        blocks: [
          'We share personal information only where necessary, and only with parties who are bound to protect it:',
          {
            list: [
              '**PayFast** (a service of DPO South Africa (Pty) Ltd), our payment gateway, which processes online payments and has its own privacy policy.',
              '**Our hosting and technology providers**, who store and process data on our behalf as “operators” under written terms. Our systems are hosted by Railway Corp.',
              '**Our employees and subcontractors**, but only the details needed to carry out your job (for example the site address and contact telephone number).',
              '**Professional advisers, banks and authorities** where the law requires or to protect our legal rights.',
              '**Image provider:** some images on the website are loaded from the Unsplash image service, which may see your IP address when your browser requests those pictures.',
            ],
          },
          '6.2 If our business or part of it is sold or restructured, your information may be transferred to the new owner, who will be bound to protect it in line with this policy.',
        ],
      },
      {
        heading: 'Transfers outside South Africa',
        blocks: [
          '7.1 Our website and database are hosted on servers in the United States of America, so your personal information is transferred outside South Africa. We transfer it only to providers that are subject to contractual or other binding protection that is substantially similar to POPIA, as section 72 of POPIA requires, and only to the extent needed to run our services.',
        ],
      },
      {
        heading: 'How we protect your information',
        blocks: [
          '8.1 We take appropriate, reasonable technical and organisational measures to prevent loss, damage and unauthorised access, including:',
          {
            list: [
              'encryption of all traffic between your browser and our website (HTTPS);',
              'hashed passwords, account lock-out after repeated failed sign-ins, and short-lived sign-in sessions;',
              'role-based access: customers see only their own records, employees see only work assigned to them, and staff access is limited to authorised persons;',
              'private storage of uploaded documents, which can be downloaded only by the owner or authorised staff;',
              'payments handled on PayFast’s secure payment page, with each payment notification verified by signature and confirmed with PayFast before we record it.',
            ],
          },
          '8.2 If there are reasonable grounds to believe your personal information has been accessed or acquired by an unauthorised person, we will notify the Information Regulator and, where we can identify you, you, as required by section 22 of POPIA.',
        ],
      },
      {
        heading: 'How long we keep your information',
        blocks: [
          '9.1 We keep personal information only for as long as needed for the purpose it was collected, and then delete or de-identify it, unless the law requires or allows longer retention. For example, tax and accounting records are kept for at least five years (Tax Administration Act 28 of 2011) and company accounting records for up to seven years (Companies Act 71 of 2008). Information needed to deal with a claim or dispute is kept until it is resolved.',
        ],
      },
      {
        heading: 'Your rights',
        blocks: [
          'Under POPIA you have the right to:',
          {
            list: [
              'ask us to confirm whether we hold personal information about you and to see it;',
              'ask us to correct or delete personal information that is inaccurate, irrelevant, excessive, out of date, incomplete, misleading or unlawfully obtained;',
              'object, on reasonable grounds, to our processing of your personal information, and object at any time to processing for direct marketing;',
              'withdraw consent you gave us;',
              'complain to the Information Regulator.',
            ],
          },
          `10.2 To exercise these rights, contact ${officer}. We may need to verify your identity first. Where POPIA or the Promotion of Access to Information Act 2 of 2000 allows a prescribed fee for access to records, we will tell you in advance. See our [[paia|PAIA Manual]] for how to request access to records.`,
          '10.3 If you are not satisfied with how we handle your information, you may complain to the **Information Regulator (South Africa)** at www.inforegulator.org.za (POPIA complaints: complaints.IR@inforegulator.org.za). We would appreciate the chance to resolve your concern first.',
        ],
      },
      {
        heading: 'Cookies',
        blocks: [
          '11.1 We use only the cookies that are strictly necessary to keep you signed in and to keep the website secure. We do not use advertising or analytics cookies. See our [[cookies|Cookie Notice]].',
        ],
      },
      {
        heading: 'Children',
        blocks: [
          '12.1 Our website and services are for adults. We do not knowingly collect personal information of children. If you believe a child has given us information, contact us and we will delete it.',
        ],
      },
      {
        heading: 'Changes to this policy',
        blocks: [
          `13.1 We may update this policy. The current version, with its date, is always available on this page. This version was last updated on ${c.lastUpdated}.`,
        ],
      },
      {
        heading: 'Contact us',
        blocks: [`${c.name}, ${c.address}. Telephone ${c.phone}.${c.email ? ` Email ${c.email}.` : ''}`],
      },
    ],
  }
}
