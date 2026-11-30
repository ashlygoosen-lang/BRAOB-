import { reachUs, type Company } from '@/lib/company'
import type { LegalDoc } from './types'

export const terms = (c: Company): LegalDoc => ({
  slug: 'terms',
  title: 'Terms of Use and Service',
  nav: 'Terms of Use',
  intro: `These terms govern your use of the ${c.shortName} website and customer portal and any property services that ${c.name} supplies to you. Please read them carefully. They are written in plain language and apply together with our [[privacy|Privacy Policy]], [[refunds|Refund and Cancellation Policy]], [[cookies|Cookie Notice]] and [[legal-notice|Legal Notice]].`,
  sections: [
    {
      heading: 'About these terms',
      blocks: [
        `1.1 In these terms, “**we**”, “**us**” and “**BRAOB**” mean ${c.name}, ${c.legalStatus}. “**You**” means the person or business using the website or portal or receiving our services. “**Services**” means the property maintenance, repair, improvement and related services we supply. “**Portal**” means the secure customer, employee and staff area of this website. “**Quotation**” means a written price and scope that we issue to you.`,
        '1.2 By using the website or portal, requesting a quotation, creating an account, approving a quotation or paying an invoice, you agree to these terms. If you do not agree, please do not use the website or portal or order Services.',
        '1.3 These terms apply to you whether you are a consumer or a business. Where you are a consumer, nothing in these terms limits any right you have under the Consumer Protection Act 68 of 2008 (“**CPA**”) or the Electronic Communications and Transactions Act 25 of 2002 (“**ECTA**”). The CPA applies to individuals and to businesses whose annual turnover and asset value are both below the threshold set by the Minister (currently R2 million).',
      ],
    },
    {
      heading: 'Who may use the website and portal',
      blocks: [
        '2.1 You must be at least 18 years old and have legal capacity to enter into a binding agreement.',
        '2.2 If you act for a company, trust, body corporate or other organisation, you confirm that you are authorised to bind it and that the organisation is bound by these terms.',
      ],
    },
    {
      heading: 'Using the website',
      blocks: [
        '3.1 The website is provided for general information about our services and to let you request quotations and manage your account. We take reasonable care to keep it accurate and available, but we do not promise that it will be uninterrupted or error-free.',
        '3.2 You must not:',
        {
          list: [
            'use the website unlawfully, or in a way that breaches the Cybercrimes Act 19 of 2020, including attempting unauthorised access, interception or interference with data or systems;',
            'upload malicious code, spam or content that is unlawful, defamatory, infringing or offensive;',
            'try to access another person’s account, records or documents;',
            'copy, scrape or resell website content or interfere with its normal operation.',
          ],
        },
        '3.3 We may suspend or restrict access to the website or portal at any time to protect security, carry out maintenance, or if we reasonably believe these terms have been breached.',
      ],
    },
    {
      heading: 'Your account',
      blocks: [
        '4.1 To use the portal you must register an account with accurate and current information. You are responsible for keeping your password confidential and for all activity under your account. Use a strong password of at least 10 characters.',
        '4.2 After five unsuccessful sign-in attempts an account is temporarily locked for ten minutes to protect it. Tell us immediately if you suspect unauthorised use of your account.',
        '4.3 Portal accounts are either customer, employee or staff accounts. Customers can see only their own records. Employees can see only the work assigned to them.',
      ],
    },
    {
      heading: 'Enquiries, quotations and agreements',
      blocks: [
        '5.1 Sending an enquiry or requesting a quotation does not create an agreement and does not oblige either of us to proceed. Quotations are free unless we tell you otherwise before we prepare them.',
        '5.2 A quotation sets out the scope of work, the price, any deposit, estimated timing and any guarantee. It is valid for the period stated in it, or for 14 days if no period is stated, and only for the scope described.',
        '5.3 An agreement is formed when you approve a quotation in the portal (or accept it in writing) while it is still valid. An approval given electronically is legally binding in terms of ECTA, in the same way as a signed document.',
        '5.4 Before you approve a quotation you may review all of it, ask us to correct any mistake, or decline it, without any cost or consequence.',
        '5.5 Any change to the agreed scope, such as extra work discovered on site, will be quoted separately and will only proceed once you have approved it. Please do not give instructions for extra work orally on site if you want a fixed price for it.',
      ],
    },
    {
      heading: 'Prices, VAT and deposits',
      blocks: [
        '6.1 All prices are in South African Rand (ZAR). Each quotation states whether the price includes or excludes VAT. Where we are registered for VAT, VAT is charged at the rate set by law and shown separately on tax invoices.',
        '6.2 We may require a deposit or advance payment before ordering materials or starting work. The amount is stated in the quotation. A deposit is applied to your invoice and is treated as set out in our [[refunds|Refund and Cancellation Policy]].',
        '6.3 The price in an approved quotation is fixed for the agreed scope, except for variations you approve and for any cost increases that you agree to in writing.',
      ],
    },
    {
      heading: 'Invoices and payment',
      blocks: [
        '7.1 We issue invoices for the amounts due. Payment is due by the due date shown on the invoice. If no due date is shown, payment is due within seven days of the invoice date.',
        '7.2 You may pay by electronic funds transfer (EFT) into our bank account, using the invoice number as your reference, or online through **PayFast**, a South African payment gateway. PayFast lets you pay with the methods it offers, such as card and instant EFT.',
        '7.3 When you choose to pay online you are sent to the secure PayFast payment page, where you can review the amount and the item being paid for and either complete or cancel the payment before it is processed. Your card and bank details are entered on PayFast’s page. **We never see, receive or store your card number or banking passwords.**',
        '7.4 An online payment is treated as received when PayFast confirms it to us. We then mark the invoice as paid and record the payment in your portal. If a payment is cancelled or fails, your invoice stays unpaid and you may try again or pay by EFT. If you are debited but your invoice does not show as paid, contact us with your PayFast confirmation and we will resolve it promptly.',
        '7.5 PayFast is an independent service provider. Your use of its payment page is also subject to its own terms and privacy policy, available on its website.',
        '7.6 If you do not pay an undisputed amount by the due date, we may, after giving you reasonable notice, suspend further work until it is paid, and charge interest on the overdue amount at the rate prescribed under the Prescribed Rate of Interest Act 55 of 1975. Where the law allows, you will also be liable for reasonable collection costs. If you dispute an invoice, tell us promptly and in writing and pay the undisputed part.',
      ],
    },
    {
      heading: 'Access, safety and your responsibilities',
      blocks: [
        '8.1 You must give us safe and timely access to the property and any services we reasonably need (such as water and electricity) and tell us about hazards you know of, such as asbestos, structural defects, live wiring, pets or security systems.',
        '8.2 You confirm that you own the property or are authorised to instruct the work, and that you have obtained any consent needed from the owner, landlord, body corporate, homeowners’ association or local authority (including building plan approval where required, unless we have agreed in writing to obtain it).',
        '8.3 Please remove or protect valuables and fragile items. Information you give us must be accurate and complete.',
      ],
    },
    {
      heading: 'Timeframes and performance',
      blocks: [
        '9.1 We will perform the Services with reasonable skill and care and within the timeframe stated in the quotation. Unless we agree a different timeframe, we will carry out your order within 30 days after you approve the quotation, as required by ECTA.',
        '9.2 Dates for outdoor and trade work depend on weather, access, material availability and similar factors. We will tell you promptly if a delay is likely and agree a revised date with you.',
      ],
    },
    {
      heading: 'Quality of work and guarantees',
      blocks: [
        '10.1 You have the right to services performed in a manner and quality that persons are generally entitled to expect, and to the use of materials that are free of defects (CPA, section 54). If we fall short, you may require us to remedy the defect or, if that is not possible or reasonable, to refund a reasonable part of the price.',
        '10.2 Where a quotation includes a workmanship guarantee, its period and terms are stated there. A guarantee is in addition to your rights under the law, not instead of them.',
        '10.3 We are not responsible for defects caused by fair wear and tear, misuse, lack of maintenance, work done by other contractors, alterations made after our work, or conditions that existed before we started and that were not reasonably discoverable.',
        '10.4 Please report any defect promptly after you notice it and allow us a reasonable opportunity to inspect and fix it. Promptly reporting helps us respond, but it does not limit your legal rights.',
        '10.5 Where we supply materials or products, you may return defective, unsafe or unfit goods within six months of delivery for repair, replacement or a refund, as provided in the CPA (section 56).',
      ],
    },
    {
      heading: 'Cancellation, cooling-off and refunds',
      blocks: [
        '11.1 Your rights to cancel, including the seven-day cooling-off period under ECTA, and our refund practices are set out in our [[refunds|Refund and Cancellation Policy]], which forms part of these terms.',
      ],
    },
    {
      heading: 'Our liability',
      blocks: [
        {
          note: 'IMPORTANT NOTICE: Clauses 12 and 13 limit our liability to you and require you to indemnify us in certain situations. Please read them carefully. They do not take away any right you have under the CPA or any other law that cannot be excluded.',
        },
        '12.1 Nothing in these terms excludes or limits our liability for gross negligence, intentional misconduct, fraud, death or personal injury caused by our negligence, or any liability that cannot lawfully be excluded or limited.',
        '12.2 Subject to clause 12.1, and to the extent the law allows: (a) we are liable only for direct loss that was reasonably foreseeable when the agreement was made; (b) we are not liable for indirect or consequential loss, or for loss of profit, rental income, business or use; and (c) our total liability for any claim arising from a service is limited to the amount you paid us for that service.',
        '12.3 We are not liable for loss caused by information you gave us that was wrong or incomplete, by instructions you gave, by pre-existing or hidden defects that could not reasonably have been discovered, or by events beyond our control.',
        '12.4 The website and portal are provided “as is”. To the extent the law permits, we do not guarantee that they will always be available or free of errors.',
      ],
    },
    {
      heading: 'Indemnity',
      blocks: [
        '13.1 You indemnify us against claims by third parties, and the reasonable costs of defending them, that arise because you gave us false information, lacked the authority or consent you confirmed in clause 8.2, or breached these terms, except to the extent the claim arises from our own negligence or breach.',
      ],
    },
    {
      heading: 'Intellectual property and your content',
      blocks: [
        '14.1 The BRAOB name, logo, website design, text and images are owned by us or our licensors and are protected by law. You may view and print them for your own personal or internal business use but may not otherwise copy, adapt or use them without our written permission.',
        '14.2 You keep ownership of the documents, photographs and information you upload. You allow us to use them to provide the Services, run your account and meet our legal duties. We will only use photographs of your property in our marketing with your written permission.',
      ],
    },
    {
      heading: 'Third-party services and links',
      blocks: [
        '15.1 We use trusted third parties to run the website and process payments, including PayFast for online payments and a hosting provider for our systems, and we may use subcontractors to perform parts of the Services. Some pictures on the website are served from third-party image libraries. We are not responsible for the content or practices of other websites we may link to. See our [[privacy|Privacy Policy]] for how personal information is handled.',
      ],
    },
    {
      heading: 'Privacy',
      blocks: [
        '16.1 We process personal information in line with the Protection of Personal Information Act 4 of 2013 (“**POPIA**”) and our [[privacy|Privacy Policy]].',
      ],
    },
    {
      heading: 'Electronic communication and records',
      blocks: [
        '17.1 You agree that we may communicate with you, and give you notices, electronically, including through the portal, by email, by SMS or by messaging applications, using the contact details you give us. Data messages are recognised and enforceable under ECTA.',
        '17.2 Your quotations, invoices, payments, messages and uploaded documents are kept in your portal account, where you can view them and print or save them for as long as your account is active. You can ask us for a copy of your records at any time.',
      ],
    },
    {
      heading: 'Events beyond our control',
      blocks: [
        '18.1 Neither of us is in breach for a delay or failure caused by events beyond reasonable control, such as severe weather, power or water outages (including load-shedding), supply-chain disruption, strikes, civil unrest, disasters or government action. The affected party must notify the other promptly and take reasonable steps to limit the effect.',
      ],
    },
    {
      heading: 'Breach and ending an agreement',
      blocks: [
        '19.1 If a party materially breaches an agreement and does not remedy the breach within 10 business days of written notice, the other party may cancel the agreement and claim damages, in addition to any other remedy the law gives.',
        '19.2 We may close or suspend a portal account that is misused or that is used to breach these terms. Cancelling an agreement does not affect amounts that are already due.',
      ],
    },
    {
      heading: 'Complaints and dispute resolution',
      blocks: [
        `20.1 If you are unhappy with our services or the website, please tell us first by ${reachUs(c)}, giving your name, your invoice or quotation number and a description of the problem. We will acknowledge your complaint promptly and work with you to resolve it fairly.`,
        '20.2 If we cannot resolve the matter, a consumer may refer it to the National Consumer Commission, the provincial consumer protector, an accredited alternative dispute resolution provider, an applicable industry ombud, the National Consumer Tribunal or the consumer court, or approach a court with jurisdiction. Business customers agree to attempt mediation in good faith before litigation, without limiting urgent relief.',
      ],
    },
    {
      heading: 'Governing law and jurisdiction',
      blocks: [
        '21.1 These terms and any agreement between us are governed by the laws of the Republic of South Africa. Subject to your rights as a consumer to approach other forums, the South African courts have jurisdiction.',
      ],
    },
    {
      heading: 'General',
      blocks: [
        '22.1 These terms, together with the documents referred to in them and the approved quotation, are the whole agreement between us on their subject. No variation is binding unless it is in writing and, for you, approved through the portal or in writing.',
        '22.2 We may update these terms from time to time. The updated version applies from the date shown at the top of this page and applies to your future use and to new agreements. An agreement already formed continues on the terms that applied when it was formed, unless the law requires otherwise or you agree.',
        '22.3 If any provision is found invalid or unenforceable, the rest remain in force. Failure to enforce a right is not a waiver of it. You may not cede or assign your rights without our written consent; we may cede ours to a successor to our business.',
        `22.4 For legal notices, our address for service of documents is: ${c.address}. Yours is the physical address you gave us when you ordered or registered, unless you tell us of a change in writing.`,
      ],
    },
    {
      heading: 'Contact us',
      blocks: [`${c.name}, ${c.address}. Telephone ${c.phone}.${c.email ? ` Email ${c.email}.` : ''}`],
    },
  ],
})
