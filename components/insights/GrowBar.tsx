'use client';

import { m } from 'motion/react';

/** A bar that grows from the left the first time it scrolls into view. Width is a 0..1 fraction. */
export function GrowBar({ fraction, color, delay = 0 }: { fraction: number; color: string; delay?: number }) {
  return (
    <m.span
      aria-hidden="true"
      className="absolute inset-y-0 left-0 origin-left rounded-full"
      style={{ width: `${Math.max(0, Math.min(1, fraction)) * 100}%`, background: color, boxShadow: `0 0 18px -2px ${color}` }}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }}
    />
  );
}
