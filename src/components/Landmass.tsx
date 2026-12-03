// Blurry, iridescent "continents" glowing at the bottom of the page.
// Organic edges come from an SVG turbulence displacement; colors bleed teal → lilac → coral → green.
export default function Landmass() {
  return (
    <svg className="landmass" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMax slice" aria-hidden>
      <defs>
        <filter id="melt" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="70" />
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id="halo"><feGaussianBlur stdDeviation="18" /></filter>
        <linearGradient id="iri" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5fe3d0" />
          <stop offset=".35" stopColor="#a99cff" />
          <stop offset=".6" stopColor="#ff7a6b" />
          <stop offset=".85" stopColor="#d9f7ff" />
        </linearGradient>
        <radialGradient id="core" cx=".5" cy=".6" r=".5">
          <stop offset="0" stopColor="#4c7a2a" />
          <stop offset="1" stopColor="#4c7a2a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g filter="url(#halo)" opacity=".7">
        <path d="M300 330 Q480 250 720 280 Q900 300 940 360 Q820 420 640 440 Q520 520 420 470 Q330 430 300 330Z" fill="#ff7a6b" />
        <path d="M-40 420 Q90 380 180 450 Q260 520 230 640 L-40 640Z" fill="#ff7a6b" />
      </g>
      <g filter="url(#melt)">
        <path d="M310 330 Q480 260 720 285 Q890 305 925 360 Q810 410 640 430 Q520 510 425 460 Q340 425 310 330Z" fill="url(#iri)" />
        <ellipse cx="560" cy="410" rx="110" ry="60" fill="url(#core)" />
        <path d="M-30 430 Q90 395 170 455 Q245 520 215 640 L-30 640Z" fill="url(#iri)" />
        <ellipse cx="880" cy="440" rx="55" ry="18" fill="#d9f7ff" />
      </g>
    </svg>
  );
}
