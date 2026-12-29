import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface CharterPillar {
  id: 'vision' | 'mission' | 'goal';
  prefix: string;
  heading: string;
  statementLead: string;
  statementAccent: string;
}

const CHARTER_PILLARS: readonly CharterPillar[] = [
  {
    id: 'vision',
    prefix: 'Our',
    heading: 'Vision',
    statementLead:
      'To shape a better Pakistan through thoughtful development, responsible construction, and ',
    statementAccent: 'spaces that inspire future generations.',
  },
  {
    id: 'mission',
    prefix: 'Our',
    heading: 'Mission',
    statementLead:
      'Bringing transparency, innovation, and technical excellence—making quality construction accessible ',
    statementAccent: 'for people, communities, and our environment.',
  },
  {
    id: 'goal',
    prefix: 'Our',
    heading: 'Goal',
    statementLead:
      'Creating more than structures—building opportunities, stronger communities, sustainable development, ',
    statementAccent: 'and a legacy future generations can be proud of.',
  },
];

function CharterGeometricEmblem({ id }: { id: CharterPillar['id'] }) {
  return (
    <svg
      viewBox="0 0 200 116"
      fill="none"
      aria-hidden="true"
      className="h-28 w-44"
    >
      {/* Shared Calibrated Drafting Orbit Centered on Each Emblem */}
      <circle
        cx="100"
        cy="58"
        r="47"
        stroke="#4c9a45"
        strokeOpacity="0.22"
        strokeWidth="1"
        strokeDasharray="3 5"
        className="origin-[100px_58px] motion-safe:animate-[spin_56s_linear_infinite]"
      />

      {id === 'vision' && (
        <g>
          {/* Symmetrical Ascending Horizon, Perspective Gable & Zenith Sightline */}
          <path
            data-card-stroke
            d="M100 10 V94"
            stroke="#ffffff"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <path data-card-stroke d="M30 94 H170" stroke="#9f8252" strokeWidth="1.2" />
          <path
            data-card-stroke
            d="M46 56 A56 56 0 0 1 154 56"
            stroke="#9f8252"
            strokeOpacity="0.8"
            strokeWidth="1.15"
          />
          <path
            data-card-stroke
            d="M42 94 L100 38 L158 94"
            stroke="#eaf3df"
            strokeOpacity="0.78"
            strokeWidth="1.3"
          />
          <path
            data-card-stroke
            d="M66 94 L100 18 L134 94"
            stroke="#8ec93f"
            strokeWidth="1.65"
          />
          <circle data-card-node cx="100" cy="18" r="3.4" fill="#8ec93f" />
          <circle data-card-node cx="100" cy="56" r="2.8" fill="#add86c" />
        </g>
      )}

      {id === 'mission' && (
        <g>
          {/* Precision Geometric Module: Square, Inscribed Compass Circle & Load-Bearing Triad */}
          <path
            data-card-stroke
            d="M100 8 V108 M44 58 H156"
            stroke="#ffffff"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
          <path
            data-card-stroke
            d="M62 20 H138 V96 H62 Z"
            stroke="#eaf3df"
            strokeOpacity="0.78"
            strokeWidth="1.3"
          />
          <path
            data-card-stroke
            d="M72 58 A28 28 0 1 1 128 58 A28 28 0 1 1 72 58"
            stroke="#9f8252"
            strokeWidth="1.2"
          />
          <path
            data-card-stroke
            d="M52 96 L100 16 L148 96 Z"
            stroke="#8ec93f"
            strokeWidth="1.65"
          />
          <circle data-card-node cx="100" cy="16" r="3.4" fill="#8ec93f" />
          <circle data-card-node cx="100" cy="58" r="3.2" fill="#add86c" />
        </g>
      )}

      {id === 'goal' && (
        <g>
          {/* Monumental Triple Civic Arch Colonnade & Unifying Pediment Crown */}
          <path data-card-stroke d="M30 96 H170 M40 88 H160" stroke="#9f8252" strokeWidth="1.2" />
          <path
            data-card-stroke
            d="M50 88 V60 A13 13 0 0 1 76 60 V88"
            stroke="#eaf3df"
            strokeOpacity="0.78"
            strokeWidth="1.3"
          />
          <path
            data-card-stroke
            d="M84 88 V46 A16 16 0 0 1 116 46 V88"
            stroke="#8ec93f"
            strokeWidth="1.65"
          />
          <path
            data-card-stroke
            d="M124 88 V60 A13 13 0 0 1 150 60 V88"
            stroke="#eaf3df"
            strokeOpacity="0.78"
            strokeWidth="1.3"
          />
          <path
            data-card-stroke
            d="M42 36 L100 14 L158 36"
            stroke="#add86c"
            strokeWidth="1.35"
          />
          <circle data-card-node cx="100" cy="14" r="3.4" fill="#8ec93f" />
          <circle data-card-node cx="100" cy="36" r="2.8" fill="#9f8252" />
        </g>
      )}
    </svg>
  );
}

interface CardMotionControls {
  rotX: gsap.QuickToFunc;
  rotY: gsap.QuickToFunc;
  moveX: gsap.QuickToFunc;
  moveY: gsap.QuickToFunc;
  liftZ: gsap.QuickToFunc;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Symmetric 3-column animated dark architectural charter where cards move and rotate facing the cursor.
 */
export function CompanyCharterStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardElsRef = useRef<(HTMLElement | null)[]>([]);
  const spotElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const motionControlsRef = useRef<(CardMotionControls | null)[]>([]);
  const canTiltRef = useRef(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const resetCards = () => {
      motionControlsRef.current.forEach((ctrl, idx) => {
        if (ctrl) {
          ctrl.rotX(0);
          ctrl.rotY(0);
          ctrl.moveX(0);
          ctrl.moveY(0);
          ctrl.liftZ(0);
        }
        const spotEl = spotElsRef.current[idx];
        if (spotEl) {
          spotEl.style.opacity = '0';
        }
      });
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const syncMotionPreference = () => {
      canTiltRef.current = motionQuery.matches;
      if (!canTiltRef.current) {
        resetCards();
      }
    };
    syncMotionPreference();
    motionQuery.addEventListener('change', syncMotionPreference);

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const reveals = gsap.utils.toArray<HTMLElement>('[data-charter-reveal]', section);
        gsap.from(reveals, {
          y: 26,
          opacity: 0,
          duration: 0.75,
          stagger: 0.14,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 95%',
            once: true,
          },
        });

        motionControlsRef.current = cardElsRef.current.map((cardEl) => {
          if (!cardEl) return null;
          gsap.set(cardEl, { transformOrigin: 'center center' });
          return {
            rotX: gsap.quickTo(cardEl, 'rotateX', { duration: 0.35, ease: 'power2.out' }),
            rotY: gsap.quickTo(cardEl, 'rotateY', { duration: 0.35, ease: 'power2.out' }),
            moveX: gsap.quickTo(cardEl, 'x', { duration: 0.35, ease: 'power2.out' }),
            moveY: gsap.quickTo(cardEl, 'y', { duration: 0.35, ease: 'power2.out' }),
            liftZ: gsap.quickTo(cardEl, 'z', { duration: 0.35, ease: 'power2.out' }),
          };
        });

        const strokes = gsap.utils.toArray<SVGGeometryElement>('[data-card-stroke]', section);
        for (const el of strokes) {
          if (typeof el.getTotalLength === 'function') {
            const len = el.getTotalLength();
            gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
          }
        }
        gsap.to(strokes, {
          strokeDashoffset: 0,
          duration: 1.15,
          stagger: 0.045,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 95%',
            once: true,
          },
        });

        const nodes = gsap.utils.toArray<SVGElement>('[data-card-node]', section);
        gsap.fromTo(
          nodes,
          { scale: 0, opacity: 0, transformOrigin: 'center center' },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            delay: 0.35,
            ease: 'back.out(1.7)',
            scrollTrigger: {
              trigger: section,
              start: 'top 95%',
              once: true,
            },
          }
        );
      }, section);

      return () => {
        motionControlsRef.current = [];
        ctx.revert();
      };
    });

    const handleWindowPointerMove = (e: PointerEvent) => {
      if (!canTiltRef.current || e.pointerType === 'touch') return;

      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.bottom < -120 || sectionRect.top > window.innerHeight + 120) {
        return;
      }

      cardElsRef.current.forEach((cardEl, idx) => {
        const ctrl = motionControlsRef.current[idx];
        if (!cardEl || !ctrl) return;

        const rect = cardEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const rawX = (e.clientX - centerX) / Math.max(rect.width * 0.5, 1);
        const rawY = (e.clientY - centerY) / Math.max(rect.height * 0.5, 1);

        const isHovered =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;

        const dx = isHovered ? clamp(rawX, -1, 1) : clamp(rawX * 0.48, -1, 1);
        const dy = isHovered ? clamp(rawY, -1, 1) : clamp(rawY * 0.48, -1, 1);

        const maxYaw = isHovered ? 16 : 10;
        const maxPitch = isHovered ? 13 : 8;
        const maxMoveX = isHovered ? 14 : 8;
        const maxMoveY = isHovered ? 10 : 6;

        ctrl.rotY(dx * maxYaw);
        ctrl.rotX(-dy * maxPitch);
        ctrl.moveX(dx * maxMoveX);
        ctrl.moveY(dy * maxMoveY);
        ctrl.liftZ(isHovered ? 24 : 0);

        const spotEl = spotElsRef.current[idx];
        if (spotEl) {
          if (isHovered) {
            spotEl.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
            spotEl.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
            spotEl.style.opacity = '1';
          } else {
            spotEl.style.opacity = '0';
          }
        }
      });
    };

    const handleWindowScroll = () => {
      const sectionRect = section.getBoundingClientRect();
      if (sectionRect.bottom < -120 || sectionRect.top > window.innerHeight + 120) {
        resetCards();
      }
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    document.addEventListener('mouseleave', resetCards);

    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('scroll', handleWindowScroll);
      document.removeEventListener('mouseleave', resetCards);
      motionQuery.removeEventListener('change', syncMotionPreference);
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Company vision, mission, and goal"
      className="relative overflow-hidden border-y border-white/10 bg-brand-950 py-14 text-white sm:py-16 lg:py-20"
    >
      {/* Subtle Architectural Blueprint Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center justify-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-brand-400">
            <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
            Company Charter
            <span className="h-1.5 w-1.5 rotate-45 bg-brand-400" aria-hidden="true" />
          </p>
          <h2 className="mt-3 font-display text-3xl leading-[1.1] font-semibold tracking-tight text-white sm:text-[2.65rem]">
            Guided by Purpose,{' '}
            <span className="italic font-normal text-brand-300">Built for Generations.</span>
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto mt-6 h-px w-full max-w-sm bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
        </header>

        <div className="mt-10 grid gap-6 md:grid-cols-3 lg:gap-7">
          {CHARTER_PILLARS.map((item, idx) => (
            <div
              key={item.id}
              data-charter-reveal
              className="relative z-10 flex hover:z-20"
              style={{ perspective: '720px' }}
            >
              <article
                ref={(el) => {
                  cardElsRef.current[idx] = el;
                }}
                data-charter-card
                style={{ transformStyle: 'preserve-3d' }}
                className="group relative flex w-full flex-col items-center rounded-sm border border-white/12 bg-white/[0.025] px-6 py-8 text-center transition-[border-color,background-color,box-shadow] duration-300 hover:border-brand-400/55 hover:bg-white/[0.05] hover:shadow-[0_24px_48px_-18px_rgba(0,0,0,0.65)] sm:px-7 sm:py-9"
              >
                {/* Surface Effects Clipped Cleanly Without Flattening Preserve-3D */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm"
                >
                  {/* Soft Ambient Radial Glow Behind Geometric Emblem */}
                  <div className="absolute inset-x-0 top-0 h-44 bg-[radial-gradient(circle_at_50%_42%,rgba(142,201,63,0.08),transparent_70%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100" />

                  {/* Dynamic Cursor-Following Emerald Spotlight */}
                  <div
                    ref={(el) => {
                      spotElsRef.current[idx] = el;
                    }}
                    className="absolute inset-0 opacity-0 transition-opacity duration-300"
                    style={{
                      background:
                        'radial-gradient(280px circle at var(--spot-x, 50%) var(--spot-y, 35%), rgba(142, 201, 63, 0.14), rgba(142, 201, 63, 0.04) 45%, transparent 72%)',
                    }}
                  />

                  {/* Animated Emerald Top Highlight */}
                  <span className="absolute inset-x-0 top-0 h-[2px] origin-center scale-x-0 bg-brand-400 transition-transform duration-500 ease-out group-hover:scale-x-100" />
                </div>

                {/* Subtle Corner Drafting Marks */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3 h-2.5 w-2.5 border-t border-l border-white/20 transition-colors duration-300 group-hover:border-brand-400/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 h-2.5 w-2.5 border-t border-r border-white/20 transition-colors duration-300 group-hover:border-brand-400/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-white/20 transition-colors duration-300 group-hover:border-brand-400/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 bottom-3 h-2.5 w-2.5 border-r border-b border-white/20 transition-colors duration-300 group-hover:border-brand-400/70"
                />

                {/* Centered Geometric Architectural Figure Elevated in 3D Space */}
                <div
                  className="relative z-10 flex h-28 w-full items-center justify-center"
                  style={{ transform: 'translateZ(36px)' }}
                >
                  <CharterGeometricEmblem id={item.id} />
                </div>

                {/* Centered Pillar Heading */}
                <h3
                  className="relative z-10 mt-4 font-display text-[2rem] leading-none font-semibold tracking-tight text-white sm:text-[2.2rem]"
                  style={{ transform: 'translateZ(22px)' }}
                >
                  <span className="italic font-normal text-brand-300">{item.prefix}</span>{' '}
                  <span>{item.heading}</span>
                </h3>

                {/* Centered Architectural Diamond Rule */}
                <div
                  aria-hidden="true"
                  className="relative z-10 my-4 flex w-24 items-center justify-center gap-2.5"
                  style={{ transform: 'translateZ(14px)' }}
                >
                  <span className="h-px flex-1 bg-white/15" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-brand-400/85 transition-transform duration-500 group-hover:rotate-[225deg]" />
                  <span className="h-px flex-1 bg-white/15" />
                </div>

                {/* Elevated Main Statement Typography */}
                <p
                  className="relative z-10 font-display text-[1.32rem] leading-[1.42] font-medium tracking-[0.005em] text-brand-50 sm:text-[1.42rem]"
                  style={{ transform: 'translateZ(22px)' }}
                >
                  {item.statementLead}
                  <span className="italic font-semibold text-brand-300">
                    {item.statementAccent}
                  </span>
                </p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
