export function HeroArchitecturalBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1600 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-92"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.9) 14%, rgba(0,0,0,0.95) 86%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.9) 14%, rgba(0,0,0,0.95) 86%, transparent 100%)',
        }}
      >
        <defs>
          <linearGradient id="skyWash" x1="800" y1="0" x2="800" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FAF8F3" stopOpacity="0" />
            <stop offset="100%" stopColor="#EFECE2" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id="stoneVolume" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ECE8DC" />
            <stop offset="100%" stopColor="#E1DCCD" />
          </linearGradient>
          <linearGradient id="deepRecess" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCD6C5" />
            <stop offset="100%" stopColor="#E5DFD2" />
          </linearGradient>
          <linearGradient id="glazingTone" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E3DFD3" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#D3CDC0" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* Soft Limestone Horizon Wash */}
        <rect width="1600" height="760" fill="url(#skyWash)" />

        {/* Far Distant Skyline Volumes Extending Upward */}
        <g opacity="0.55">
          <rect x="30" y="230" width="220" height="500" fill="#ECE7DB" />
          <rect x="1350" y="230" width="220" height="500" fill="#ECE7DB" />
          <rect x="210" y="175" width="160" height="555" fill="#E8E3D5" />
          <rect x="1230" y="175" width="160" height="555" fill="#E8E3D5" />
        </g>

        {/* Ground Plinth & Courtyard Terrace Steps */}
        <rect x="0" y="698" width="1600" height="62" fill="#EAE4D6" />
        <rect x="120" y="675" width="1360" height="23" fill="#E2DCCB" />
        <line x1="0" y1="698" x2="1600" y2="698" stroke="#D5CEBD" strokeWidth="1.2" />
        <line x1="120" y1="675" x2="1480" y2="675" stroke="#D5CEBD" strokeWidth="1" />

        {/* Left Architectural Wing — Elevated Upper Storey & Tall Ground Colonnade */}
        <g>
          <rect x="85" y="274" width="465" height="401" fill="url(#stoneVolume)" stroke="#D9D2C1" strokeWidth="1" />
          <rect x="65" y="250" width="510" height="24" fill="#E3DDD0" stroke="#D2CBBA" strokeWidth="1" />
          <rect x="115" y="138" width="380" height="112" fill="#ECE7DB" stroke="#DCD5C4" strokeWidth="1" />
          <rect x="98" y="118" width="415" height="20" fill="#E1DBCD" stroke="#D0C9B7" strokeWidth="1" />

          {/* Left Recessed Upper Glazing & Mullions */}
          <rect x="145" y="160" width="120" height="90" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <rect x="290" y="160" width="165" height="90" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <line x1="205" y1="160" x2="205" y2="250" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="345" y1="160" x2="345" y2="250" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="400" y1="160" x2="400" y2="250" stroke="#D8D1C1" strokeWidth="1" />

          {/* Left Ground Recessed Loggia & Tall Colonnade Bays */}
          <rect x="125" y="310" width="380" height="365" fill="url(#deepRecess)" stroke="#D5CEBD" strokeWidth="1" />
          <rect x="148" y="338" width="90" height="337" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="262" y="338" width="90" height="337" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="376" y="338" width="90" height="337" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <line x1="193" y1="338" x2="193" y2="675" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="307" y1="338" x2="307" y2="675" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="421" y1="338" x2="421" y2="675" stroke="#DBD4C5" strokeWidth="1" />
        </g>

        {/* Right Architectural Wing — Exact Symmetrical Counterpart */}
        <g>
          <rect x="1050" y="274" width="465" height="401" fill="url(#stoneVolume)" stroke="#D9D2C1" strokeWidth="1" />
          <rect x="1025" y="250" width="510" height="24" fill="#E3DDD0" stroke="#D2CBBA" strokeWidth="1" />
          <rect x="1105" y="138" width="380" height="112" fill="#ECE7DB" stroke="#DCD5C4" strokeWidth="1" />
          <rect x="1087" y="118" width="415" height="20" fill="#E1DBCD" stroke="#D0C9B7" strokeWidth="1" />

          <rect x="1145" y="160" width="165" height="90" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <rect x="1335" y="160" width="120" height="90" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <line x1="1200" y1="160" x2="1200" y2="250" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="1255" y1="160" x2="1255" y2="250" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="1395" y1="160" x2="1395" y2="250" stroke="#D8D1C1" strokeWidth="1" />

          <rect x="1095" y="310" width="380" height="365" fill="url(#deepRecess)" stroke="#D5CEBD" strokeWidth="1" />
          <rect x="1134" y="338" width="90" height="337" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="1248" y="338" width="90" height="337" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="1362" y="338" width="90" height="337" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <line x1="1179" y1="338" x2="1179" y2="675" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="1293" y1="338" x2="1293" y2="675" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="1407" y1="338" x2="1407" y2="675" stroke="#DBD4C5" strokeWidth="1" />
        </g>

        {/* Elevated Central Double-Height Pavilion Framing the Crest & Hero Gable Portal */}
        <g>
          <rect x="520" y="196" width="560" height="479" fill="#EDE9DD" stroke="#D7D0BF" strokeWidth="1" />
          <polygon
            points="498,196 800,56 1102,196"
            fill="#EAE5D7"
            stroke="#D2CBBA"
            strokeWidth="1.2"
          />
          <polygon
            points="540,196 800,82 1060,196"
            fill="#E3DDD0"
            stroke="#D6CFC0"
            strokeWidth="1"
          />
          {/* Fluted Full-Height Pilasters Framing Center Bay */}
          <rect x="548" y="216" width="26" height="459" fill="#E3DEC9" stroke="#D4CDBB" strokeWidth="1" />
          <rect x="1026" y="216" width="26" height="459" fill="#E3DEC9" stroke="#D4CDBB" strokeWidth="1" />
          <rect x="592" y="216" width="22" height="459" fill="#E6E1D1" stroke="#D8D1C1" strokeWidth="1" />
          <rect x="986" y="216" width="22" height="459" fill="#E6E1D1" stroke="#D8D1C1" strokeWidth="1" />
        </g>

        {/* Stylized Cypress & Architectural Landscaping Wing Anchors */}
        <g opacity="0.65">
          <path d="M55 675 C40 580, 48 495, 62 430 C76 495, 84 580, 69 675 Z" fill="#DFE2D5" />
          <path d="M1531 675 C1516 580, 1524 495, 1538 430 C1552 495, 1560 580, 1545 675 Z" fill="#DFE2D5" />
          <rect x="18" y="661" width="110" height="14" rx="2" fill="#E1DBCD" />
          <rect x="1472" y="661" width="110" height="14" rx="2" fill="#E1DBCD" />
        </g>
      </svg>
    </div>
  );
}
