'use client';

import { AnimatePresence, m } from 'motion/react';
import Link from 'next/link';
import { useEffect, useId, useState, useSyncExternalStore, type ReactNode } from 'react';
import { CopyButton } from '@/components/ui/CopyButton';
import { cardPath, cardUrl, discordPrompt } from '@/lib/advice/share';

const noop = () => () => {};

/** The page's own origin, so share links are right on every deploy without extra config. */
function useOrigin(fallback: string): string {
  return useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => fallback,
  );
}

/**
 * FR-1.3 / FR-9.2: shown to the creator right after generating a card (`?created=1`). Share link,
 * Discord prompt with `?ref=discord`, and the way to the stats page. The `created` flag is dropped
 * from the address bar so a copied URL or a refresh is an ordinary visit. Compact and collapsible;
 * `stats` is a server-streamed slot (views vs copies).
 */
export function SharePanel({
  owner,
  repo,
  siteUrl,
  stats,
}: {
  owner: string;
  repo: string;
  siteUrl: string;
  stats?: ReactNode;
}) {
  const origin = useOrigin(siteUrl);
  const link = cardUrl(origin, owner, repo);
  const prompt = discordPrompt(origin, owner, repo);
  const [open, setOpen] = useState(true);
  const bodyId = useId();

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has('created')) {
      url.searchParams.delete('created');
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    }
  }, []);

  return (
    <section aria-labelledby="share-title" className="mx-auto w-full max-w-4xl px-4 pt-6 sm:px-6 sm:pt-10">
      <div className="rounded-2xl border border-accent/25 bg-panel/85 shadow-[0_0_40px_-20px_rgb(0_229_143/0.6)] backdrop-blur">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
          <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <h2 id="share-title" className="text-sm font-semibold text-zinc-100">
            Your card is ready
          </h2>
          <p className="hidden truncate text-xs text-zinc-400 sm:block">Only you see this · your view isn&apos;t counted</p>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((o) => !o)}
            className="ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
          >
            {open ? 'Hide' : 'Show'}
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className={`h-3 w-3 fill-current transition-transform ${open ? 'rotate-180' : ''}`}
            >
              <path d="M12.78 5.22a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L3.22 6.28a.75.75 0 0 1 1.06-1.06L8 8.94l3.72-3.72a.75.75 0 0 1 1.06 0Z" />
            </svg>
          </button>
        </div>

        <div className="flex min-w-0 items-center gap-2 border-t border-white/[0.06] px-4 py-2.5 sm:px-5">
          <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[13px] whitespace-nowrap text-zinc-200">{link}</code>
          <CopyButton text={link} label="Copy link" />
        </div>

        <AnimatePresence initial={false}>
          {open ? (
            <m.div
              id={bodyId}
              key="body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className="grid gap-4 border-t border-white/[0.06] p-4 sm:p-5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-xs text-zinc-400">discord message · ?ref=discord</p>
                    <CopyButton text={prompt} label="Copy message" />
                  </div>
                  <p className="mt-2 rounded-lg border border-white/[0.07] bg-black/40 px-3 py-2.5 text-sm leading-relaxed text-zinc-300">
                    {prompt}
                  </p>
                </div>
                <div className="min-w-0 rounded-lg border border-white/[0.07] bg-black/30 p-3">
                  {stats}
                  <Link
                    href={`${cardPath(owner, repo)}/stats`}
                    className="mt-3 inline-flex items-center gap-1 rounded-sm text-sm text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
                  >
                    README audit and stats →
                  </Link>
                </div>
              </div>
            </m.div>
          ) : null}
        </AnimatePresence>
      </div>
    </section>
  );
}
