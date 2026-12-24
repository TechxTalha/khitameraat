import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';

const INTRO_STORAGE_KEY = 'khitameraat_intro_v4';
const LOGO_WIDTH = 465;
const LOGO_HEIGHT = 271;

interface VectorBarSlice {
  id: string;
  x: number;
  width: number;
  topY: number;
  bottomY: number;
  darkPath: string;
  limePath?: string;
}

/**
 * Pixel-verified pure vector definitions for KHI Tameraat's 13-spire architectural emblem
 * ordered strictly left-to-right for smooth bar-by-bar construction at crisp infinite DPI.
 */
const VECTOR_BARS: VectorBarSlice[] = [
  { id: 'bar-01', x: 33, width: 17, topY: 141, bottomY: 187, darkPath: 'M33 141H50V188H33Z' },
  { id: 'bar-02', x: 58, width: 17, topY: 141, bottomY: 187, darkPath: 'M58 141H75V188H58Z' },
  { id: 'bar-03', x: 82, width: 17, topY: 104, bottomY: 187, darkPath: 'M82 104H99V188H82Z' },
  { id: 'bar-04', x: 108, width: 17, topY: 90, bottomY: 187, darkPath: 'M108 90H125V188H108Z' },
  {
    id: 'bar-05',
    x: 128,
    width: 48,
    topY: 66,
    bottomY: 187,
    limePath: 'M128 66H133V188H128Z',
    darkPath: 'M133 66H176V188H159V78H151V188H133Z',
  },
  {
    id: 'bar-06',
    x: 180,
    width: 22,
    topY: 31,
    bottomY: 176,
    limePath: 'M180 31H185V180H180Z',
    darkPath: 'M185 31H202V180H185Z',
  },
  {
    id: 'bar-07',
    x: 210,
    width: 43,
    topY: 7,
    bottomY: 152,
    darkPath: 'M210 160V26L231.5 7L253 26V160H236.5V27L231.5 22L226.5 27V160Z',
  },
  {
    id: 'bar-08',
    x: 261,
    width: 22,
    topY: 31,
    bottomY: 176,
    darkPath: 'M261 31H278V180H261Z',
    limePath: 'M278 31H283V180H278Z',
  },
  {
    id: 'bar-09',
    x: 287,
    width: 48,
    topY: 66,
    bottomY: 187,
    darkPath: 'M287 66H330V188H313V78H304V188H287Z',
    limePath: 'M330 66H335V188H330Z',
  },
  { id: 'bar-10', x: 338, width: 17, topY: 90, bottomY: 187, darkPath: 'M338 90H355V188H338Z' },
  { id: 'bar-11', x: 364, width: 17, topY: 104, bottomY: 187, darkPath: 'M364 104H381V188H364Z' },
  { id: 'bar-12', x: 389, width: 17, topY: 141, bottomY: 187, darkPath: 'M389 141H406V188H389Z' },
  { id: 'bar-13', x: 415, width: 17, topY: 141, bottomY: 187, darkPath: 'M415 141H432V188H415Z' },
];

const BARS_ZONE_CLIP = 'M0 0H465V187H300L231.5 137L164 187H0Z';
const UPPER_CHEVRON_PATH = 'M23 187H164L231.5 137L300 187H441V196H297L231.5 150L167 196H23Z';
const LOWER_LIME_CHEVRON_PATH = 'M10 207H166L231.5 157L298 207H455V212H296L231.5 163L168 212H10Z';
const LOWER_FOREST_CHEVRON_PATH = 'M8 212H168L231.5 163L296 212H457V223H293L231.5 176L171 223H8Z';

const noopSubscribe = () => () => {};
let cachedInitialPlayDecision: boolean | null = null;

function readInitialPlayDecision(): boolean {
  if (cachedInitialPlayDecision !== null) {
    return cachedInitialPlayDecision;
  }
  try {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = window.localStorage.getItem(INTRO_STORAGE_KEY);
    const forced = window.location.search.includes('intro=1');
    const isAdmin = window.location.pathname.startsWith('/admin');
    cachedInitialPlayDecision = !reduced && !isAdmin && (!seen || forced);
  } catch {
    cachedInitialPlayDecision = false;
  }
  return cachedInitialPlayDecision;
}

/** Crisp architectural intro folio reconstructing the KHI Tameraat emblem bar-by-bar on first visit. */
export function ArchitecturalIntroCurtain() {
  const shouldPlay = useSyncExternalStore(noopSubscribe, readInitialPlayDecision, () => false);
  const [dismissed, setDismissed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  const visible = shouldPlay && !dismissed;

  const markComplete = useCallback(() => {
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage access errors in restricted privacy modes
    }
    document.documentElement.classList.remove('intro-pending');
  }, []);

  const dismissNow = useCallback(() => {
    markComplete();
    if (timelineRef.current) {
      timelineRef.current.kill();
    }
    setExiting(true);
    const overlay = overlayRef.current;
    if (!overlay) {
      setDismissed(true);
      return;
    }
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.out',
      onComplete: () => setDismissed(true),
    });
  }, [markComplete]);

  useEffect(() => {
    document.documentElement.classList.remove('intro-pending');
    if (!visible) return;
    const overlay = overlayRef.current;
    if (!overlay) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          markComplete();
          setExiting(true);
          gsap.to(overlay, {
            opacity: 0,
            duration: 0.48,
            ease: 'power2.inOut',
            onComplete: () => setDismissed(true),
          });
        },
      });
      timelineRef.current = tl;

      // 0. Full-viewport architectural folio chrome & continuous progress rule
      tl.fromTo(
        '[data-intro-backdrop]',
        { opacity: 0 },
        { opacity: 1, duration: 0.6, ease: 'power2.out' },
        0
      );

      tl.fromTo(
        '[data-intro-chrome]',
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' },
        0.08
      );

      tl.fromTo(
        '[data-intro-progress]',
        { scaleX: 0 },
        { scaleX: 1, duration: 2.95, ease: 'power1.inOut', transformOrigin: 'left center' },
        0.1
      );

      // 1. Blueprint grid & crisp hairline vector outlines appear
      tl.fromTo(
        '[data-intro-guide], [data-intro-wireframe]',
        { opacity: 0 },
        { opacity: 1, duration: 0.42, ease: 'power2.out' },
        0.05
      );

      // 2. Lower foundation plinth sweeps outward from center using pure SVG clip-rect attrs
      tl.to(
        '#clip-rect-plinth',
        { attr: { x: 0, width: LOGO_WIDTH }, duration: 0.65, ease: 'power3.inOut' },
        0.2
      );

      // 3. Upper lime ridge beam expands cleanly right above foundation
      tl.to(
        '#clip-rect-chevron',
        { attr: { x: 20, width: 425 }, duration: 0.56, ease: 'power3.inOut' },
        0.54
      );

      // 4. All 13 skyline bars rise strictly ONE BY ONE left-to-right via exact SVG attr height
      VECTOR_BARS.forEach((bar, idx) => {
        const startAt = 0.9 + idx * 0.1;
        tl.to(
          `#clip-rect-${bar.id}`,
          {
            attr: { y: bar.topY, height: bar.bottomY - bar.topY + 2 },
            duration: 0.36,
            ease: 'power3.out',
          },
          startAt
        );
      });

      // 5. Dissolve blueprint ghost outlines once towers complete
      tl.to('[data-intro-wireframe], [data-intro-guide]', { opacity: 0, duration: 0.35 }, 2.35);

      // 6. Hard-hat settles under gable arch; wordmark & Hero-matched subtitle reveal cleanly
      tl.to(
        '#clip-rect-helmet',
        { attr: { y: 178, height: 50 }, duration: 0.38, ease: 'power2.out' },
        2.28
      );

      tl.to(
        '#clip-rect-wordmark',
        { attr: { y: 226, height: 46 }, duration: 0.46, ease: 'power3.out' },
        2.44
      );

      tl.fromTo(
        '[data-intro-subtitle]',
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
        2.6
      );

      tl.fromTo(
        '[data-intro-wing]',
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.48, ease: 'power2.out' },
        2.62
      );

      // Calm hold so the completed emblem and Hero subtitle register clearly before dissolve
      tl.to({}, { duration: 0.5 });
    }, overlay);

    return () => {
      ctx.revert();
      timelineRef.current = null;
    };
  }, [visible, markComplete]);

  if (!visible) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-label="Loading KHI Tameraat"
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-brand-50 p-6 select-none sm:p-10 ${
        exiting ? 'pointer-events-none' : ''
      }`}
    >
      {/* Full-Viewport Warm Travertine Glow & Subtle Architectural Elevation Grid */}
      <div
        data-intro-backdrop
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 62% at 50% 48%, rgba(235, 229, 214, 0.72) 0%, rgba(244, 240, 230, 0.35) 55%, transparent 100%)',
          }}
        />
        <svg
          viewBox="0 0 1600 900"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-90"
        >
          {/* Outer Drafting Grid Pillars & Datum Horizons */}
          <g stroke="#E3DCCB" strokeWidth="1">
            <line x1="220" y1="0" x2="220" y2="900" />
            <line x1="420" y1="0" x2="420" y2="900" strokeDasharray="4 8" />
            <line x1="1180" y1="0" x2="1180" y2="900" strokeDasharray="4 8" />
            <line x1="1380" y1="0" x2="1380" y2="900" />
            <line x1="0" y1="190" x2="1600" y2="190" strokeDasharray="4 8" />
            <line x1="0" y1="710" x2="1600" y2="710" strokeDasharray="4 8" />
          </g>

          {/* Subtle Concentric Compass Arcs & Pitched Pediment Ghost Framing Center */}
          <g stroke="#DCD4C2" strokeWidth="1.05">
            <circle cx="800" cy="440" r="320" strokeDasharray="5 7" />
            <circle cx="800" cy="440" r="235" />
            <path d="M220 440 L800 130 L1380 440" stroke="#DDD6C5" />
            <line x1="800" y1="0" x2="800" y2="900" strokeOpacity="0.65" />
            <line x1="0" y1="440" x2="1600" y2="440" strokeOpacity="0.45" />
          </g>

          {/* Faint Architectural Side Wing Massings */}
          <g fill="#EBE5D8" fillOpacity="0.35" stroke="#DFD8C7" strokeWidth="1">
            <rect x="85" y="340" width="135" height="370" />
            <rect x="1380" y="340" width="135" height="370" />
          </g>
        </svg>
      </div>

      {/* Inner Architectural Folio Perimeter Border */}
      <div
        className="pointer-events-none relative flex flex-1 flex-col justify-between border border-sand-border/80 p-5 sm:p-8"
      >
        {/* Top Metadata Horizon */}
        <div
          data-intro-chrome
          style={{ opacity: 0 }}
          className="relative z-10 flex flex-wrap items-center justify-between gap-2 sm:gap-4"
        >
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-600 sm:text-[11px] sm:tracking-[0.24em]">
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-700" aria-hidden="true" />
              <span>Established 2010</span>
            </span>
            <span className="hidden text-stone-400 sm:inline" aria-hidden="true">&middot;</span>
            <span className="whitespace-nowrap">All Across Punjab</span>
          </div>
          <span className="hidden font-display text-lg italic text-stone-600 sm:inline">
            Building Dreams, Creating Realities
          </span>
        </div>

        {/* Centerpiece Pure-Vector Reconstruction Stage */}
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center py-6">
          <div className="flex w-full items-center justify-center gap-6 sm:gap-10">
            <span
              data-intro-wing
              style={{ opacity: 0 }}
              className="hidden h-px flex-1 origin-right bg-gradient-to-r from-transparent to-sand-border sm:block"
              aria-hidden="true"
            />
            <div className="w-full max-w-[330px] sm:max-w-[430px]">
              <svg
                viewBox={`0 0 ${LOGO_WIDTH} ${LOGO_HEIGHT}`}
                fill="none"
                shapeRendering="geometricPrecision"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className="h-auto w-full drop-shadow-xs"
              >
                <defs>
                  <clipPath id="bars-zone-mask">
                    <path d={BARS_ZONE_CLIP} />
                  </clipPath>

                  <clipPath id="clip-plinth">
                    <rect id="clip-rect-plinth" x={LOGO_WIDTH / 2} y={150} width={0} height={80} />
                  </clipPath>

                  <clipPath id="clip-chevron">
                    <rect id="clip-rect-chevron" x={LOGO_WIDTH / 2} y={134} width={0} height={66} />
                  </clipPath>

                  {VECTOR_BARS.map((bar) => (
                    <clipPath key={bar.id} id={`clip-${bar.id}`}>
                      <rect
                        id={`clip-rect-${bar.id}`}
                        x={bar.x - 1}
                        y={bar.bottomY}
                        width={bar.width + 2}
                        height={0}
                      />
                    </clipPath>
                  ))}

                  <clipPath id="clip-helmet">
                    <rect id="clip-rect-helmet" x={190} y={226} width={86} height={0} />
                  </clipPath>

                  <clipPath id="clip-wordmark">
                    <rect id="clip-rect-wordmark" x={0} y={271} width={LOGO_WIDTH} height={0} />
                  </clipPath>
                </defs>

                {/* Subtle Local Drafting Guides Behind Logo */}
                <g data-intro-guide opacity={0} stroke="#D9D1BF" strokeWidth="1" vectorEffect="non-scaling-stroke">
                  <line x1="0" y1="223" x2={LOGO_WIDTH} y2="223" />
                  <line x1="231.5" y1="-6" x2="231.5" y2="228" strokeDasharray="3 5" />
                </g>

                {/* Wireframe Contours Dissolved Upon Assembly */}
                <g
                  data-intro-wireframe
                  opacity={0}
                  stroke="#388840"
                  strokeOpacity="0.2"
                  strokeWidth="0.9"
                  vectorEffect="non-scaling-stroke"
                >
                  <g clipPath="url(#bars-zone-mask)">
                    {VECTOR_BARS.map((bar) => (
                      <path key={`wf-${bar.id}`} d={bar.darkPath} fill="none" />
                    ))}
                  </g>
                  <path d={UPPER_CHEVRON_PATH} fill="none" />
                  <path d={LOWER_FOREST_CHEVRON_PATH} fill="none" />
                </g>

                {/* Phase A: Dual-Tone Foundation Plinth */}
                <g clipPath="url(#clip-plinth)">
                  <path d={LOWER_LIME_CHEVRON_PATH} fill="#8EC93F" />
                  <path d={LOWER_FOREST_CHEVRON_PATH} fill="#388840" />
                </g>

                {/* Phase B: Upper Lime Ridge Beam */}
                <g clipPath="url(#clip-chevron)">
                  <path d={UPPER_CHEVRON_PATH} fill="#8EC93F" />
                </g>

                {/* Phase C: 13 Crisp Vector Skyline Bars Rising Bar-by-Bar */}
                <g clipPath="url(#bars-zone-mask)">
                  {VECTOR_BARS.map((bar) => (
                    <g key={bar.id} clipPath={`url(#clip-${bar.id})`}>
                      <path d={bar.darkPath} fill="#388840" />
                      {bar.limePath && <path d={bar.limePath} fill="#8EC93F" />}
                    </g>
                  ))}
                </g>

                {/* Phase D: Charcoal Safety Hard-Hat Keystone */}
                <g clipPath="url(#clip-helmet)">
                  <path d="M210 216C210 198 219 184 231.5 184C244 184 253 198 253 216H210Z" fill="#2C302E" />
                  <rect x="224.5" y="191" width="3" height="19" rx="1.5" fill="#FAF8F3" />
                  <rect x="235.5" y="191" width="3" height="19" rx="1.5" fill="#FAF8F3" />
                  <rect x="200" y="217" width="63" height="5" rx="2.5" fill="#2C302E" />
                </g>

                {/* Phase E: Razor-Crisp Vector Wordmark */}
                <g clipPath="url(#clip-wordmark)">
                  <text
                    x="232.5"
                    y="262"
                    textAnchor="middle"
                    textLength="358"
                    lengthAdjust="spacing"
                    fill="#2C302E"
                    style={{
                      fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
                      fontSize: '33px',
                      fontWeight: 800,
                    }}
                  >
                    KHI TAMERAAT
                  </text>
                </g>
              </svg>
            </div>
            <span
              data-intro-wing
              style={{ opacity: 0 }}
              className="hidden h-px flex-1 origin-left bg-gradient-to-l from-transparent to-sand-border sm:block"
              aria-hidden="true"
            />
          </div>

          <p
            data-intro-subtitle
            style={{ opacity: 0 }}
            className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-600 sm:text-[11px] sm:tracking-[0.26em]"
          >
            <span className="whitespace-nowrap">Architects</span>
            <span className="text-stone-400" aria-hidden="true">&middot;</span>
            <span className="whitespace-nowrap">Structural Engineers</span>
            <span className="hidden text-stone-400 sm:inline" aria-hidden="true">&middot;</span>
            <span className="whitespace-nowrap">Turnkey Builders</span>
          </p>
        </div>

        {/* Bottom Architectural Scale Bar & Skip Action */}
        <div
          data-intro-chrome
          style={{ opacity: 0 }}
          className="pointer-events-auto relative z-10 flex items-center justify-between gap-4 border-t border-sand-border/70 pt-3 sm:gap-6 sm:pt-4"
        >
          <div className="flex flex-1 items-center gap-3 sm:gap-4">
            <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.2em] text-stone-500 sm:tracking-[0.22em]">
              Practice Elevation
            </span>
            <div className="h-px max-w-[220px] flex-1 overflow-hidden bg-sand-border">
              <div
                data-intro-progress
                style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
                className="h-full w-full bg-brand-700"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={dismissNow}
            className="-mr-2 inline-flex min-h-[40px] shrink-0 items-center px-2.5 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-stone-600 transition-colors hover:text-stone-950 sm:text-[10px] sm:tracking-[0.24em]"
          >
            Skip &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}
