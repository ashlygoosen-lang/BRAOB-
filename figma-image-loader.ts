'use client'

// Serves local images as-is, and asks Unsplash for exactly the width the browser needs
// (so pictures stay sharp on large and high-DPI screens without downloading oversized files).
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string
  width: number
  quality?: number
}) {
  if (src.startsWith('https://images.unsplash.com/')) {
    const url = new URL(src)
    url.searchParams.set('auto', 'format')
    url.searchParams.set('fit', 'crop')
    url.searchParams.set('w', String(Math.min(Math.max(width, 320), 2400)))
    url.searchParams.set('q', String(quality ?? 80))
    return url.toString()
  }
  return src
}
