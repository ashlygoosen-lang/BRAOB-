import type { Metadata } from 'next'
import App from '@/components/braob/App'

export const metadata: Metadata = { title: 'PAIA Information Manual | BRAOB' }

export default function Page() {
  return <App initialPage="paia" />
}
