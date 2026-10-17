'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * The page's one GSAP layer. Everything is inside gsap.matchMedia(): with reduced motion nothing here runs, and the plain CSS already shows
 * the finished state (full connector, every node lit, all content visible).
 */
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add({ ok: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 1024px)' }, (ctx) => {
      if (!ctx.conditions?.ok) return;
      const wide = !!ctx.conditions.wide;

      // intro: hero lines settle, the ledger rule draws under the headline
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      intro
        .from('[data-intro]', { y: 22, opacity: 0, duration: 0.7, stagger: 0.08 })
        .from('[data-hero-rule]', { scaleX: 0, transformOrigin: '0 50%', duration: 0.9, ease: 'power2.inOut' }, 0.2)
        .from('[data-hero-shot]', { y: 30, opacity: 0, duration: 0.9 }, 0.15)
        .from('[data-tick]', { scale: 0, opacity: 0, duration: 0.4, stagger: 0.12, ease: 'back.out(2)' }, 0.7);

      // folio rules draw as each section header arrives
      gsap.utils.toArray<HTMLElement>('[data-rule]').forEach((el) => {
        gsap.fromTo(el, { '--p': 0 }, { '--p': 1, duration: 1, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
      });

      // the connector: scrubbed from opportunity through order, stock, invoice and payment to the ledger
      const rail = document.querySelector<HTMLElement>('[data-rail]');
      if (rail) {
        const steps = [...rail.querySelectorAll<HTMLElement>('[data-node]')];
        const tl = gsap.timeline({ scrollTrigger: { trigger: rail, start: wide ? 'top 78%' : 'top 72%', end: wide ? 'bottom 62%' : 'bottom 58%', scrub: 0.5 } });
        steps.forEach((node, i) => {
          const marker = node.querySelector('[data-marker]');
          const body = node.querySelector('[data-body]');
          const seg = node.querySelector('[data-seg]');
          tl.fromTo(marker, { scale: 0.8, backgroundColor: '#0f1a17', color: '#7ad9a8' }, { scale: 1, backgroundColor: '#7ad9a8', color: '#0b1a14', duration: 0.12, ease: 'none' }, i)
            .fromTo(body, { opacity: 0.35 }, { opacity: 1, duration: 0.25, ease: 'none' }, i);
          if (seg) tl.fromTo(seg, wide ? { scaleX: 0 } : { scaleY: 0 }, wide ? { scaleX: 1, duration: 0.88, ease: 'none' } : { scaleY: 1, duration: 0.88, ease: 'none' }, i + 0.12);
        });
      }

      // module tiles and cards settle in as they arrive
      gsap.set('[data-pop]', { opacity: 0, y: 26 });
      ScrollTrigger.batch('[data-pop]', {
        start: 'top 90%',
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }),
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      mm.revert();
    };
  }, []);
  return null;
}
