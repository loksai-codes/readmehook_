import { VARIANT_STYLE } from '@/components/ui/variantStyle';
import { HERO_LAYOUTS } from '@/lib/flagsmith/variants';
import { readRepoCounters } from '@/lib/telemetry/counters';

/**
 * Owner panel chart: views vs clone copies per variant for this repo, from the existing live
 * counters (read-only). The counters are totals, not a time series, so this is a per-arm micro
 * chart rather than a sparkline over time. Streams in on its own; never blocks the card.
 */
export async function OwnerStats({ repoSlug }: { repoSlug: string }) {
  const counters = await readRepoCounters(repoSlug);
  if (!counters) return <p className="font-mono text-xs text-zinc-400">Live counters unavailable</p>;

  const rows = HERO_LAYOUTS.map((v) => ({ variant: v, ...counters[v] })).filter(
    (r) => r.views > 0 || r.variant !== 'demo_gif_first',
  );
  const views = rows.reduce((s, r) => s + r.views, 0);
  const clones = rows.reduce((s, r) => s + r.clones, 0);
  const max = Math.max(1, ...rows.map((r) => r.views));

  return (
    <div>
      <p className="font-mono text-xs text-zinc-400">
        <span className="text-zinc-100 tabular-nums">{views}</span> views ·{' '}
        <span className="text-accent tabular-nums">{clones}</span> copies
      </p>
      <ul className="mt-3 space-y-2" aria-label="Views and clone copies per variant">
        {rows.map((r) => {
          const s = VARIANT_STYLE[r.variant];
          return (
            <li key={r.variant} className="grid grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-2">
              <span className={`font-mono text-[11px] font-medium ${s.text}`}>{s.letter}</span>
              <span className="relative block h-2.5 overflow-hidden rounded-full bg-white/[0.05]" aria-hidden="true">
                <span
                  className="absolute inset-y-0 left-0 rounded-full bg-zinc-600"
                  style={{ width: `${(r.views / max) * 100}%` }}
                />
                <span
                  className={`absolute inset-y-0 left-0 rounded-full ${s.fill}`}
                  style={{ width: `${(r.clones / max) * 100}%` }}
                />
              </span>
              <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                {r.clones}/{r.views}
                <span className="sr-only">
                  {' '}
                  copies of {r.views} views for variant {s.letter}, {s.name}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 flex items-center gap-3 font-mono text-[10px] text-zinc-400" aria-hidden="true">
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-zinc-600" />
          views
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-1.5 w-3 rounded-full bg-accent" />
          copies
        </span>
      </p>
    </div>
  );
}
