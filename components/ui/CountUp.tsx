'use client';

import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export type CountFormat = 'compact' | 'percent' | 'signedPercent';

function fmt(v: number, format: CountFormat): string {
  if (format === 'compact') return compact.format(Math.round(v));
  const pct = Math.round(v * 1000) / 10;
  return `${format === 'signedPercent' && pct > 0 ? '+' : ''}${pct}%`;
}

/**
 * Counts up to `value` once in view. The server renders the final number (no-JS and screen readers
 * get it), and an invisible copy of the final string reserves the width, so nothing shifts.
 * `percent` values are 0..1.
 */
export function CountUp({ value, label, format = 'compact' }: { value: number; label: string; format?: CountFormat }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const final = fmt(value, format);

  useEffect(() => {
    if (!inView || reduce || value === 0 || (format === 'compact' && value < 10)) return;
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: setShown,
    });
    return () => controls.stop();
  }, [inView, reduce, value, format]);

  return (
    <span ref={ref} className="inline-grid tabular-nums">
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {final}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1 text-right">
        {fmt(shown, format)}
      </span>
      <span className="sr-only">
        {final} {label}
      </span>
    </span>
  );
}
