import type { Metadata } from 'next'
import App from '@/components/braob/App'

export const metadata: Metadata = { title: 'Terms of Use and Service | BRAOB' }

export default function Page() {
  return <App initialPage="terms" />
}
