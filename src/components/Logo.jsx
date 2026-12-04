export default function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <pattern id="logo-stripes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="16" fill="#D93A3F" />
          <rect x="8" width="8" height="16" fill="#2447C4" />
        </pattern>
      </defs>
      <rect x="4" y="12" width="56" height="40" rx="6" fill="url(#logo-stripes)" />
      <rect x="9" y="17" width="46" height="30" rx="3" fill="#fff" />
      <path d="M12 22l20 14 20-14" fill="none" stroke="#101A3A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
