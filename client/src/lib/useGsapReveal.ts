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
            y: 24,
            opacity: 0,
            duration: 0.75,
            stagger: 0.1,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }

        const revealItems = gsap.utils.toArray<HTMLElement>(selector, scope);
        for (const el of revealItems) {
          gsap.from(el, {
            y: 26,
            opacity: 0,
            duration: 0.7,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          });
        }
      }, scope);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [scopeRef, selector]);
}
