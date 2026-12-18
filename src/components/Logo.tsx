export function LogoMark({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#13A89E" />
      <rect x="9" y="14" width="7" height="20" rx="3.5" fill="#fff" />
      <rect x="32" y="14" width="7" height="20" rx="3.5" fill="#fff" />
      <rect x="15" y="22" width="18" height="4" fill="#fff" />
      <circle cx="24" cy="24" r="6" fill="#C8F560" stroke="#0E2A2F" strokeWidth="2.5" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span>
      Trainer<i>Hub</i>
    </span>
  );
}
