import type { Company } from '@/lib/company'
import type { LegalDoc } from './types'

export const cookies = (c: Company): LegalDoc => ({
  slug: 'cookies',
  title: 'Cookie Notice',
  nav: 'Cookie Notice',
  intro: `This notice explains how ${c.name} uses cookies and similar technologies on this website. In short: we use only the cookies that are strictly necessary to keep you signed in and the website secure. We do not use advertising, tracking or analytics cookies.`,
  sections: [
    {
      heading: 'What are cookies?',
      blocks: [
        '1.1 Cookies are small text files that a website places on your device. Some are essential for a website to work; others record how a website is used or follow you across websites.',
      ],
    },
    {
      heading: 'The cookies we use',
      blocks: [
        {
          table: [
            ['app-session', 'Strictly necessary. Set when you sign in to the customer or employee portal so that we know it is you. Not readable by scripts, sent only over HTTPS, valid for up to two hours, and deleted when you sign out.'],
            ['payload-token', 'Strictly necessary. Set only when authorised BRAOB staff sign in to the administration area. Not readable by scripts and valid for up to two hours.'],
          ],
        },
        '2.2 These cookies are essential to provide the service you ask for, so we do not need your consent to set them, but we tell you about them here.',
      ],
    },
    {
      heading: 'What we do not use',
      blocks: [
        {
          list: [
            'no advertising or marketing cookies;',
            'no analytics or visitor-tracking tools, and no social-media tracking pixels;',
            'no third-party font service: our fonts are served from our own website, so your browser does not contact Google to display it.',
          ],
        },
        'If we ever add analytics or marketing tools, we will update this notice and ask for your consent first.',
      ],
    },
    {
      heading: 'Other websites',
      blocks: [
        '4.1 Some pictures on this website are loaded from the Unsplash image service. When your browser requests them, Unsplash can see your IP address and may set its own cookies, which we do not control.',
        '4.2 If you choose to pay an invoice online you are taken to the PayFast payment page. PayFast operates its own cookies under its own privacy and cookie policies.',
      ],
    },
    {
      heading: 'Your choices',
      blocks: [
        '5.1 You can block or delete cookies in your browser settings, but the portal will not work without the sign-in cookie. Public pages continue to work.',
        '5.2 See our [[privacy|Privacy Policy]] for how we handle personal information.',
      ],
    },
    { heading: 'Updates', blocks: [`This notice was last updated on ${c.lastUpdated}.`] },
  ],
})
