export function BrandMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#FFC83D" />
      <path d="M5 17h6l3-8 4 15 3-7h6" fill="none" stroke="#0F2A2E" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Brand({ light = false }) {
  return (
    <div className={`brand${light ? ' brand--light' : ''}`}>
      <BrandMark />
      <span className="brand__name">SmartCity Pulse</span>
    </div>
  );
}
