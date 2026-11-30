import { reachUs, type Company } from '@/lib/company'
import type { LegalDoc } from './types'

export const refunds = (c: Company): LegalDoc => ({
  slug: 'refunds',
  title: 'Refund and Cancellation Policy',
  nav: 'Refund Policy',
  firstNumbered: 1,
  intro: `This policy explains when and how you can cancel an agreement with ${c.name} and when you are entitled to a refund. It forms part of our [[terms|Terms of Use and Service]] and is written to comply with the Consumer Protection Act 68 of 2008 (“CPA”) and the Electronic Communications and Transactions Act 25 of 2002 (“ECTA”). Nothing in it limits any right you have under those laws.`,
  sections: [
    {
      heading: 'The short version',
      blocks: [
        {
          list: [
            'Quotations are free and without obligation. Declining a quotation costs you nothing.',
            'If you agree to a quotation online, you may cancel within **7 days** without giving a reason and without penalty, provided we have not yet started the work with your consent. We refund you within **30 days**.',
            'After work has started you may still cancel, but we may keep a fair amount for work done, materials ordered for you and time reserved for you.',
            'If our work is defective or not of the quality you are entitled to expect, we will put it right or refund a reasonable part of the price.',
            'We never impose a blanket “no refunds” rule.',
          ],
        },
      ],
    },
    {
      heading: 'Quotations and enquiries',
      blocks: [
        '1.1 Sending an enquiry, requesting a quotation, or declining a quotation does not cost you anything and creates no obligation. You may review the entire quotation, ask us to correct mistakes, or withdraw before approving it.',
      ],
    },
    {
      heading: 'Cooling-off period for agreements concluded online (ECTA, section 44)',
      blocks: [
        '2.1 If you are a consumer and you conclude an agreement with us electronically, for example by approving a quotation in the portal, you may cancel the agreement within **seven (7) days** after the day it was concluded, without giving any reason and without penalty.',
        '2.2 This right does not apply to services that begin with your consent before the seven days have ended (ECTA, section 42(2)). Please therefore tell us clearly whether you want us to start earlier. If you ask us to start within the seven days, the cooling-off right will no longer apply to the services that have begun, but you can still cancel as explained in clause 3.',
        '2.3 To use the cooling-off right, tell us in writing (email, the portal or a message). If you have already paid, we refund all amounts paid within **30 days** of your cancellation. The only charge we may deduct is the direct cost of returning any goods, and we will not deduct anything for services that had not begun.',
        '2.4 The cooling-off right is for consumers. Agreements with businesses above the CPA threshold, and agreements that are not concluded electronically, are governed by clause 3 and your quotation.',
      ],
    },
    {
      heading: 'Cancelling after the agreement is made or work has started',
      blocks: [
        '3.1 You may cancel at any time by giving us written notice. If we have not yet started and have not ordered materials for you, we refund everything you have paid.',
        '3.2 If we have started or reserved time and materials for you, we may deduct a reasonable amount, which will not exceed our actual losses. This is made up of: the value of work already done, the cost of materials already ordered or supplied for you that we cannot reasonably return or use elsewhere (including items cut or made to your measurements), and a reasonable charge for time we reserved for you and could not re-allocate (CPA, section 17). We will give you a written breakdown on request and refund the balance of your payments.',
        '3.3 If the agreement is a fixed-term maintenance agreement, your cancellation rights under section 14 of the CPA also apply. You may cancel on 20 business days’ written notice, subject to a reasonable cancellation charge for the remaining term.',
      ],
    },
    {
      heading: 'If we cancel or cannot do the work',
      blocks: [
        '4.1 If we cancel an agreement, or cannot start or finish the work for a reason that is not your fault, we refund all amounts you paid for work that was not carried out, within 30 days, and we will discuss a reasonable solution for work already done.',
        '4.2 If we are unable to do the work within 30 days of your order (unless a different time was agreed), you may cancel by giving seven days’ written notice and receive a refund of what you paid for the unperformed work (ECTA, section 46).',
      ],
    },
    {
      heading: 'Defective or unsatisfactory work and goods',
      blocks: [
        '5.1 You are entitled to services performed with reasonable care, skill and quality. If our work is defective, tell us and give us a reasonable opportunity to inspect it. We will repair or redo it at no cost, or, if that is not possible or reasonable, refund a reasonable part of the price (CPA, section 54).',
        '5.2 Goods we supply must be of good quality and free of defects. If goods are defective, unsafe or not fit for their purpose, you may return them within six months of delivery for repair, replacement or a refund (CPA, section 56).',
        '5.3 We are not responsible for problems caused by misuse, lack of maintenance, work by other contractors, alterations after our work, or normal wear and tear.',
      ],
    },
    {
      heading: 'Paying twice or paying by mistake',
      blocks: [
        '6.1 If you are charged twice, or pay the wrong amount, contact us with your invoice number and payment confirmation. We will refund the overpayment, or apply it to another invoice if you prefer.',
        '6.2 If an online payment fails or you cancel on the PayFast page, no money is taken and your invoice remains unpaid.',
      ],
    },
    {
      heading: 'How refunds are paid',
      blocks: [
        '7.1 Refunds are paid back to the account or card used to pay, or by EFT to a bank account in your name, within 30 days of us confirming you are entitled to the refund. Online payments are normally refunded through PayFast. Your bank may take additional time to show the credit.',
        '7.2 We do not deduct payment-processor charges from a refund that you are entitled to under the law.',
      ],
    },
    {
      heading: 'How to ask for a refund or to cancel',
      blocks: [
        `8.1 Contact us by ${reachUs(c)}, or send a message in your portal. Please give your name, the invoice or quotation number and the reason (if you wish to give one). We will acknowledge your request promptly and tell you the outcome in writing.`,
        '8.2 Please contact us before disputing a payment with your bank so that we can resolve it quickly. This does not affect your right to use any other remedy.',
        '8.3 If you are not satisfied with the outcome, see the complaints process in our [[terms|Terms of Use and Service]]. You may also approach the National Consumer Commission.',
      ],
    },
  ],
})
