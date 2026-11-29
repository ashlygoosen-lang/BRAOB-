'use client'
import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

// A clean BRAOB-branded tile, shown only if a photo cannot be loaded, so the page never
// displays a broken-image icon.
const FALLBACK =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="900" viewBox="0 0 1400 900">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#174d38"/><stop offset="1" stop-color="#2f7d4f"/></linearGradient></defs>
<rect width="1400" height="900" fill="url(#g)"/>
<g transform="translate(560 270) scale(1.4)" fill="none" stroke="#ffffff" stroke-opacity=".85" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
<path d="M10 210V90L130 15l120 75v120"/><path d="M60 210V120l70-45 70 45v90"/><rect x="95" y="140" width="70" height="70" rx="8"/></g>
<text x="700" y="740" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="64" font-weight="700" letter-spacing="14" fill="#ffffff" fill-opacity=".9">BRAOB</text></svg>`,
  )

export default function SafeImage(props: ImageProps) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Image {...props} src={FALLBACK} unoptimized preload={false} />
  return (
    <Image
      {...props}
      onError={(e) => {
        setFailed(true)
        props.onError?.(e)
      }}
    />
  )
}
