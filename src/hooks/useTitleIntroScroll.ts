import { useEffect } from 'react';

const DELAY_MS = 1200;
const DURATION_MS = 4500;
// In screen heights: just after the title is whole again, while it is still pinned
const TARGET_SCREENS = 1.9;
const INTERRUPT_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

// Scrolls through the title animation each time the page opens, until the visitor takes over
export function useTitleIntroScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let timer = 0;
    let frame = 0;

    const stop = () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      INTERRUPT_EVENTS.forEach((name) => window.removeEventListener(name, stop));
    };

    const play = () => {
      // Already scrolled, for example after a reload further down the page
      if (window.scrollY > 0) {
        stop();

        return;
      }

      const target = window.innerHeight * TARGET_SCREENS;
      let startTime: number | null = null;
      let expected = 0;

      const step = (time: number) => {
        // The position changed by other means, for example by dragging the scrollbar
        if (Math.abs(window.scrollY - expected) > 4) {
          stop();

          return;
        }

        startTime ??= time;

        const elapsed = Math.min(1, (time - startTime) / DURATION_MS);
        const eased = (1 - Math.cos(Math.PI * elapsed)) / 2;

        window.scrollTo(0, target * eased);
        expected = window.scrollY;

        if (elapsed < 1) {
          frame = requestAnimationFrame(step);
        } else {
          stop();
        }
      };

      frame = requestAnimationFrame(step);
    };

    INTERRUPT_EVENTS.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    timer = window.setTimeout(play, DELAY_MS);

    return stop;
  }, []);
}
