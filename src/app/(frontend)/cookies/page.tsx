import type { Metadata } from 'next'
import App from '@/components/braob/App'

export const metadata: Metadata = { title: 'Cookie Notice | BRAOB' }

export default function Page() {
  return <App initialPage="cookies" />
}
