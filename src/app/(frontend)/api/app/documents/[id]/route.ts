import { cookies } from 'next/headers'
import { appAuth } from '@/lib/app-auth'
import { getPayload } from 'payload'
import config from '@payload-config'
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await appAuth.currentUser()
  if (!user) return new Response('Sign in to view this private file.', { status: 401 })
  try {
    const { id } = await params
    const payload = await getPayload({ config })
    const file = await payload.findByID({
      collection: 'documents',
      id,
      user,
      overrideAccess: false,
    })
    if (!file.url) return new Response('File not found.', { status: 404 })
    const url = new URL(file.url, process.env.NEXT_PUBLIC_SITE_URL)
    if (
      url.origin !== new URL(process.env.NEXT_PUBLIC_SITE_URL!).origin ||
      !url.pathname.startsWith('/api/documents/file/')
    )
      return new Response('Unsupported file location.', { status: 404 })
    const token = (await cookies()).get('app-session')!.value
    const upstream = await fetch(url, {
      headers: { Authorization: `JWT ${token}` },
      cache: 'no-store',
      redirect: 'error',
    })
    if (!upstream.ok) return new Response('File unavailable.', { status: 404 })
    return new Response(upstream.body, {
      headers: {
        'Content-Type': file.mimeType || 'application/octet-stream',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(file.filename || 'document')}`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new Response('File not found or access denied.', { status: 404 })
  }
}
