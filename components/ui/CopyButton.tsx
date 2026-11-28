'use client';

import { AnimatePresence, m } from 'motion/react';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for non-secure contexts / older browsers.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

const SPARK_COLORS = ['#00E58F', '#6ff5bf', '#ffffff', '#00E58F', '#a7f3d0'];
const noop = () => () => {};

/** Ten little squares flung out from the button centre. CSS-driven; hidden for reduced motion. */
function Burst({ seed }: { seed: number }) {
  const sparks = Array.from({ length: 10 }, (_, i) => {
    const angle = (i / 10) * Math.PI * 2 + (seed % 7) * 0.3;
    const dist = 26 + ((i * 37 + seed) % 18);
    return {
      '--x': `${Math.cos(angle) * dist}px`,
      '--y': `${Math.sin(angle) * dist}px`,
      '--r': `${(i % 2 ? 1 : -1) * (90 + i * 25)}deg`,
      background: SPARK_COLORS[i % SPARK_COLORS.length],
    } as CSSProperties;
  });
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0">
      {sparks.map((style, i) => (
        <span key={i} className="rh-spark" style={style} />
      ))}
    </span>
  );
}

/**
 * Keyboard-reachable copy button with aria-live feedback (NFR-5). Telemetry:
 * components/telemetry/CopyCommandButton. `celebrate` adds a confetti-lite burst and a toast.
 */
export function CopyButton({
  text,
  label = 'Copy',
  className = '',
  celebrate = false,
  onCopied,
}: {
  text: string;
  label?: string;
  className?: string;
  celebrate?: boolean;
  /** Called after a successful copy (telemetry hooks in here). */
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function onClick() {
    if (!(await writeClipboard(text))) return;
    setCopied(true);
    if (celebrate) setBurst((b) => b + 1);
    onCopied?.();
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  }

  return (
    <>
      <button
        type="button"
        onClick={onClick}
        className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
          copied
            ? 'border-accent/50 bg-accent/15 text-accent'
            : 'border-white/10 bg-white/[0.06] text-zinc-100 hover:border-accent/40 hover:bg-white/[0.1]'
        } ${className}`}
      >
        {celebrate && burst > 0 ? <Burst key={burst} seed={burst} /> : null}
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current">
          {copied ? (
            <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
          ) : (
            <path d="M0 6.75C0 5.78.78 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25ZM5 1.75C5 .78 5.78 0 6.75 0h7.5C15.22 0 16 .78 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z" />
          )}
        </svg>
        <span>{copied ? 'Copied' : label}</span>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Copied to clipboard' : ''}
        </span>
      </button>
      {celebrate && mounted
        ? createPortal(
            <AnimatePresence>
              {copied ? (
                <m.div
                  key="toast"
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.22 }}
                  className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
                >
                  <div className="flex items-center gap-2 rounded-full border border-accent/40 bg-ink/90 px-4 py-2 font-mono text-sm text-zinc-100 shadow-[0_0_30px_-6px_rgb(0_229_143/0.6)] backdrop-blur">
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-ink">
                      <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current">
                        <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
                      </svg>
                    </span>
                    Copied! Paste it in your terminal
                  </div>
                </m.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
