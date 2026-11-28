'use client';

import { useEffect, useRef } from 'react';

/**
 * Site-wide backdrop: a slowly drifting grid (CSS, transform-only) and a soft radial glow that
 * follows the pointer. Fixed and behind everything, so it never shifts layout. The glow stays put
 * for touch devices and for prefers-reduced-motion.
 */
export function Backdrop() {
  const glow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = glow.current;
    if (!el) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)');
    if (still.matches) return;

    let frame = 0;
    let x = window.innerWidth / 2;
    let y = 0;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        });
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div aria-hidden="true" className="rh-grid" />
      <div aria-hidden="true" ref={glow} className="rh-glow" />
    </>
  );
}
