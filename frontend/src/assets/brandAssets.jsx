export function BrandMark({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
    >
      <rect width="44" height="44" rx="13" fill="url(#nutrifyBg)" />
      <path
        d="M14.5 29.5C14.5 20.5 21 14 31 14C31 24 24.5 30.5 15.5 30.5H14.5V29.5Z"
        fill="#16120E"
      />
      <path
        d="M13 32.5C17.5 27.5 23.5 23.5 30.5 21"
        stroke="#FFB347"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="29.5" cy="15.5" r="2.2" fill="#FFE0A3" />
      <defs>
        <linearGradient
          id="nutrifyBg"
          x1="4"
          y1="4"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFAE34" />
          <stop offset="1" stopColor="#F26400" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export const FALLBACK_FOOD_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none">
      <rect width="400" height="300" fill="#1E1A16"/>
      <circle cx="200" cy="140" r="76" fill="#2A231C" stroke="#FF8A1D" stroke-opacity="0.35" stroke-width="3"/>
      <circle cx="200" cy="140" r="54" fill="#362C22"/>
      <path d="M172 146c0-18 14-32 32-32 2 18-12 32-30 32h-2Z" fill="#F59E0B"/>
      <text x="200" y="252" text-anchor="middle" fill="#A89B8C" font-family="sans-serif" font-size="16">Fresh Dish</text>
    </svg>`
  );
