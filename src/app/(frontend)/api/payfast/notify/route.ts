import { clientIp, confirmWithPayFast, getPayFastConfig, resolveValidIps } from '@/lib/payfast'
import { processItn } from '@/lib/payfast-itn'
import { dbItnDeps } from '@/lib/payfast-db'

// PayFast Instant Transaction Notification (server-to-server). No cookies/Origin: PayFast calls this directly.
export async function POST(request: Request) {
  const pf = getPayFastConfig()
  if (!pf.enabled) return new Response('Payments are not enabled', { status: 503 })
  try {
    const pairs = [...new URLSearchParams(await request.text()).entries()] as [string, string][]
    const result = await processItn(
      pairs,
      clientIp(request.headers),
      pf,
      dbItnDeps({ validIps: resolveValidIps, confirm: confirmWithPayFast }),
    )
    if (result.outcome === 'rejected')
      console.warn(`[payfast] notification rejected: ${result.reason}`)
    else console.info(`[payfast] notification ${result.outcome}`)
    return new Response(null, { status: result.status })
  } catch (err) {
    console.error('[payfast] notification error', err instanceof Error ? err.message : err)
    return new Response(null, { status: 500 }) // PayFast retries on non-200
  }
}
