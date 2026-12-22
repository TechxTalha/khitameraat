import gsap from 'gsap';
import { useEffect, useRef } from 'react';

interface ExploreBlueprintSceneProps {
  activeIndex: number;
  label: string;
}

/** Architectural vector elevation/plan compositions mapped 1:1 to each Explore directory chapter. */
export function ExploreBlueprintScene({ activeIndex, label }: ExploreBlueprintSceneProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const strokes = gsap.utils.toArray<SVGElement>('[data-draw]', svg);
      for (const el of strokes) {
        if (el instanceof SVGGeometryElement) {
          const len = el.getTotalLength();
          gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
        }
      }

      gsap.to(strokes, {
        strokeDashoffset: 0,
        duration: 0.72,
        stagger: 0.032,
        ease: 'power2.out',
      });
    }, svg);

    return () => ctx.revert();
  }, [activeIndex]);

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg
        ref={svgRef}
        key={activeIndex}
        viewBox="0 0 460 340"
        fill="none"
        role="img"
        aria-label={`${label} architectural drawing`}
        className="w-full max-w-[440px]"
      >
        {/* Subtle registration crosshairs in empty corners */}
        <g className="stroke-white/15" strokeWidth="1">
          <path d="M18 30 H34 M26 22 V38" />
          <path d="M426 30 H442 M434 22 V38" />
          <path d="M18 310 H34 M26 302 V318" />
          <path d="M426 310 H442 M434 302 V318" />
        </g>

        {/* I. Home Atelier — 1-Kanal Modern Gabled Residence Elevation */}
        {activeIndex === 0 && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path data-draw d="M45 270 H415" className="stroke-stone-500/70" strokeWidth="1.2" />
            <path
              data-draw
              d="M150 270 V148 L245 86 L340 148 V270"
              className="stroke-brand-400"
              strokeWidth="1.5"
            />
            <path data-draw d="M135 156 L245 86 L355 156" className="stroke-brand-300" strokeWidth="1.2" />
            <path data-draw d="M84 202 H225 V215 H84 Z" className="stroke-stone-200/85" strokeWidth="1.25" />
            <path data-draw d="M104 215 V270 M134 215 V270" className="stroke-stone-300/75" strokeWidth="1.25" />
            <path data-draw d="M150 182 H368" className="stroke-stone-300/80" strokeWidth="1.15" />
            <path data-draw d="M265 182 V270 M292 182 V270 M318 182 V270" className="stroke-brand-400/70" strokeWidth="1.1" />
            <path data-draw d="M62 270 V236 H74 V270 M386 270 V236 H398 V270" className="stroke-stone-400/65" strokeWidth="1.15" />
            <path data-draw d="M96 286 H214" className="stroke-brand-400/55" strokeWidth="1.1" />
          </g>
        )}

        {/* II. Services & Craft — Structural RCC Bay, Plinth & Roof Truss Section */}
        {activeIndex === 1 && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path data-draw d="M60 274 H400 M74 286 H386" className="stroke-stone-400/75" strokeWidth="1.2" />
            <path data-draw d="M95 274 V112 M185 274 V112 M275 274 V112 M365 274 V112" className="stroke-stone-200/85" strokeWidth="1.35" />
            <path data-draw d="M84 222 H376 M84 168 H376 M84 112 H376" className="stroke-brand-400" strokeWidth="1.35" />
            <path data-draw d="M95 112 L230 64 L365 112" className="stroke-brand-300" strokeWidth="1.5" />
            <path data-draw d="M140 112 L185 80 L230 112 L275 80 L320 112 M230 64 V112" className="stroke-brand-400/75" strokeWidth="1.1" />
            <path data-draw d="M230 64 V36 M220 36 H402 V210" className="stroke-stone-400/60" strokeWidth="1.1" />
            <circle data-draw cx="402" cy="218" r="7" className="stroke-brand-400" strokeWidth="1.2" />
          </g>
        )}

        {/* III. Built Portfolio — Residence & Multi-Storey Commercial Plaza Skyline */}
        {activeIndex === 2 && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path data-draw d="M45 274 H415" className="stroke-stone-500/70" strokeWidth="1.2" />
            {/* Residence Wing */}
            <path data-draw d="M62 274 V188 L128 144 L194 188 V274" className="stroke-stone-200/85" strokeWidth="1.35" />
            <path data-draw d="M95 274 V212 H160 V274" className="stroke-stone-400/70" strokeWidth="1.15" />
            {/* Stepped Commercial Tower */}
            <path data-draw d="M222 274 V82 H356 V128 H390 V274" className="stroke-brand-400" strokeWidth="1.5" />
            <path data-draw d="M250 82 L289 56 L328 82" className="stroke-brand-300" strokeWidth="1.3" />
            <path data-draw d="M214 226 H398 M214 178 H398 M214 128 H364" className="stroke-stone-300/75" strokeWidth="1.2" />
            <path data-draw d="M256 82 V274 M289 82 V274 M322 82 V274" className="stroke-brand-400/65" strokeWidth="1.1" />
          </g>
        )}

        {/* IV. Practice & Leadership — Precision Drafting Compass & Proportions */}
        {activeIndex === 3 && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <circle data-draw cx="230" cy="176" r="106" className="stroke-stone-500/55" strokeWidth="1.15" />
            <circle data-draw cx="230" cy="176" r="70" className="stroke-brand-400/50" strokeWidth="1.1" />
            <path data-draw d="M100 176 H360 M230 48 V304" className="stroke-stone-500/45" strokeWidth="1" />
            <path data-draw d="M142 252 L230 82 L318 252 Z" className="stroke-stone-200/85" strokeWidth="1.35" />
            <path data-draw d="M186 226 L230 140 L274 226 Z" className="stroke-brand-400/75" strokeWidth="1.15" />
            <path data-draw d="M230 66 L180 278 M230 66 L280 278" className="stroke-brand-300" strokeWidth="1.5" />
            <circle data-draw cx="230" cy="66" r="7" className="stroke-brand-300" strokeWidth="1.35" />
          </g>
        )}

        {/* V. Client Stories — Courtyard Colonnade Arches & Veranda Pergola */}
        {activeIndex === 4 && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path data-draw d="M52 272 H408" className="stroke-stone-500/70" strokeWidth="1.2" />
            <path data-draw d="M78 122 H382" className="stroke-stone-200/85" strokeWidth="1.35" />
            <path
              data-draw
              d="M96 272 V184 A44 44 0 0 1 184 184 V272"
              className="stroke-brand-400"
              strokeWidth="1.45"
            />
            <path
              data-draw
              d="M186 272 V184 A44 44 0 0 1 274 184 V272"
              className="stroke-brand-300"
              strokeWidth="1.45"
            />
            <path
              data-draw
              d="M276 272 V184 A44 44 0 0 1 364 184 V272"
              className="stroke-brand-400"
              strokeWidth="1.45"
            />
            <path data-draw d="M120 110 V132 M164 110 V132 M208 110 V132 M252 110 V132 M296 110 V132 M340 110 V132" className="stroke-stone-400/70" strokeWidth="1.15" />
            <path data-draw d="M118 288 H342" className="stroke-brand-400/60" strokeWidth="1.1" />
          </g>
        )}

        {/* VI. Commission a Build — Surveyed Plot Plan & Entry Axis */}
        {activeIndex === 5 && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <path data-draw d="M58 292 H402" className="stroke-stone-400/75" strokeWidth="1.25" />
            <rect data-draw x="92" y="76" width="276" height="194" className="stroke-stone-200/85" strokeWidth="1.35" />
            <rect data-draw x="136" y="108" width="188" height="114" className="stroke-brand-400" strokeWidth="1.45" />
            <path data-draw d="M230 308 V166 M218 178 L230 166 L242 178" className="stroke-brand-300" strokeWidth="1.5" />
            <path data-draw d="M92 173 H136 M324 173 H368 M230 76 V108" className="stroke-stone-400/65" strokeWidth="1.1" />
            <circle data-draw cx="92" cy="76" r="4.5" className="stroke-brand-400" strokeWidth="1.25" />
            <circle data-draw cx="368" cy="76" r="4.5" className="stroke-brand-400" strokeWidth="1.25" />
            <circle data-draw cx="92" cy="270" r="4.5" className="stroke-brand-400" strokeWidth="1.25" />
            <circle data-draw cx="368" cy="270" r="4.5" className="stroke-brand-400" strokeWidth="1.25" />
          </g>
        )}
      </svg>

      {/* Clean single-line caption anchored cleanly beneath the architectural drawing */}
      <p className="mt-4 text-center text-[10.5px] font-semibold tracking-[0.24em] text-brand-400/90 uppercase">
        {label}
      </p>
    </div>
  );
}
