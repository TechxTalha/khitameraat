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
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full opacity-90"
        style={{
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 18%, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0.85) 90%, transparent 100%)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 18%, rgba(0,0,0,0.95) 55%, rgba(0,0,0,0.85) 90%, transparent 100%)',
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

        {/* Far Distant Skyline Volumes (Symmetrical Wing Silos) */}
        <g opacity="0.55">
          <rect x="30" y="340" width="220" height="390" fill="#ECE7DB" />
          <rect x="1350" y="340" width="220" height="390" fill="#ECE7DB" />
          <rect x="210" y="290" width="160" height="440" fill="#E8E3D5" />
          <rect x="1230" y="290" width="160" height="440" fill="#E8E3D5" />
        </g>

        {/* Ground Plinth & Courtyard Terrace Steps */}
        <rect x="0" y="690" width="1600" height="70" fill="#EAE4D6" />
        <rect x="120" y="668" width="1360" height="22" fill="#E2DCCB" />
        <line x1="0" y1="690" x2="1600" y2="690" stroke="#D5CEBD" strokeWidth="1.2" />
        <line x1="120" y1="668" x2="1480" y2="668" stroke="#D5CEBD" strokeWidth="1" />

        {/* Left Architectural Wing — Cantilevered Upper Storey & Ground Colonnade */}
        <g>
          {/* Main Left Wall Volume */}
          <rect x="85" y="365" width="465" height="303" fill="url(#stoneVolume)" stroke="#D9D2C1" strokeWidth="1" />
          {/* Left Upper Parapet & Fascia Eave */}
          <rect x="65" y="345" width="510" height="22" fill="#E3DDD0" stroke="#D2CBBA" strokeWidth="1" />
          <rect x="115" y="248" width="380" height="97" fill="#ECE7DB" stroke="#DCD5C4" strokeWidth="1" />
          <rect x="98" y="232" width="415" height="17" fill="#E1DBCD" stroke="#D0C9B7" strokeWidth="1" />

          {/* Left Recessed Glazing & Mullions */}
          <rect x="145" y="268" width="120" height="77" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <rect x="290" y="268" width="165" height="77" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <line x1="205" y1="268" x2="205" y2="345" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="345" y1="268" x2="345" y2="345" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="400" y1="268" x2="400" y2="345" stroke="#D8D1C1" strokeWidth="1" />

          {/* Left Ground Recessed Loggia & Tall Colonnade Bays */}
          <rect x="125" y="396" width="380" height="272" fill="url(#deepRecess)" stroke="#D5CEBD" strokeWidth="1" />
          <rect x="148" y="420" width="90" height="248" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="262" y="420" width="90" height="248" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="376" y="420" width="90" height="248" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          {/* Vertical architectural louvers */}
          <line x1="193" y1="420" x2="193" y2="668" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="307" y1="420" x2="307" y2="668" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="421" y1="420" x2="421" y2="668" stroke="#DBD4C5" strokeWidth="1" />
        </g>

        {/* Right Architectural Wing — Exact Symmetrical Counterpart */}
        <g>
          <rect x="1050" y="365" width="465" height="303" fill="url(#stoneVolume)" stroke="#D9D2C1" strokeWidth="1" />
          <rect x="1025" y="345" width="510" height="22" fill="#E3DDD0" stroke="#D2CBBA" strokeWidth="1" />
          <rect x="1105" y="248" width="380" height="97" fill="#ECE7DB" stroke="#DCD5C4" strokeWidth="1" />
          <rect x="1087" y="232" width="415" height="17" fill="#E1DBCD" stroke="#D0C9B7" strokeWidth="1" />

          <rect x="1145" y="268" width="165" height="77" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <rect x="1335" y="268" width="120" height="77" fill="url(#glazingTone)" stroke="#CFC8B7" strokeWidth="1" />
          <line x1="1200" y1="268" x2="1200" y2="345" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="1255" y1="268" x2="1255" y2="345" stroke="#D8D1C1" strokeWidth="1" />
          <line x1="1395" y1="268" x2="1395" y2="345" stroke="#D8D1C1" strokeWidth="1" />

          <rect x="1095" y="396" width="380" height="272" fill="url(#deepRecess)" stroke="#D5CEBD" strokeWidth="1" />
          <rect x="1134" y="420" width="90" height="248" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="1248" y="420" width="90" height="248" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <rect x="1362" y="420" width="90" height="248" fill="url(#glazingTone)" stroke="#CFC8B6" strokeWidth="1" />
          <line x1="1179" y1="420" x2="1179" y2="668" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="1293" y1="420" x2="1293" y2="668" stroke="#DBD4C5" strokeWidth="1" />
          <line x1="1407" y1="420" x2="1407" y2="668" stroke="#DBD4C5" strokeWidth="1" />
        </g>

        {/* Central Double-Height Pavilion Framing the Hero Gable Portal */}
        <g>
          {/* Symmetrical Connecting Bridge Fascia */}
          <rect x="520" y="305" width="560" height="363" fill="#EDE9DD" stroke="#D7D0BF" strokeWidth="1" />
          {/* Gentle Classical Pitched Pavilion Silhouette Echoing Crest */}
          <polygon
            points="500,305 800,190 1100,305"
            fill="#EAE5D7"
            stroke="#D2CBBA"
            strokeWidth="1.2"
          />
          <polygon
            points="540,305 800,210 1060,305"
            fill="#E3DDD0"
            stroke="#D6CFC0"
            strokeWidth="1"
          />
          {/* Subtle Fluted Pilasters flanking center */}
          <rect x="548" y="325" width="26" height="343" fill="#E3DEC9" stroke="#D4CDBB" strokeWidth="1" />
          <rect x="1026" y="325" width="26" height="343" fill="#E3DEC9" stroke="#D4CDBB" strokeWidth="1" />
          <rect x="592" y="325" width="22" height="343" fill="#E6E1D1" stroke="#D8D1C1" strokeWidth="1" />
          <rect x="986" y="325" width="22" height="343" fill="#E6E1D1" stroke="#D8D1C1" strokeWidth="1" />
        </g>

        {/* Minimalist Stylized Cypress & Architectural Landscaping Wing Anchors */}
        <g opacity="0.65">
          <path d="M55 668 C42 595, 48 535, 62 490 C76 535, 82 595, 69 668 Z" fill="#DFE2D5" />
          <path d="M1531 668 C1518 595, 1524 535, 1538 490 C1552 535, 1558 595, 1545 668 Z" fill="#DFE2D5" />
          <rect x="18" y="654" width="110" height="14" rx="2" fill="#E1DBCD" />
          <rect x="1472" y="654" width="110" height="14" rx="2" fill="#E1DBCD" />
        </g>
      </svg>
    </div>
  );
}
