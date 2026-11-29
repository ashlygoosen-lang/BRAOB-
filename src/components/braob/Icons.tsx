import Image from 'next/image'
export function Icon({
  name = 'arrow',
  size = 20,
  className = '',
}: {
  name?: string
  size?: number
  className?: string
}) {
  const paths: Record<string, React.ReactNode> = {
    arrow: (
      <>
        <path d="M4 12h15M13 6l6 6-6 6" />
      </>
    ),
    diagonal: (
      <>
        <path d="M6 18 18 6M6 6h12v12" />
      </>
    ),
    chevron: <path d="m6 9 6 6 6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    phone: <path d="m8 3 3 5-3 3a15 15 0 0 0 5 5l3-3 5 3c-1 6-5 6-10 3S2 10 3 6c0-2 2-3 5-3Z" />,
    pin: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    leaf: (
      <>
        <path d="M20 3C7 2 1 10 7 17S23 16 20 3Z" />
        <path d="M3 22 16 9M9 16V9M10 15h7" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2ZM20 2v4M18 4h4" />
      </>
    ),
    gate: (
      <>
        <path d="M3 22V6l9-3 9 3v16M3 9h18M7 9v13M12 9v13M17 9v13M3 18h18" />
      </>
    ),
    shield: (
      <>
        <path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    drop: (
      <>
        <path d="M12 2S4 11 4 16a8 8 0 0 0 16 0c0-5-8-14-8-14Z" />
        <path d="M8 15c0 3 1 4 4 4" />
      </>
    ),
    building: (
      <>
        <path d="M4 22V5l8-3v20M12 8h8v14M2 22h20M7 7v2M7 12v2M7 17v2M16 12h1M16 16h1" />
      </>
    ),
    tool: (
      <>
        <path d="m14 6 4 4 4-4c1 5-2 9-7 8L6 23l-4-4 9-9c-1-5 3-8 8-7Z" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    document: (
      <>
        <path d="M5 2h10l5 5v15H5ZM14 2v6h6M8 12h8M8 16h8" />
      </>
    ),
    search: (
      <>
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 6 6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="17" rx="2" />
        <path d="M7 2v6M17 2v6M3 11h18M8 15h2M14 15h2" />
      </>
    ),
    upload: (
      <>
        <path d="M12 16V2m-5 5 5-5 5 5M3 15v7h18v-7" />
      </>
    ),
    mail: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m2 5 10 8L22 5" />
      </>
    ),
    logout: (
      <>
        <path d="M10 3H3v18h7M9 12h13m-5-5 5 5-5 5" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.document}
    </svg>
  )
}
// Set to true once the real logo file exists at public/images/braob-logo.png.
// Until then the built-in vector logo below is shown instead of a broken image.
const HAS_UPLOADED_LOGO = false

export function Logo({ light = false, supplied = false }: { light?: boolean; supplied?: boolean }) {
  if (supplied && HAS_UPLOADED_LOGO) {
    return (
      <span className={`brand-uploaded ${light ? 'brand-uploaded-light' : ''}`}>
        <Image
          src="/images/braob-logo.png"
          alt="BRAOB — Build · Innovate · Grow"
          width={2032}
          height={520}
          decoding="async"
        />
      </span>
    )
  }
  return (
    <span className={`brand ${light ? 'brand-light' : ''}`}>
      <svg viewBox="0 0 44 44" width="40" height="40" fill="none">
        <path d="M5 35V16L22 6l17 10v19H27V22H17v13H5Z" stroke="currentColor" strokeWidth="2.4" />
        <path d="M11 27V19l11-6 11 6v8M22 3v10" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span>
        BRAOB<small>PROPERTY SOLUTIONS</small>
      </span>
    </span>
  )
}
