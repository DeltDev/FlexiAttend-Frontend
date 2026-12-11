import { animate, stagger } from 'animejs';

/**
 * Small entrance helpers around anime.js. Motion is decoration: it is
 * skipped when the OS asks for reduced motion, and never changes layout
 * or blocks a click.
 */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const disabled = () => prefersReducedMotion() || import.meta.env.MODE === 'test';

export interface RevealOptions {
  delay?: number;
  distance?: number;
  stagger?: number;
  duration?: number;
}

/** Fade and lift a group of elements, one after another. */
export function reveal(
  targets: string | Element | Element[] | null,
  { delay = 0, distance = 18, stagger: step = 60, duration = 620 }: RevealOptions = {},
) {
  if (!targets || disabled()) return;
  try {
    animate(targets, {
      opacity: [0, 1],
      translateY: [distance, 0],
      duration,
      delay: stagger(step, { start: delay }),
      ease: 'outExpo',
    });
  } catch {
    // Animation is optional; a failure must not break the page.
  }
}

/** Pop a single element into view (scale + fade). */
export function popIn(targets: string | Element | Element[] | null, delay = 0) {
  if (!targets || disabled()) return;
  try {
    animate(targets, {
      opacity: [0, 1],
      scale: [0.94, 1],
      duration: 700,
      delay,
      ease: 'outCubic',
    });
  } catch {
    // See reveal().
  }
}
