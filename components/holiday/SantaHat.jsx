// Red Santa hat that sits on the logo's vending machine icon.
export default function SantaHat({ className = '', style }) {
  return (
    <svg
      className={`holiday-hat ${className}`}
      style={style}
      viewBox="0 0 120 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hatRed" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E63946" />
          <stop offset="55%" stopColor="#C81D33" />
          <stop offset="100%" stopColor="#8E1426" />
        </linearGradient>
        <linearGradient id="hatFur" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E4E9F0" />
        </linearGradient>
        <filter id="hatShadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#1B2A4A" floodOpacity="0.28" />
        </filter>
      </defs>
      <g filter="url(#hatShadow)">
        {/* Cone, flopping over to the right */}
        <path
          d="M18 74 C 24 44, 44 18, 72 14 C 92 11, 106 22, 104 42 C 100 34, 90 30, 82 34 C 74 40, 92 58, 98 74 Z"
          fill="url(#hatRed)"
        />
        {/* Soft highlight on the cone */}
        <path d="M30 66 C 36 46, 50 28, 70 22" stroke="#FF8A95" strokeOpacity="0.45" strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* Fur brim */}
        <rect x="8" y="66" width="100" height="22" rx="11" fill="url(#hatFur)" />
        <g fill="#D3DAE4" opacity="0.7">
          <circle cx="24" cy="78" r="2.2" /><circle cx="40" cy="74" r="1.8" /><circle cx="58" cy="79" r="2.2" />
          <circle cx="76" cy="74" r="1.8" /><circle cx="92" cy="78" r="2.2" />
        </g>
        {/* Pom-pom */}
        <g className="holiday-hat-pom">
          <circle cx="104" cy="46" r="11" fill="url(#hatFur)" />
          <circle cx="100" cy="42" r="3" fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  );
}
