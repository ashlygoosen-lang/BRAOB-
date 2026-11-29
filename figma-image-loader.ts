'use client'

// Plain pass-through loader: images are served as-is from /public or Payload upload URLs.
export default function imageLoader({ src }: { src: string; width: number; quality?: number }) {
  return src
}
