import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { Suspense } from 'react';
import {
  ArmTable,
  AssignmentSummary,
  bounceBars,
  intentBars,
  RateBars,
  SourceTable,
} from '@/components/insights/ExperimentViews';
import { ABSummary } from '@/components/insights/ABSummary';
import { SegmentDrawer } from '@/components/insights/SegmentDrawer';
import { VerdictPanel } from '@/components/insights/VerdictPanel';
import { armStats, formatRate, verdict } from '@/lib/advice/verdict';
import { flagsmithExperimentUrl, flagsmithSegmentsUrl } from '@/lib/flagsmith/links';
import { ADMIN_COOKIE, isAdminCookie } from '@/lib/identity/admin';
import { readInsightsCounters } from '@/lib/telemetry/counters';

export const metadata: Metadata = {
  title: 'Experiment insights · ReadmeHook',
  description: 'Live counters for the repo_hero_layout A/B test: quickstart first vs architecture first.',
};

/** FR-10: public dashboard of the live Redis counters. Flagsmith stays the source of truth (FR-10.4). */
export default function InsightsPage() {
  const resultsUrl = flagsmithExperimentUrl();
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pt-8 pb-12 sm:px-6 sm:pt-12">
      <header className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs text-accent">{'// readmehook experiment'}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em] text-balance text-zinc-50 sm:text-5xl">
            Hero layout: <span className="text-violet-b-text">quickstart</span> vs{' '}
            <span className="text-accent">architecture</span>
          </h1>
          <p className="mt-2 max-w-2xl text-base text-zinc-400">
            Does a copyable quickstart above the fold make more visitors copy the clone command or click through to
            GitHub than an architecture diagram does?
          </p>
        </div>
        <a
          href={resultsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rh-shimmer inline-flex shrink-0 items-center justify-center rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-ink shadow-[0_0_28px_-6px_rgb(0_229_143/0.7)] transition-colors hover:bg-accent-soft active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ink focus-visible:outline-none"
        >
          Results in Flagsmith
        </a>
      </header>
      <p className="mt-4 text-sm text-zinc-400">
        Flagsmith&apos;s results page is the source of truth. The numbers below are live counters from this site,
        unique visitors per metric, updated on every event
      </p>

      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard resultsUrl={resultsUrl} />
      </Suspense>
    </main>
  );
}

async function Dashboard({ resultsUrl }: { resultsUrl: string }) {
  await connection();
  const [counters, jar] = await Promise.all([readInsightsCounters(), cookies()]);
  const admin = await isAdminCookie(jar.get(ADMIN_COOKIE)?.value);

  if (!counters.available) {
    return (
      <p className="mt-10 rounded-2xl border border-white/[0.08] bg-panel/80 p-5 text-sm text-zinc-300">
        Live counters are unavailable right now. The Flagsmith results page still has the experiment data
      </p>
    );
  }

  const arms = armStats(counters.global);
  const v = verdict(arms);

  return (
    <>
      {counters.prefix ? (
        <p className="mt-4 font-mono text-xs text-amber-200/80" data-telemetry-prefix={counters.prefix}>
          Reading counters under prefix {counters.prefix}
        </p>
      ) : null}

      <section aria-labelledby="overview" className="mt-10">
        <h2 id="overview" className="sr-only">
          Overview
        </h2>
        <ABSummary counters={counters.global} verdict={v} />
      </section>

      <section aria-labelledby="assignment" className="mt-8 rounded-2xl border border-white/[0.08] bg-panel/80 p-5 backdrop-blur">
        <h2 id="assignment" className="font-mono text-xs text-accent">
          Where the variant came from
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          Recorded on the server for each visitor since this was added; earlier visits have no record
        </p>
        <div className="mt-3">
          <AssignmentSummary rows={arms.map((a) => ({ variant: a.variant, counts: counters.assignments[a.variant] }))} />
        </div>
      </section>

      <section aria-labelledby="verdict" className="mt-8 rounded-2xl border border-white/[0.08] bg-panel/80 p-5 backdrop-blur">
        <h2 id="verdict" className="font-mono text-xs text-accent">
          Where it stands
        </h2>
        <div className="mt-3">
          <VerdictPanel verdict={v} resultsUrl={resultsUrl} />
        </div>
      </section>

      <section aria-labelledby="arms" className="mt-8 space-y-4">
        <h2 id="arms" className="font-display text-xl font-semibold tracking-tight text-zinc-100">
          By variant
        </h2>
        <ArmTable arms={arms} caption="Visitors, developer intent and bounce rate per variant" />
        <div className="grid gap-4 md:grid-cols-2">
          <RateBars title="Developer intent rate" rows={intentBars(arms, v.leader)} />
          <RateBars title="Bounce under 5 s (guardrail)" rows={bounceBars(arms)} />
        </div>
      </section>

      <section aria-labelledby="sources" className="mt-12">
        <h2 id="sources" className="font-display text-xl font-semibold tracking-tight text-zinc-100">
          Confound check: which button converted
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-zinc-400">
          quickstart_first has an extra copy button that the control doesn&apos;t, and copying its command (for example{' '}
          <code className="font-mono text-zinc-300">pnpm install</code>) counts as a clone copy in Flagsmith. The clone
          box and GitHub button are identical in both arms, so their rates are the layout-only comparison. Unique
          visitors, counted since source tracking started, so n here is smaller than above
        </p>
        <div className="mt-4">
          <SourceTable rows={arms.map((a) => ({ variant: a.variant, counts: counters.sources[a.variant] }))} />
        </div>
      </section>

      <section aria-labelledby="languages" className="mt-12">
        <h2 id="languages" className="font-display text-xl font-semibold tracking-tight text-zinc-100">
          By repo language
        </h2>
        <p className="mt-1 text-sm text-zinc-400">Intent rate per variant, with visitors (n) in brackets</p>
        {counters.languages.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-400">No language data yet</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/[0.08] bg-panel/80 backdrop-blur">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <caption className="sr-only">Developer intent rate per variant by repository language</caption>
              <thead className="border-b border-white/[0.08] bg-white/[0.03] text-xs text-zinc-400">
                <tr>
                  <th scope="col" className="px-4 py-3 font-normal">Language</th>
                  {arms.map((a) => (
                    <th key={a.variant} scope="col" className="px-4 py-3 text-right font-mono font-normal">
                      {a.variant}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] font-mono text-zinc-200 tabular-nums">
                {counters.languages.map((row) => {
                  const langArms = armStats(row.arms, arms.map((a) => a.variant));
                  return (
                    <tr key={row.language}>
                      <th scope="row" className="px-4 py-3 font-sans font-normal text-zinc-100">
                        {row.language}
                      </th>
                      {langArms.map((a) => (
                        <td key={a.variant} className="px-4 py-3 text-right">
                          {formatRate(a.intentRate)} <span className="text-zinc-400">({a.n})</span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {admin ? (
        <section aria-label="Admin" className="mt-12">
          <SegmentDrawer segmentsUrl={flagsmithSegmentsUrl()} />
        </section>
      ) : null}
    </>
  );
}

/** Same footprint as the tiles + A/B bar, and tall enough that streaming in doesn't shove the footer. */
function DashboardSkeleton() {
  return (
    <div className="mt-10 min-h-[100svh] animate-pulse" aria-busy="true" aria-label="Loading counters">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-[8.5rem] rounded-2xl border border-white/[0.08] bg-panel/80 sm:h-[9.5rem]" />
        ))}
      </div>
      <div className="mt-4 h-40 rounded-2xl border border-white/[0.08] bg-panel/80" />
    </div>
  );
}
