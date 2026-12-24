export type PageHeaderVariant =
  | 'services'
  | 'projects'
  | 'project-detail'
  | 'team'
  | 'testimonials'
  | 'contact';

interface PageHeaderBackdropProps {
  variant: PageHeaderVariant;
}

/**
 * Quiet, subject-relevant architectural SVG line-art and limestone massing silhouettes
 * designed exclusively for #EFECE4 (bg-travertine) page mastheads while keeping display text crisp.
 */
export function PageHeaderBackdrop({ variant }: PageHeaderBackdropProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Left-focused light travertine veil so dark serif titles retain clean contrast */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(239,236,228,0.88) 0%, rgba(239,236,228,0.52) 48%, rgba(239,236,228,0.16) 100%)',
        }}
      />

      <svg
        viewBox="0 0 1600 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-95"
      >
        {/* Subtle shared drafting perimeter grid */}
        <g stroke="#DDD6C5" strokeWidth="1">
          <line x1="0" y1="388" x2="1600" y2="388" />
          <line x1="120" y1="0" x2="120" y2="440" strokeDasharray="4 8" />
          <line x1="1460" y1="0" x2="1460" y2="440" strokeDasharray="4 8" />
          <line x1="0" y1="74" x2="1600" y2="74" strokeDasharray="3 8" />
        </g>

        {variant === 'services' && (
          <g>
            {/* Drafting Elevation: Residential Gable + Multi-Storey Structural Grid + Compass Arc */}
            <g fill="#E5DFD2" stroke="#CFC7B4" strokeWidth="1.15">
              <rect x="860" y="96" width="235" height="292" />
              <rect x="1125" y="48" width="285" height="340" />
              <path d="M565 388 V215 L695 135 L825 215 V388 Z" fill="#E8E2D6" />
            </g>
            <g stroke="#CAC1AE" strokeWidth="1">
              <line x1="1125" y1="130" x2="1410" y2="130" />
              <line x1="1125" y1="215" x2="1410" y2="215" />
              <line x1="1125" y1="300" x2="1410" y2="300" />
              <line x1="1220" y1="48" x2="1220" y2="388" />
              <line x1="1315" y1="48" x2="1315" y2="388" />
              <line x1="860" y1="190" x2="1095" y2="190" />
              <line x1="860" y1="285" x2="1095" y2="285" />
              <rect x="615" y="242" width="160" height="146" fill="#EFECE4" fillOpacity="0.65" />
              <circle cx="980" cy="220" r="145" strokeDasharray="5 7" fill="none" />
              <path d="M535 135 H855 M695 90 V415" strokeDasharray="3 6" />
            </g>
          </g>
        )}

        {variant === 'projects' && (
          <g>
            {/* Horizon Built Portfolio Silhouette: Terraced Plazas & Pitched Villa Masses */}
            <g fill="#E5DFD2" stroke="#CFC7B4" strokeWidth="1.1">
              <rect x="680" y="138" width="210" height="250" />
              <path d="M915 388 V195 L1040 120 L1165 195 V388 Z" fill="#E8E2D5" />
              <rect x="1190" y="72" width="235" height="316" />
              <rect x="1440" y="170" width="140" height="218" opacity="0.7" />
            </g>
            <g stroke="#CBC2AF" strokeWidth="1">
              <line x1="680" y1="210" x2="890" y2="210" />
              <line x1="680" y1="295" x2="890" y2="295" />
              <rect x="720" y="230" width="52" height="158" fill="#EFECE4" fillOpacity="0.6" />
              <rect x="795" y="230" width="52" height="158" fill="#EFECE4" fillOpacity="0.6" />
              <line x1="915" y1="215" x2="1165" y2="215" />
              <rect x="970" y="245" width="140" height="143" fill="#EFECE4" fillOpacity="0.55" />
              <line x1="1190" y1="145" x2="1425" y2="145" />
              <line x1="1190" y1="225" x2="1425" y2="225" />
              <line x1="1190" y1="305" x2="1425" y2="305" />
              <line x1="1268" y1="72" x2="1268" y2="388" />
              <line x1="1346" y1="72" x2="1346" y2="388" />
            </g>
          </g>
        )}

        {variant === 'project-detail' && (
          <g>
            {/* Dossier Structural Framing Elevation & Section Callouts */}
            <g fill="#E5DFD2" fillOpacity="0.72" stroke="#CFC7B4" strokeWidth="1.15">
              <rect x="920" y="84" width="440" height="304" />
              <rect x="965" y="130" width="160" height="258" fill="#ECE6D9" />
              <rect x="1155" y="130" width="160" height="258" fill="#ECE6D9" />
            </g>
            <g stroke="#CAC1AE" strokeWidth="1">
              <line x1="880" y1="84" x2="1400" y2="84" strokeDasharray="4 6" />
              <line x1="880" y1="240" x2="1400" y2="240" strokeDasharray="4 6" />
              <line x1="1140" y1="42" x2="1140" y2="418" strokeDasharray="4 6" />
              <circle cx="1140" cy="84" r="24" fill="none" />
              <path d="M920 84 L1140 24 L1360 84" stroke="#CCC3B0" strokeWidth="1.2" />
            </g>
          </g>
        )}

        {variant === 'team' && (
          <g>
            {/* Architectural Studio Colonnade & Golden-Ratio Compass Arcs */}
            <g fill="#E5DFD2" stroke="#CFC7B4" strokeWidth="1.1">
              <rect x="820" y="128" width="560" height="260" fillOpacity="0.65" />
              <rect x="855" y="168" width="90" height="220" fill="#ECE6D9" />
              <rect x="975" y="168" width="90" height="220" fill="#ECE6D9" />
              <rect x="1095" y="168" width="90" height="220" fill="#ECE6D9" />
              <rect x="1215" y="168" width="130" height="220" fill="#ECE6D9" />
            </g>
            <g stroke="#CBC2AF" strokeWidth="1">
              <rect x="802" y="106" width="596" height="22" fill="#E3DDD0" />
              <circle cx="1100" cy="240" r="185" strokeDasharray="5 7" fill="none" />
              <circle cx="1100" cy="240" r="115" fill="none" />
              <line x1="1100" y1="30" x2="1100" y2="410" strokeDasharray="3 6" />
            </g>
          </g>
        )}

        {variant === 'testimonials' && (
          <g>
            {/* Handed-Over Residence Courtyard Pavilion & Sunlit Arch Silhouette */}
            <g fill="#E5DFD2" stroke="#CFC7B4" strokeWidth="1.1">
              <path d="M840 388 V178 L1120 76 L1400 178 V388 Z" fillOpacity="0.72" />
              <rect x="705" y="218" width="135" height="170" fillOpacity="0.58" />
              <rect x="1400" y="218" width="135" height="170" fillOpacity="0.58" />
            </g>
            <g stroke="#CAC1AE" strokeWidth="1">
              <rect x="920" y="205" width="400" height="183" fill="#ECE7DB" />
              <path d="M1045 388 V265 A75 75 0 0 1 1195 265 V388" fill="#EFECE4" fillOpacity="0.85" />
              <line x1="1120" y1="45" x2="1120" y2="388" strokeDasharray="4 7" />
              <line x1="680" y1="388" x2="1560" y2="388" strokeWidth="1.3" />
            </g>
          </g>
        )}

        {variant === 'contact' && (
          <g>
            {/* Atelier Site Plan Coordinates, Orientation Compass & Consultation Pavilion */}
            <g fill="#E5DFD2" fillOpacity="0.65" stroke="#CFC7B4" strokeWidth="1.1">
              <rect x="860" y="135" width="290" height="210" />
              <rect x="892" y="165" width="120" height="145" fill="#EDE7DA" />
              <rect x="1032" y="165" width="90" height="145" fill="#EDE7DA" />
            </g>
            <g stroke="#CBC2AF" strokeWidth="1.1">
              <circle cx="1315" cy="215" r="118" fill="#E7E1D3" fillOpacity="0.5" />
              <circle cx="1315" cy="215" r="78" strokeDasharray="4 6" />
              <line x1="1315" y1="68" x2="1315" y2="362" />
              <line x1="1168" y1="215" x2="1462" y2="215" />
              <path d="M1315 108 L1328 215 L1315 232 L1302 215 Z" fill="#D5CEBD" />
              <path d="M860 365 H1150 M860 357 V373 M1150 357 V373" />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
