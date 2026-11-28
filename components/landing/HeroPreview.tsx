'use client';

import { AnimatePresence, m } from 'motion/react';
import { useEffect, useState } from 'react';
import { useReducedMotionSafe } from '@/components/ui/useReducedMotionSafe';
import { VariantPill } from '@/components/ui/variantStyle';
import type { HeroLayout } from '@/lib/flagsmith/variants';

const FLIP_MS = 3000;
const ARMS: HeroLayout[] = ['architecture_first', 'quickstart_first'];

/**
 * Landing illustration: a ReadmeHook card for a made-up repo, flipping between hero A and B every
 * 3 s. Everything here is sample data and the frame says so. Autoplay stops on hover/focus, on the
 * pause button, on picking a variant, and never starts for prefers-reduced-motion (WCAG 2.2.2).
 * Fixed height, so flipping never moves the page.
 */
export function HeroPreview() {
  const reduce = useReducedMotionSafe();
  const [arm, setArm] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [copies, setCopies] = useState(1284);
  const [bump, setBump] = useState(0);

  const playing = !reduce && !paused && !hovering;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setArm((a) => (a + 1) % ARMS.length), FLIP_MS);
    return () => clearInterval(t);
  }, [playing]);

  // Sample counter: ticks up at a human-ish, irregular pace.
  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      t = setTimeout(
        () => {
          setCopies((c) => c + 1 + Math.floor(Math.random() * 2));
          setBump((b) => b + 1);
          tick();
        },
        1400 + Math.random() * 2200,
      );
    };
    tick();
    return () => clearTimeout(t);
  }, [reduce]);

  const variant = ARMS[arm]!;

  return (
    <div
      className="relative mx-auto w-full max-w-[30rem]"
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
    >
      {/* Halo behind the card */}
      <div
        aria-hidden="true"
        className="absolute -inset-8 -z-10 rounded-[2.5rem] bg-[radial-gradient(60%_50%_at_50%_40%,rgb(0_229_143/0.16),transparent_70%)] blur-2xl"
      />
      <figure
        aria-label="Example ReadmeHook card with sample data, alternating between hero variant A and B"
        className="rh-edge rounded-2xl bg-panel/90 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.9)] backdrop-blur"
      >
        {/* Browser-ish strip */}
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-2.5">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span className="min-w-0 flex-1 truncate rounded-md bg-black/40 px-2.5 py-1 text-center font-mono text-[11px] text-zinc-400">
            readmehook.vercel.app/r/ada/lumen
          </span>
          <span className="hidden font-mono text-[10px] text-zinc-400 sm:inline">sample data</span>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <span
              aria-hidden="true"
              className="h-5 w-5 rounded-full bg-[conic-gradient(from_200deg,#00E58F,#0ea5e9,#00E58F)] p-[1.5px]"
            >
              <span className="block h-full w-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#3f3f46,#18181b)]" />
            </span>
            ada
          </div>
          <p className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.03em] text-zinc-50">lumen</p>
          <p className="mt-1 text-sm text-zinc-400">A tiny static-site engine that builds in 40&nbsp;ms.</p>
          <div className="mt-3 flex gap-2 font-mono text-[11px] text-zinc-300">
            <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5">★ 4.8k</span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#dea584]" />
              Rust
            </span>
          </div>

          {/* Hero slot: fixed height, variants cross-fade inside it */}
          <div className="relative mt-4 h-[11.5rem] overflow-hidden rounded-xl border border-white/[0.07] bg-black/50">
            <div className="absolute top-2.5 right-2.5 z-10">
              <AnimatePresence mode="wait" initial={false}>
                <m.span
                  key={variant}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.2 }}
                  className="block"
                >
                  <VariantPill variant={variant} className="bg-ink/80 backdrop-blur" />
                </m.span>
              </AnimatePresence>
            </div>
            <AnimatePresence mode="popLayout" initial={false}>
              <m.div
                key={variant}
                initial={{ opacity: 0, filter: 'blur(6px)', scale: 0.98 }}
                animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
                exit={{ opacity: 0, filter: 'blur(6px)', scale: 1.02 }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                className="absolute inset-0"
              >
                {variant === 'architecture_first' ? <MiniDiagram /> : <MiniQuickstart />}
              </m.div>
            </AnimatePresence>
          </div>

          {/* Clone row + live counter */}
          <div className="mt-3 flex items-center gap-2">
            <div className="min-w-0 flex-1 truncate rounded-lg border border-white/[0.07] bg-black/50 px-3 py-2 font-mono text-[11px] text-zinc-300">
              <span className="text-accent">$</span> git clone github.com/ada/lumen
            </div>
            <div className="shrink-0 rounded-lg bg-accent px-3 py-2 text-[11px] font-semibold text-ink">Copy</div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3">
          <div className="flex items-center gap-1" role="group" aria-label="Show hero variant">
            {ARMS.map((a, i) => (
              <button
                key={a}
                type="button"
                aria-pressed={arm === i}
                onClick={() => {
                  setArm(i);
                  setPaused(true);
                }}
                className={`rounded-md px-2 py-1 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                  arm === i
                    ? i === 0
                      ? 'bg-accent/15 text-accent'
                      : 'bg-violet-b/20 text-violet-b-text'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {i === 0 ? 'A' : 'B'}
              </button>
            ))}
            {!reduce ? (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume auto-play' : 'Pause auto-play'}
                className="ml-1 grid h-6 w-6 place-items-center rounded-md text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3 fill-current">
                  {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zm5 0h3v11H9z" />}
                </svg>
              </button>
            ) : null}
          </div>
          <p className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
            <span aria-hidden="true" className="relative flex h-2 w-2">
              {!reduce ? (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              ) : null}
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span className="relative inline-block min-w-[4.5ch] text-right tabular-nums text-zinc-100">
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={bump}
                  initial={{ y: 8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -8, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="inline-block"
                >
                  {copies.toLocaleString('en-US')}
                </m.span>
              </AnimatePresence>
            </span>
            clone copies
          </p>
        </div>
      </figure>
    </div>
  );
}

/** Variant A: a four-box architecture sketch whose arrows draw in. */
function MiniDiagram() {
  const boxes = [
    { x: 14, label: 'cli' },
    { x: 118, label: 'parser' },
    { x: 222, label: 'render' },
    { x: 326, label: 'dist/' },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-3">
      <p className="mb-3 px-1 font-mono text-[10px] text-zinc-400">architecture</p>
      <svg viewBox="0 0 410 92" className="h-auto w-full" aria-hidden="true">
        {boxes.map((b, i) => (
          <g key={b.label}>
            <m.rect
              x={b.x}
              y={8}
              width={72}
              height={36}
              rx={8}
              fill={i === 2 ? 'rgb(0 229 143 / 0.12)' : '#121317'}
              stroke={i === 2 ? '#00E58F' : '#3f3f46'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * i, duration: 0.35 }}
            />
            <text
              x={b.x + 36}
              y={30}
              textAnchor="middle"
              className="fill-zinc-200 font-mono text-[12px]"
            >
              {b.label}
            </text>
            {i < boxes.length - 1 ? (
              <m.path
                d={`M${b.x + 74} 26 H${b.x + 102}`}
                stroke="#00E58F"
                strokeWidth={1.5}
                fill="none"
                markerEnd="url(#rh-arrow)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.25 + 0.15 * i, duration: 0.35 }}
              />
            ) : null}
          </g>
        ))}
        <m.path
          d="M50 46 V72 H362 V46"
          stroke="#52525b"
          strokeDasharray="3 4"
          fill="none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.4 }}
        />
        <text x={206} y={86} textAnchor="middle" className="fill-zinc-400 font-mono text-[10px]">
          watch → rebuild in 40 ms
        </text>
        <defs>
          <marker id="rh-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 8 4 0 8z" fill="#00E58F" />
          </marker>
        </defs>
      </svg>
    </div>
  );
}

/** Variant B: a quickstart terminal. */
function MiniQuickstart() {
  const lines = ['cargo install lumen', 'lumen new blog && cd blog', 'lumen serve'];
  return (
    <div className="flex h-full flex-col justify-center px-4 font-mono text-[12px]">
      <p className="mb-3 text-[10px] text-zinc-400">quickstart</p>
      <div className="space-y-1.5">
        {lines.map((l, i) => (
          <m.p
            key={l}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12 * i, duration: 0.3 }}
            className="text-zinc-200"
          >
            <span className="text-violet-b-text">$</span> {l}
          </m.p>
        ))}
        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-accent"
        >
          ✓ serving on http://localhost:4000
        </m.p>
      </div>
    </div>
  );
}
