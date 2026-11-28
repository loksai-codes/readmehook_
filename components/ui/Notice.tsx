import Link from 'next/link';

/** Friendly error/empty state for card and stats pages (FR-2.6). */
export function Notice({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-white/10 bg-panel/85 p-6 backdrop-blur">
        <p className="font-mono text-xs text-rose-300">error</p>
        <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-zinc-50">{title}</h1>
        <p className="mt-2 text-zinc-400">{body}</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-sm text-sm text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none"
        >
          Try another repo
        </Link>
      </div>
    </div>
  );
}
