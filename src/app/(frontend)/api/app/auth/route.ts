import { appAuth } from '@/lib/app-auth'
import { getPayload } from 'payload'
import config from '@payload-config'
export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(process.env.NEXT_PUBLIC_SITE_URL!).origin)
    return Response.json({ error: 'Invalid origin.' }, { status: 403 })
  try {
    const data = await request.json()
    if (data.action === 'logout') {
      await appAuth.logout()
      return Response.json({ ok: true })
    }
    if (
      typeof data.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
      typeof data.password !== 'string' ||
      data.password.length < 10 ||
      data.password.length > 128
    )
      return Response.json(
        { error: 'Enter a valid email and a password of 10–128 characters.' },
        { status: 400 },
      )
    if (data.action === 'signup') {
      if (typeof data.name !== 'string' || data.name.trim().length < 2 || data.name.length > 200)
        return Response.json({ error: 'Please enter your name.' }, { status: 400 })
      if (data.acceptTerms !== true)
        return Response.json(
          { error: 'Please accept the Terms of Use and Privacy Policy to create an account.' },
          { status: 400 },
        )
      const payload = await getPayload({ config })
      const created = await payload.create({
        collection: 'users',
        overrideAccess: false,
        data: {
          email: data.email.toLowerCase().trim(),
          password: data.password,
          name: data.name.trim(),
        },
      })
      // Keep proof of when the customer accepted the terms (staff-only field).
      await payload.update({
        collection: 'users',
        id: created.id,
        overrideAccess: true,
        data: { termsAcceptedAt: new Date().toISOString() },
      })
    } else if (data.action !== 'login')
      return Response.json({ error: 'Invalid action.' }, { status: 400 })
    const user = await appAuth.login(data.email.toLowerCase().trim(), data.password)
    return Response.json({ user: { id: user.id, name: user.name, role: user.role } })
  } catch {
    return Response.json(
      { error: 'Unable to sign in or create the account. Check your details or contact BRAOB.' },
      { status: 400 },
    )
  }
}
