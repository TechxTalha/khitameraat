import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { trackSiteEvent } from '../lib/analytics';
import { CONSULTATION_POPUP_STORAGE_KEY, ONE_HOUR_MS, isTimedTokenActive, setTimedToken } from '../lib/timedStorage';
import { FreeConsultationForm } from './FreeConsultationForm';

const SCROLL_TRIGGER_PX = 60;

/**
 * Quiet, low-contrast limestone architectural gable silhouette softly anchored in the
 * upper-right form corner without colliding lines or drafting clutter.
 */
function ConsultationArchitecturalBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 620"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 75% 65% at 88% 14%, rgba(0,0,0,0.85) 10%, rgba(0,0,0,0.28) 58%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 75% 65% at 88% 14%, rgba(0,0,0,0.85) 10%, rgba(0,0,0,0.28) 58%, transparent 100%)',
        }}
      >
        <path
          d="M325 255 V105 L465 36 L605 105 V255 Z"
          fill="#EFEAE0"
          stroke="#E5DFD2"
          strokeWidth="1"
        />
        <g stroke="#E7E1D4" strokeWidth="1">
          <path d="M355 255 V118 L465 62 L575 118 V255" />
          <line x1="392" y1="118" x2="392" y2="255" />
          <line x1="428" y1="118" x2="428" y2="255" />
          <line x1="502" y1="118" x2="502" y2="255" />
          <line x1="538" y1="118" x2="538" y2="255" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Architectural & civil-engineering Free Consultation modal triggered on first downward
 * scroll on Home when no recent 1-hour consultation token is active.
 */
export function HomeConsultationPopup() {
  const [open, setOpen] = useState(false);

  const hasTriggeredThisVisitRef = useRef(false);
  const wasSubmittedRef = useRef(false);

  const closePopup = useCallback(() => {
    setTimedToken(CONSULTATION_POPUP_STORAGE_KEY, ONE_HOUR_MS);
    if (!wasSubmittedRef.current) {
      trackSiteEvent('POPUP_DISMISSED', { targetLabel: 'Home Consultation Popup' });
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (hasTriggeredThisVisitRef.current) return;
    if (isTimedTokenActive(CONSULTATION_POPUP_STORAGE_KEY)) {
      hasTriggeredThisVisitRef.current = true;
      return;
    }

    let scrollArmReady = false;
    const armTimer = window.setTimeout(() => {
      scrollArmReady = true;
    }, 280);

    const tryTrigger = () => {
      if (!scrollArmReady || hasTriggeredThisVisitRef.current) return;
      if (document.documentElement.classList.contains('intro-pending')) return;
      if (isTimedTokenActive(CONSULTATION_POPUP_STORAGE_KEY)) {
        hasTriggeredThisVisitRef.current = true;
        return;
      }
      if (window.scrollY >= SCROLL_TRIGGER_PX) {
        hasTriggeredThisVisitRef.current = true;
        setTimedToken(CONSULTATION_POPUP_STORAGE_KEY, ONE_HOUR_MS);
        setOpen(true);
        trackSiteEvent('POPUP_SHOWN', { targetLabel: 'Home Consultation Popup' });
      }
    };

    window.addEventListener('scroll', tryTrigger, { passive: true });
    return () => {
      window.clearTimeout(armTimer);
      window.removeEventListener('scroll', tryTrigger);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePopup();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closePopup]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="free-consultation-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/65 p-3 backdrop-blur-xs sm:p-6"
      onClick={closePopup}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-review-fade relative flex max-h-[92dvh] w-full max-w-[940px] flex-col overflow-y-auto border border-sand-border bg-brand-50 shadow-[0_36px_90px_-20px_rgba(24,32,25,0.52)] md:flex-row"
      >
        <button
          type="button"
          onClick={closePopup}
          aria-label="Close free consultation popup"
          className="absolute top-3.5 right-3.5 z-30 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-none border border-sand-border bg-white text-stone-600 transition-colors hover:border-brand-700 hover:bg-brand-950 hover:text-white sm:top-5 sm:right-5"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Calm Travertine Gallery Mat & Signature Pitched-Gable Consultation Brief Portal */}
        <div className="flex w-full shrink-0 items-center justify-center border-b border-sand-border bg-travertine px-5 py-5 sm:px-7 sm:py-6 md:w-[40%] md:border-r md:border-b-0 lg:w-[42%] lg:px-8 lg:py-8">
          <div className="w-full max-w-[235px] sm:max-w-[280px] md:max-w-[350px]">
            <div className="drop-shadow-[0_20px_34px_rgba(24,32,25,0.14)]">
              <div className="clip-gable-portal relative aspect-[16/11] w-full overflow-hidden bg-brand-950 sm:aspect-[4/3] md:aspect-[3/4]">
                <img
                  src="/images/consultation-brief.webp"
                  alt="Forest-olive architectural consultation brief folio with specification sheets, CAD floor plan, and brass drafting pen on travertine desk"
                  className="h-full w-full object-cover object-[50%_72%] md:object-center"
                />

                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <polygon
                    points="1.8,11.2 50,1.8 98.2,11.2 98.2,98.2 1.8,98.2"
                    fill="none"
                    stroke="#FAF8F3"
                    strokeOpacity="0.58"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Right Highlighted Free Consultation Form */}
        <div className="relative flex flex-1 flex-col justify-center overflow-x-clip bg-brand-50 p-5 sm:p-8 md:w-[60%] md:p-7 lg:w-[58%] lg:px-11 lg:py-9">
          <ConsultationArchitecturalBackdrop />
          <FreeConsultationForm
            variant="popup"
            active={open}
            headingId="free-consultation-title"
            onDismiss={closePopup}
            onSubmitted={() => {
              wasSubmittedRef.current = true;
            }}
          />
        </div>
      </div>
    </div>
  );
}
