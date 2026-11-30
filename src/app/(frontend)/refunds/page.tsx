import type { Metadata } from 'next'
import App from '@/components/braob/App'

export const metadata: Metadata = { title: 'Refund and Cancellation Policy | BRAOB' }

export default function Page() {
  return <App initialPage="refunds" />
}
