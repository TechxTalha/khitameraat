import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, type RefObject } from 'react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export function useGsapReveal(scopeRef: RefObject<HTMLElement | null>, selector = '[data-reveal]') {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        const heroItems = gsap.utils.toArray<HTMLElement>('[data-hero-stagger]', scope);
        if (heroItems.length > 0) {
          gsap.from(heroItems, {
            y: 30,
            opacity: 0,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }

        const revealItems = gsap.utils.toArray<HTMLElement>(selector, scope);
        for (const el of revealItems) {
          gsap.from(el, {
            y: 20,
            opacity: 0.15,
            duration: 0.75,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 97%',
              once: true,
            },
          });
        }

        const imageFrames = gsap.utils.toArray<HTMLElement>('[data-reveal-photo]', scope);
        for (const frame of imageFrames) {
          gsap.fromTo(
            frame,
            { scale: 1.06 },
            {
              scale: 1,
              duration: 1.1,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: frame,
                start: 'top 96%',
                once: true,
              },
            }
          );
        }
      }, scope);

      let refreshTimer = 0;
      const ro = new ResizeObserver(() => {
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
      });
      ro.observe(scope);

      return () => {
        window.clearTimeout(refreshTimer);
        ro.disconnect();
        ctx.revert();
      };
    });

    return () => mm.revert();
  }, [scopeRef, selector]);
}
